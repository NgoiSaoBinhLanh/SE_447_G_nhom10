package com.amoura.core.service;

import com.amoura.core.dto.AdminDtos.*;
import com.amoura.core.entity.*;
import com.amoura.core.exception.ApiException;
import com.amoura.core.repository.*;
import com.amoura.core.security.JwtAuthenticationFilter;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class AdminService {

    private final TaiKhoanRepository taiKhoanRepository;
    private final HoSoNguoiDungRepository hoSoRepository;
    private final HoSoKycRepository kycRepository;
    private final BaiVietRepository baiVietRepository;
    private final BaoCaoViPhamRepository reportRepository;
    private final TuongHopRepository tuongHopRepository;
    private final GiaoDichRepository giaoDichRepository;
    private final GoiNapXuRepository goiNapXuRepository;
    private final VatPhamRepository vatPhamRepository;
    private final VoucherRepository voucherRepository;
    private final VatPhamAoRepository vatPhamAoRepository;
    private final NhatKyQuanTriRepository auditRepository;
    private final EphemeralStore ephemeralStore;

    public AdminService(
            TaiKhoanRepository taiKhoanRepository,
            HoSoNguoiDungRepository hoSoRepository,
            HoSoKycRepository kycRepository,
            BaiVietRepository baiVietRepository,
            BaoCaoViPhamRepository reportRepository,
            TuongHopRepository tuongHopRepository,
            GiaoDichRepository giaoDichRepository,
            GoiNapXuRepository goiNapXuRepository,
            VatPhamRepository vatPhamRepository,
            VoucherRepository voucherRepository,
            VatPhamAoRepository vatPhamAoRepository,
            NhatKyQuanTriRepository auditRepository,
            EphemeralStore ephemeralStore
    ) {
        this.taiKhoanRepository = taiKhoanRepository;
        this.hoSoRepository = hoSoRepository;
        this.kycRepository = kycRepository;
        this.baiVietRepository = baiVietRepository;
        this.reportRepository = reportRepository;
        this.tuongHopRepository = tuongHopRepository;
        this.giaoDichRepository = giaoDichRepository;
        this.goiNapXuRepository = goiNapXuRepository;
        this.vatPhamRepository = vatPhamRepository;
        this.voucherRepository = voucherRepository;
        this.vatPhamAoRepository = vatPhamAoRepository;
        this.auditRepository = auditRepository;
        this.ephemeralStore = ephemeralStore;
    }

    /**
     * UC24: Paginated user management.
     */
    public Map<String, Object> listUsers(String status, String keyword, int page, int size) {
        String cleanStatus = (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) ? status : null;
        String cleanKw = (keyword != null && !keyword.isBlank()) ? keyword.trim() : null;
        Page<TaiKhoan> result = taiKhoanRepository.searchAdminUsers(cleanStatus, cleanKw, PageRequest.of(page, size));
        List<Map<String, Object>> items = result.getContent().stream().map(acc -> {
            HoSoNguoiDung profile = hoSoRepository.findById(acc.getId()).orElse(null);
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", acc.getId());
            m.put("email", acc.getEmail());
            m.put("soDienThoai", acc.getSoDienThoai());
            m.put("vaiTro", acc.getVaiTro());
            m.put("trangThai", acc.getTrangThai());
            m.put("ngayTao", acc.getNgayTao());
            m.put("hoTen", profile != null ? profile.getHoTen() : acc.getEmail());
            m.put("trangThaiKyc", profile != null ? profile.getTrangThaiKyc() : "UNVERIFIED");
            return m;
        }).toList();
        return Map.of(
                "users", items,
                "totalElements", result.getTotalElements(),
                "totalPages", result.getTotalPages(),
                "page", page
        );
    }

    @Transactional
    public Map<String, Object> banUser(Long adminId, Long targetUserId, BanUserRequest req) {
        if (adminId.equals(targetUserId)) {
            throw ApiException.badRequest("CANNOT_BAN_SELF", "Không thể tự khóa tài khoản của chính mình");
        }
        TaiKhoan acc = taiKhoanRepository.findById(targetUserId)
                .orElseThrow(() -> ApiException.notFound("USER_NOT_FOUND", "Không tìm thấy tài khoản"));
        acc.setTrangThai("BANNED");
        taiKhoanRepository.save(acc);

        ephemeralStore.set(JwtAuthenticationFilter.USER_BAN_PREFIX + targetUserId, "1", Duration.ofDays(30));
        logAudit(adminId, "BAN_USER", "TAI_KHOAN", targetUserId, req.getLyDo());
        return Map.of("userId", targetUserId, "trangThai", "BANNED", "message", "Đã khóa tài khoản và thu hồi phiên đăng nhập");
    }

    @Transactional
    public Map<String, Object> unbanUser(Long adminId, Long targetUserId) {
        TaiKhoan acc = taiKhoanRepository.findById(targetUserId)
                .orElseThrow(() -> ApiException.notFound("USER_NOT_FOUND", "Không tìm thấy tài khoản"));
        acc.setTrangThai("ACTIVE");
        taiKhoanRepository.save(acc);

        ephemeralStore.delete(JwtAuthenticationFilter.USER_BAN_PREFIX + targetUserId);
        logAudit(adminId, "UNBAN_USER", "TAI_KHOAN", targetUserId, "Mở khóa tài khoản");
        return Map.of("userId", targetUserId, "trangThai", "ACTIVE", "message", "Đã mở khóa tài khoản thành công");
    }

    /**
     * UC25: KYC Review.
     */
    public List<Map<String, Object>> listKycSubmissions(String status) {
        List<HoSoKyc> list = (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status))
                ? kycRepository.findByTrangThaiOrderByNgayGuiAsc(status)
                : kycRepository.findAllByOrderByNgayGuiDesc();
        return list.stream().map(k -> {
            HoSoNguoiDung p = hoSoRepository.findById(k.getIdTaiKhoan()).orElse(null);
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", k.getId());
            m.put("idTaiKhoan", k.getIdTaiKhoan());
            m.put("hoTen", p != null ? p.getHoTen() : "User #" + k.getIdTaiKhoan());
            m.put("anhDaiDien", p != null ? p.getAnhDaiDien() : null);
            m.put("anhCccd", k.getAnhCccd());
            m.put("anhSelfie", k.getAnhSelfie());
            m.put("trangThai", k.getTrangThai());
            m.put("ngayGui", k.getNgayGui());
            m.put("lyDoTuChoi", k.getLyDoTuChoi());
            return m;
        }).toList();
    }

    @Transactional
    public Map<String, Object> reviewKyc(Long adminId, Long kycId, KycReviewRequest req) {
        HoSoKyc kyc = kycRepository.findById(kycId)
                .orElseThrow(() -> ApiException.notFound("KYC_NOT_FOUND", "Không tìm thấy hồ sơ KYC"));
        HoSoNguoiDung profile = hoSoRepository.findById(kyc.getIdTaiKhoan())
                .orElseThrow(() -> ApiException.notFound("PROFILE_NOT_FOUND", "Không tìm thấy hồ sơ người dùng"));

        if ("REJECTED".equals(req.getDecision())) {
            if (req.getLyDoTuChoi() == null || req.getLyDoTuChoi().isBlank()) {
                throw ApiException.badRequest("REJECT_REASON_REQUIRED", "Vui lòng nhập lý do từ chối KYC");
            }
            kyc.setTrangThai("REJECTED");
            kyc.setLyDoTuChoi(req.getLyDoTuChoi().trim());
            profile.setTrangThaiKyc("UNVERIFIED");
        } else {
            kyc.setTrangThai("APPROVED");
            kyc.setLyDoTuChoi(null);
            profile.setTrangThaiKyc("VERIFIED");
        }
        kycRepository.save(kyc);
        hoSoRepository.save(profile);
        logAudit(adminId, "KYC_" + req.getDecision(), "HO_SO_KYC", kycId, req.getLyDoTuChoi());

        return Map.of(
                "kycId", kycId,
                "trangThai", kyc.getTrangThai(),
                "profileKycStatus", profile.getTrangThaiKyc(),
                "message", "Đã cập nhật kết quả duyệt KYC"
        );
    }

    /**
     * UC26: Content Moderation.
     */
    public List<Map<String, Object>> listPostsForModeration() {
        return baiVietRepository.findByTrangThaiNotOrderByNgayDangDesc("DELETED").stream().map(b -> {
            HoSoNguoiDung author = hoSoRepository.findById(b.getIdTaiKhoan()).orElse(null);
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", b.getId());
            m.put("idTaiKhoan", b.getIdTaiKhoan());
            m.put("authorName", author != null ? author.getHoTen() : "User #" + b.getIdTaiKhoan());
            m.put("noiDung", b.getNoiDung());
            m.put("hinhAnh", b.getHinhAnh());
            m.put("trangThai", b.getTrangThai());
            m.put("ngayDang", b.getNgayDang());
            return m;
        }).toList();
    }

    @Transactional
    public Map<String, Object> softDeletePost(Long adminId, Long postId, String reason) {
        BaiViet post = baiVietRepository.findById(postId)
                .orElseThrow(() -> ApiException.notFound("POST_NOT_FOUND", "Không tìm thấy bài viết"));
        post.setTrangThai("DELETED");
        baiVietRepository.save(post);
        logAudit(adminId, "DELETE_POST", "BAI_VIET", postId, reason);
        return Map.of("postId", postId, "trangThai", "DELETED", "message", "Đã xóa mềm bài viết vi phạm");
    }

    /**
     * UC27: Violation Reports.
     */
    public List<BaoCaoViPham> listReports(String status) {
        if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
            return reportRepository.findByTrangThaiOrderByNgayBaoCaoDesc(status);
        }
        return reportRepository.findAllByOrderByNgayBaoCaoDesc();
    }

    @Transactional
    public Map<String, Object> resolveReport(Long adminId, Long reportId, ResolveReportRequest req) {
        BaoCaoViPham report = reportRepository.findById(reportId)
                .orElseThrow(() -> ApiException.notFound("REPORT_NOT_FOUND", "Không tìm thấy báo cáo"));

        if ("REJECT_REPORT".equals(req.getAction())) {
            report.setTrangThai("REJECTED");
        } else if ("BAN_USER".equals(req.getAction())) {
            report.setTrangThai("RESOLVED");
            if ("USER".equals(report.getLoaiDoiTuong()) && report.getIdDoiTuongViPham() != null) {
                TaiKhoan acc = taiKhoanRepository.findById(report.getIdDoiTuongViPham()).orElse(null);
                if (acc != null) {
                    acc.setTrangThai("BANNED");
                    taiKhoanRepository.save(acc);
                    ephemeralStore.set(JwtAuthenticationFilter.USER_BAN_PREFIX + acc.getId(), "1", Duration.ofDays(30));
                }
            }
        } else if ("DELETE_CONTENT".equals(req.getAction())) {
            report.setTrangThai("RESOLVED");
            if ("POST".equals(report.getLoaiDoiTuong()) && report.getIdDoiTuongViPham() != null) {
                baiVietRepository.findById(report.getIdDoiTuongViPham()).ifPresent(p -> {
                    p.setTrangThai("DELETED");
                    baiVietRepository.save(p);
                });
            }
        }
        reportRepository.save(report);
        logAudit(adminId, "RESOLVE_REPORT_" + req.getAction(), "BAO_CAO_VI_PHAM", reportId, req.getLyDo());

        return Map.of("reportId", reportId, "trangThai", report.getTrangThai(), "message", "Đã xử lý báo cáo vi phạm");
    }

    /**
     * UC28: Dashboard Stats.
     */
    public Map<String, Object> getStats() {
        long totalUsers = taiKhoanRepository.count();
        long activeUsers = taiKhoanRepository.countByTrangThai("ACTIVE");
        long bannedUsers = taiKhoanRepository.countByTrangThai("BANNED");
        long pendingKyc = kycRepository.countByTrangThai("PENDING");
        long totalMatches = tuongHopRepository.count();
        long totalPosts = baiVietRepository.count();
        long pendingReports = reportRepository.countByTrangThai("PENDING");
        var totalRevenue = giaoDichRepository.sumTopUpRevenue();

        List<Map<String, Object>> chart = List.of(
                Map.of("label", "Tài khoản Active", "value", activeUsers),
                Map.of("label", "Tương hợp (Match)", "value", totalMatches),
                Map.of("label", "Bài viết", "value", totalPosts),
                Map.of("label", "KYC Chờ duyệt", "value", pendingKyc),
                Map.of("label", "Report Chờ xử lý", "value", pendingReports)
        );

        return Map.ofEntries(
                Map.entry("totalUsers", totalUsers),
                Map.entry("activeUsers", activeUsers),
                Map.entry("bannedUsers", bannedUsers),
                Map.entry("pendingKyc", pendingKyc),
                Map.entry("totalMatches", totalMatches),
                Map.entry("totalPosts", totalPosts),
                Map.entry("pendingReports", pendingReports),
                Map.entry("totalRevenueVnd", totalRevenue),
                Map.entry("chartData", chart),
                Map.entry("auditLogs", auditRepository.findTop50ByOrderByNgayTaoDesc())
        );
    }

    /**
     * UC29: Manage Packages, Vouchers & Virtual Items.
     */
    public Map<String, Object> getCatalog() {
        List<GoiNapXu> packages = goiNapXuRepository.findAllByOrderBySoTienAsc();
        List<Map<String, Object>> vouchers = voucherRepository.findAll().stream().map(v -> {
            VatPham vp = vatPhamRepository.findById(v.getIdVatPham()).orElse(null);
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", v.getIdVatPham());
            m.put("tenVatPham", vp != null ? vp.getTenVatPham() : "");
            m.put("giaXu", vp != null ? vp.getGiaXu() : 0);
            m.put("trangThai", vp != null ? vp.getTrangThai() : "INACTIVE");
            m.put("maCode", v.getMaCode());
            m.put("doiTac", v.getDoiTac());
            m.put("soLuongConLai", v.getSoLuongConLai());
            return m;
        }).toList();
        List<Map<String, Object>> items = vatPhamAoRepository.findAll().stream().map(vpa -> {
            VatPham vp = vatPhamRepository.findById(vpa.getIdVatPham()).orElse(null);
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", vpa.getIdVatPham());
            m.put("tenVatPham", vp != null ? vp.getTenVatPham() : "");
            m.put("giaXu", vp != null ? vp.getGiaXu() : 0);
            m.put("trangThai", vp != null ? vp.getTrangThai() : "INACTIVE");
            m.put("loaiHieuUng", vpa.getLoaiHieuUng());
            return m;
        }).toList();
        return Map.of("packages", packages, "vouchers", vouchers, "items", items);
    }

    @Transactional
    public GoiNapXu createPackage(Long adminId, CreatePackageRequest req) {
        GoiNapXu saved = goiNapXuRepository.save(GoiNapXu.builder()
                .tenGoi(req.getTenGoi().trim())
                .soTien(req.getSoTien())
                .soXu(req.getSoXu())
                .bonusXu(req.getBonusXu() != null ? req.getBonusXu() : 0)
                .trangThai("ACTIVE")
                .build());
        logAudit(adminId, "CREATE_PACKAGE", "GOI_NAP_XU", saved.getId(), saved.getTenGoi());
        return saved;
    }

    @Transactional
    public Map<String, Object> createVoucher(Long adminId, CreateVoucherRequest req) {
        VatPham vp = vatPhamRepository.save(VatPham.builder()
                .tenVatPham(req.getTenVatPham().trim())
                .giaXu(req.getGiaXu())
                .hinhAnh(req.getHinhAnh())
                .trangThai("ACTIVE")
                .build());
        Voucher vc = voucherRepository.save(Voucher.builder()
                .idVatPham(vp.getId())
                .maCode(req.getMaCode().trim().toUpperCase())
                .doiTac(req.getDoiTac())
                .soLuongConLai(req.getSoLuongConLai())
                .build());
        logAudit(adminId, "CREATE_VOUCHER", "VOUCHER", vp.getId(), vc.getMaCode());
        return Map.of("id", vp.getId(), "tenVatPham", vp.getTenVatPham(), "maCode", vc.getMaCode());
    }

    @Transactional
    public VatPham updateItemStatus(Long adminId, Long itemId, UpdateItemStatusRequest req) {
        VatPham vp = vatPhamRepository.findById(itemId)
                .orElseThrow(() -> ApiException.notFound("ITEM_NOT_FOUND", "Không tìm thấy vật phẩm"));
        vp.setTrangThai(req.getTrangThai());
        vatPhamRepository.save(vp);
        logAudit(adminId, "UPDATE_ITEM_STATUS_" + req.getTrangThai(), "VAT_PHAM", itemId, null);
        return vp;
    }

    private void logAudit(Long adminId, String action, String targetType, Long targetId, String reason) {
        auditRepository.save(NhatKyQuanTri.builder()
                .idAdmin(adminId)
                .hanhDong(action)
                .doiTuong(targetType)
                .idDoiTuong(targetId)
                .lyDo(reason)
                .ngayTao(LocalDateTime.now())
                .build());
    }
}
