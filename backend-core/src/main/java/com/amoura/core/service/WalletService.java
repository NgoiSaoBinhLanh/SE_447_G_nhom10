package com.amoura.core.service;

import com.amoura.core.dto.WalletDtos.*;
import com.amoura.core.entity.*;
import com.amoura.core.exception.ApiException;
import com.amoura.core.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class WalletService {

    private final ViXuAoRepository viXuAoRepository;
    private final GiaoDichRepository giaoDichRepository;
    private final GoiNapXuRepository goiNapXuRepository;
    private final VatPhamRepository vatPhamRepository;
    private final VoucherRepository voucherRepository;
    private final VatPhamAoRepository vatPhamAoRepository;
    private final QuaTangRepository quaTangRepository;
    private final SoHuuVatPhamRepository soHuuRepository;
    private final String webhookSecret;

    public WalletService(
            ViXuAoRepository viXuAoRepository,
            GiaoDichRepository giaoDichRepository,
            GoiNapXuRepository goiNapXuRepository,
            VatPhamRepository vatPhamRepository,
            VoucherRepository voucherRepository,
            VatPhamAoRepository vatPhamAoRepository,
            QuaTangRepository quaTangRepository,
            SoHuuVatPhamRepository soHuuRepository,
            @Value("${app.payment.webhook-secret:amoura_payment_hmac_secret_dev}") String webhookSecret
    ) {
        this.viXuAoRepository = viXuAoRepository;
        this.giaoDichRepository = giaoDichRepository;
        this.goiNapXuRepository = goiNapXuRepository;
        this.vatPhamRepository = vatPhamRepository;
        this.voucherRepository = voucherRepository;
        this.vatPhamAoRepository = vatPhamAoRepository;
        this.quaTangRepository = quaTangRepository;
        this.soHuuRepository = soHuuRepository;
        this.webhookSecret = webhookSecret;
    }

    public List<GoiNapXu> getPackages() {
        return goiNapXuRepository.findByTrangThaiOrderBySoTienAsc("ACTIVE");
    }

    public WalletSummaryDto getMyWallet(Long userId) {
        ViXuAo wallet = viXuAoRepository.findByIdTaiKhoan(userId)
                .orElseGet(() -> viXuAoRepository.save(ViXuAo.builder()
                        .idTaiKhoan(userId)
                        .soDuXu(0)
                        .ngayCapNhatCuoi(LocalDateTime.now())
                        .build()));

        List<GiaoDichDto> txns = giaoDichRepository.findByIdViXuAoOrderByNgayGiaoDichDesc(wallet.getId())
                .stream()
                .map(g -> GiaoDichDto.builder()
                        .id(g.getId())
                        .maGiaoDich(g.getMaGiaoDich())
                        .soTien(g.getSoTien())
                        .soXu(g.getSoXu())
                        .loaiGiaoDich(g.getLoaiGiaoDich())
                        .trangThai(g.getTrangThai())
                        .ngayGiaoDich(g.getNgayGiaoDich())
                        .build())
                .toList();

        List<InventoryItemDto> inventory = getInventoryDtos(userId);
        return WalletSummaryDto.builder()
                .soDuXu(wallet.getSoDuXu())
                .ngayCapNhatCuoi(wallet.getNgayCapNhatCuoi())
                .transactions(txns)
                .inventory(inventory)
                .build();
    }

    /**
     * UC21: Initiate top-up transaction (PENDING) and return signed gateway payload.
     */
    @Transactional
    public Map<String, Object> initiateTopUp(Long userId, TopUpRequest req) {
        GoiNapXu pkg = goiNapXuRepository.findById(req.getPackageId())
                .orElseThrow(() -> ApiException.notFound("PACKAGE_NOT_FOUND", "Không tìm thấy gói nạp xu"));
        if (!"ACTIVE".equals(pkg.getTrangThai())) {
            throw ApiException.badRequest("PACKAGE_INACTIVE", "Gói nạp xu hiện tạm ngưng");
        }

        ViXuAo wallet = viXuAoRepository.findByIdTaiKhoan(userId)
                .orElseGet(() -> viXuAoRepository.save(ViXuAo.builder()
                        .idTaiKhoan(userId).soDuXu(0).ngayCapNhatCuoi(LocalDateTime.now()).build()));

        int totalXu = pkg.getSoXu() + pkg.getBonusXu();
        String maGiaoDich = "TXN_" + System.currentTimeMillis() + "_" + userId;

        giaoDichRepository.save(GiaoDich.builder()
                .maGiaoDich(maGiaoDich)
                .soTien(pkg.getSoTien())
                .soXu(totalXu)
                .loaiGiaoDich("TOP_UP")
                .trangThai("PENDING")
                .ngayGiaoDich(LocalDateTime.now())
                .idViXuAo(wallet.getId())
                .build());

        String successSig = signPayload(maGiaoDich, "SUCCESS", totalXu);
        return Map.of(
                "maGiaoDich", maGiaoDich,
                "gateway", req.getGateway() != null ? req.getGateway() : "VNPAY",
                "soTien", pkg.getSoTien(),
                "soXu", totalXu,
                "status", "PENDING",
                "devWebhookSignature", successSig
        );
    }

    /**
     * UC22: Verify HMAC-SHA256 Webhook signature -> update transaction & credit coins atomically.
     */
    @Transactional
    public Map<String, Object> processWebhook(WebhookRequest req) {
        GiaoDich txn = giaoDichRepository.findByMaGiaoDich(req.getMaGiaoDich().trim())
                .orElseThrow(() -> ApiException.notFound("TXN_NOT_FOUND", "Không tìm thấy giao dịch"));

        String status = req.getStatus().trim().toUpperCase();
        String expectedSig = signPayload(txn.getMaGiaoDich(), status, txn.getSoXu());
        if (!expectedSig.equals(req.getSignature().trim())) {
            throw ApiException.forbidden("INVALID_WEBHOOK_SIGNATURE", "Chữ ký xác thực thanh toán không hợp lệ");
        }

        if (!"PENDING".equals(txn.getTrangThai())) {
            ViXuAo wallet = viXuAoRepository.findById(txn.getIdViXuAo()).orElseThrow();
            return Map.of("maGiaoDich", txn.getMaGiaoDich(), "status", txn.getTrangThai(), "soDuXu", wallet.getSoDuXu());
        }

        ViXuAo wallet = viXuAoRepository.findById(txn.getIdViXuAo())
                .orElseThrow(() -> ApiException.notFound("WALLET_NOT_FOUND", "Không tìm thấy ví xu"));

        if ("SUCCESS".equals(status)) {
            txn.setTrangThai("SUCCESS");
            txn.setNgayGiaoDich(LocalDateTime.now());
            giaoDichRepository.save(txn);

            wallet.setSoDuXu(wallet.getSoDuXu() + txn.getSoXu());
            wallet.setNgayCapNhatCuoi(LocalDateTime.now());
            viXuAoRepository.save(wallet);
            return Map.of(
                    "maGiaoDich", txn.getMaGiaoDich(),
                    "status", "SUCCESS",
                    "soDuXu", wallet.getSoDuXu(),
                    "message", "Nạp thành công +" + txn.getSoXu() + " Xu vào ví!"
            );
        }

        txn.setTrangThai("FAILED");
        txn.setNgayGiaoDich(LocalDateTime.now());
        giaoDichRepository.save(txn);
        return Map.of(
                "maGiaoDich", txn.getMaGiaoDich(),
                "status", "FAILED",
                "soDuXu", wallet.getSoDuXu(),
                "message", "Giao dịch nạp xu thất bại hoặc đã bị hủy"
        );
    }

    /**
     * UC11: List vouchers.
     */
    public List<VoucherDto> getVouchers(Long userId) {
        List<Voucher> vouchers = voucherRepository.findAll();
        Set<Long> myOwnedIds = new HashSet<>();
        soHuuRepository.findByIdTaiKhoanOrderByNgayMuaDesc(userId)
                .forEach(s -> myOwnedIds.add(s.getIdVatPham()));

        List<VoucherDto> out = new ArrayList<>();
        for (Voucher v : vouchers) {
            VatPham vp = vatPhamRepository.findById(v.getIdVatPham()).orElse(null);
            if (vp == null || !"ACTIVE".equals(vp.getTrangThai())) continue;
            boolean redeemed = myOwnedIds.contains(vp.getId());
            out.add(VoucherDto.builder()
                    .id(vp.getId())
                    .tenVatPham(vp.getTenVatPham())
                    .giaXu(vp.getGiaXu())
                    .hinhAnh(vp.getHinhAnh())
                    .trangThai(vp.getTrangThai())
                    .doiTac(v.getDoiTac())
                    .soLuongConLai(v.getSoLuongConLai())
                    .maCode(redeemed ? v.getMaCode() : null)
                    .redeemedByMe(redeemed)
                    .build());
        }
        return out;
    }

    /**
     * UC11 (ActivityDiagram 07_image7.png):
     * 1. Check voucher stock first -> [Không đủ] notify out of stock.
     * 2. Deduct coins (UC10) -> [Thất bại] insufficient coins.
     * 3. Take E-voucher code, decrement stock, save SO_HUU_VAT_PHAM, return code.
     */
    @Transactional
    public Map<String, Object> redeemVoucher(Long userId, Long voucherId) {
        VatPham vp = vatPhamRepository.findById(voucherId)
                .orElseThrow(() -> ApiException.notFound("VOUCHER_NOT_FOUND", "Không tìm thấy voucher"));
        if (!"ACTIVE".equals(vp.getTrangThai())) {
            throw ApiException.badRequest("VOUCHER_INACTIVE", "Voucher hiện đã ngưng phát hành");
        }

        Voucher voucher = voucherRepository.findByIdForUpdate(voucherId)
                .orElseThrow(() -> ApiException.notFound("VOUCHER_NOT_FOUND", "Không tìm thấy thông tin voucher"));
        if (voucher.getSoLuongConLai() <= 0) {
            throw ApiException.conflict("VOUCHER_OUT_OF_STOCK", "Voucher đã hết số lượng trong kho. Vui lòng chọn voucher khác!");
        }

        ViXuAo wallet = spendCoinsInternal(userId, vp.getGiaXu());

        voucher.setSoLuongConLai(voucher.getSoLuongConLai() - 1);
        voucherRepository.save(voucher);

        soHuuRepository.save(SoHuuVatPham.builder()
                .idTaiKhoan(userId)
                .idVatPham(vp.getId())
                .soLuong(1)
                .ngayMua(LocalDateTime.now())
                .trangThaiSuDung("IN_INVENTORY")
                .build());

        return Map.of(
                "voucherId", vp.getId(),
                "tenVatPham", vp.getTenVatPham(),
                "doiTac", Optional.ofNullable(voucher.getDoiTac()).orElse("Amoura Partner"),
                "maCode", voucher.getMaCode(),
                "soLuongConLai", voucher.getSoLuongConLai(),
                "soDuXu", wallet.getSoDuXu(),
                "message", "Đổi voucher thành công! Mã của bạn: " + voucher.getMaCode()
        );
    }

    /**
     * UC12: List virtual items & gifts.
     */
    public List<StoreItemDto> getVirtualItems(Long userId) {
        List<VatPhamAo> virtuals = vatPhamAoRepository.findAll();
        Map<Long, SoHuuVatPham> ownedMap = new HashMap<>();
        soHuuRepository.findByIdTaiKhoanOrderByNgayMuaDesc(userId)
                .forEach(s -> ownedMap.putIfAbsent(s.getIdVatPham(), s));

        List<StoreItemDto> out = new ArrayList<>();
        for (VatPhamAo vpa : virtuals) {
            VatPham vp = vatPhamRepository.findById(vpa.getIdVatPham()).orElse(null);
            if (vp == null || !"ACTIVE".equals(vp.getTrangThai())) continue;
            QuaTang gift = quaTangRepository.findById(vp.getId()).orElse(null);
            SoHuuVatPham owned = ownedMap.get(vp.getId());
            out.add(StoreItemDto.builder()
                    .id(vp.getId())
                    .tenVatPham(vp.getTenVatPham())
                    .giaXu(vp.getGiaXu())
                    .hinhAnh(vp.getHinhAnh())
                    .trangThai(vp.getTrangThai())
                    .loaiHieuUng(vpa.getLoaiHieuUng())
                    .hieuUngDong(gift != null ? gift.getHieuUngDong() : null)
                    .owned(owned != null)
                    .trangThaiSuDung(owned != null ? owned.getTrangThaiSuDung() : null)
                    .soHuuId(owned != null ? owned.getId() : null)
                    .build());
        }
        return out;
    }

    /**
     * UC12: Buy virtual item.
     */
    @Transactional
    public Map<String, Object> buyVirtualItem(Long userId, Long itemId) {
        VatPham vp = vatPhamRepository.findById(itemId)
                .orElseThrow(() -> ApiException.notFound("ITEM_NOT_FOUND", "Không tìm thấy vật phẩm"));
        if (!"ACTIVE".equals(vp.getTrangThai())) {
            throw ApiException.badRequest("ITEM_INACTIVE", "Vật phẩm hiện không còn bày bán");
        }
        VatPhamAo vpa = vatPhamAoRepository.findById(itemId)
                .orElseThrow(() -> ApiException.badRequest("NOT_VIRTUAL_ITEM", "Đây không phải vật phẩm ảo"));

        ViXuAo wallet = spendCoinsInternal(userId, vp.getGiaXu());

        Optional<SoHuuVatPham> existingOpt = soHuuRepository.findByIdTaiKhoanAndIdVatPham(userId, itemId);
        SoHuuVatPham saved;
        if (existingOpt.isPresent()) {
            saved = existingOpt.get();
            saved.setSoLuong(saved.getSoLuong() + 1);
            saved.setNgayMua(LocalDateTime.now());
            saved = soHuuRepository.save(saved);
        } else {
            saved = soHuuRepository.save(SoHuuVatPham.builder()
                    .idTaiKhoan(userId)
                    .idVatPham(itemId)
                    .soLuong(1)
                    .ngayMua(LocalDateTime.now())
                    .trangThaiSuDung("GIFT".equals(vpa.getLoaiHieuUng()) ? "IN_INVENTORY" : "IN_USE")
                    .build());
        }

        return Map.of(
                "soHuuId", saved.getId(),
                "itemId", itemId,
                "tenVatPham", vp.getTenVatPham(),
                "soDuXu", wallet.getSoDuXu(),
                "message", "Đã mua thành công " + vp.getTenVatPham() + "!"
        );
    }

    @Transactional
    public Map<String, Object> activateInventoryItem(Long userId, Long soHuuId) {
        SoHuuVatPham item = soHuuRepository.findById(soHuuId)
                .orElseThrow(() -> ApiException.notFound("INVENTORY_NOT_FOUND", "Không tìm thấy vật phẩm trong kho"));
        if (!item.getIdTaiKhoan().equals(userId)) {
            throw ApiException.forbidden("FORBIDDEN", "Bạn không sở hữu vật phẩm này");
        }
        String effectType = vatPhamAoRepository.findById(item.getIdVatPham())
                .map(VatPhamAo::getLoaiHieuUng).orElse(null);
        if (effectType != null && !"GIFT".equals(effectType)) {
            List<SoHuuVatPham> myItems = soHuuRepository.findByIdTaiKhoanOrderByNgayMuaDesc(userId);
            for (SoHuuVatPham other : myItems) {
                if (!other.getId().equals(soHuuId) && "IN_USE".equals(other.getTrangThaiSuDung())) {
                    String otherType = vatPhamAoRepository.findById(other.getIdVatPham())
                            .map(VatPhamAo::getLoaiHieuUng).orElse(null);
                    if (effectType.equals(otherType)) {
                        other.setTrangThaiSuDung("IN_INVENTORY");
                        soHuuRepository.save(other);
                    }
                }
            }
        }
        item.setTrangThaiSuDung("IN_USE");
        soHuuRepository.save(item);
        return Map.of("activated", true, "soHuuId", soHuuId, "message", "Đã trang bị vật phẩm lên hồ sơ!");
    }

    @Transactional
    public ViXuAo spendCoinsInternal(Long userId, int cost) {
        if (cost <= 0) {
            return viXuAoRepository.findByIdTaiKhoan(userId)
                    .orElseThrow(() -> ApiException.notFound("WALLET_NOT_FOUND", "Không tìm thấy ví xu"));
        }
        ViXuAo wallet = viXuAoRepository.findByIdTaiKhoanForUpdate(userId)
                .orElseThrow(() -> ApiException.notFound("WALLET_NOT_FOUND", "Không tìm thấy ví xu"));
        if (wallet.getSoDuXu() < cost) {
            throw ApiException.badRequest(
                    "INSUFFICIENT_COINS",
                    "Số dư xu không đủ (cần " + cost + " Xu, hiện có " + wallet.getSoDuXu() + " Xu). Vui lòng nạp thêm xu!"
            );
        }
        wallet.setSoDuXu(wallet.getSoDuXu() - cost);
        wallet.setNgayCapNhatCuoi(LocalDateTime.now());
        viXuAoRepository.save(wallet);

        giaoDichRepository.save(GiaoDich.builder()
                .maGiaoDich("SPEND_" + System.currentTimeMillis() + "_" + UUID.randomUUID().toString().substring(0, 6))
                .soTien(BigDecimal.ZERO)
                .soXu(-cost)
                .loaiGiaoDich("SPEND")
                .trangThai("SUCCESS")
                .ngayGiaoDich(LocalDateTime.now())
                .idViXuAo(wallet.getId())
                .build());
        return wallet;
    }

    private List<InventoryItemDto> getInventoryDtos(Long userId) {
        return soHuuRepository.findByIdTaiKhoanOrderByNgayMuaDesc(userId).stream().map(s -> {
            VatPham vp = vatPhamRepository.findById(s.getIdVatPham()).orElse(null);
            Voucher vc = voucherRepository.findById(s.getIdVatPham()).orElse(null);
            VatPhamAo vpa = vatPhamAoRepository.findById(s.getIdVatPham()).orElse(null);
            return InventoryItemDto.builder()
                    .soHuuId(s.getId())
                    .idVatPham(s.getIdVatPham())
                    .tenVatPham(vp != null ? vp.getTenVatPham() : "Vật phẩm")
                    .hinhAnh(vp != null ? vp.getHinhAnh() : null)
                    .soLuong(s.getSoLuong())
                    .trangThaiSuDung(s.getTrangThaiSuDung())
                    .ngayMua(s.getNgayMua())
                    .loaiHieuUng(vpa != null ? vpa.getLoaiHieuUng() : "VOUCHER")
                    .maCode(vc != null ? vc.getMaCode() : null)
                    .doiTac(vc != null ? vc.getDoiTac() : null)
                    .build();
        }).toList();
    }

    public String signPayload(String maGiaoDich, String status, int soXu) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(webhookSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] raw = mac.doFinal((maGiaoDich + ":" + status + ":" + soXu).getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder();
            for (byte b : raw) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (Exception ex) {
            throw new IllegalStateException("HMAC calculation failed", ex);
        }
    }
}
