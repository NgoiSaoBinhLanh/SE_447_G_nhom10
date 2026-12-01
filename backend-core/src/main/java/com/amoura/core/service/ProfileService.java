package com.amoura.core.service;

import com.amoura.core.dto.ProfileDtos.*;
import com.amoura.core.entity.*;
import com.amoura.core.exception.ApiException;
import com.amoura.core.repository.*;
import com.amoura.core.security.AmouraUserPrincipal;
import com.amoura.core.security.JwtAuthenticationFilter;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Period;
import java.util.List;
import java.util.Map;

@Service
public class ProfileService {

    private final TaiKhoanRepository taiKhoanRepository;
    private final HoSoNguoiDungRepository hoSoRepository;
    private final CaiDatTaiKhoanRepository caiDatRepository;
    private final HoSoKycRepository kycRepository;
    private final KetQuaTracNghiemRepository quizRepository;
    private final ViXuAoRepository viXuAoRepository;
    private final SoHuuVatPhamRepository soHuuRepository;
    private final VatPhamAoRepository vatPhamAoRepository;
    private final PasswordEncoder passwordEncoder;
    private final EphemeralStore ephemeralStore;
    private final ContentModerationService moderationService;

    public ProfileService(
            TaiKhoanRepository taiKhoanRepository,
            HoSoNguoiDungRepository hoSoRepository,
            CaiDatTaiKhoanRepository caiDatRepository,
            HoSoKycRepository kycRepository,
            KetQuaTracNghiemRepository quizRepository,
            ViXuAoRepository viXuAoRepository,
            SoHuuVatPhamRepository soHuuRepository,
            VatPhamAoRepository vatPhamAoRepository,
            PasswordEncoder passwordEncoder,
            EphemeralStore ephemeralStore,
            ContentModerationService moderationService
    ) {
        this.taiKhoanRepository = taiKhoanRepository;
        this.hoSoRepository = hoSoRepository;
        this.caiDatRepository = caiDatRepository;
        this.kycRepository = kycRepository;
        this.quizRepository = quizRepository;
        this.viXuAoRepository = viXuAoRepository;
        this.soHuuRepository = soHuuRepository;
        this.vatPhamAoRepository = vatPhamAoRepository;
        this.passwordEncoder = passwordEncoder;
        this.ephemeralStore = ephemeralStore;
        this.moderationService = moderationService;
    }

    public ProfileResponse getMyProfile(Long userId) {
        return buildProfileResponse(userId, true);
    }

    public ProfileResponse getPublicProfile(Long targetUserId) {
        return buildProfileResponse(targetUserId, false);
    }

    private ProfileResponse buildProfileResponse(Long userId, boolean includePrivate) {
        TaiKhoan account = taiKhoanRepository.findById(userId)
                .orElseThrow(() -> ApiException.notFound("USER_NOT_FOUND", "Không tìm thấy tài khoản"));
        HoSoNguoiDung profile = hoSoRepository.findById(userId)
                .orElseThrow(() -> ApiException.notFound("PROFILE_NOT_FOUND", "Không tìm thấy hồ sơ người dùng"));
        CaiDatTaiKhoan settings = caiDatRepository.findByIdTaiKhoan(userId)
                .orElse(CaiDatTaiKhoan.builder().nhanThongBao(true).anViTri(false).idTaiKhoan(userId).build());
        KetQuaTracNghiem latestQuiz = quizRepository.findTopByIdTaiKhoanOrderByNgayThucHienDesc(userId).orElse(null);
        HoSoKyc latestKyc = includePrivate ? kycRepository.findTopByIdTaiKhoanOrderByNgayGuiDesc(userId).orElse(null) : null;
        ViXuAo wallet = includePrivate ? viXuAoRepository.findByIdTaiKhoan(userId).orElse(null) : null;

        List<String> activeEffects = soHuuRepository.findByIdTaiKhoanOrderByNgayMuaDesc(userId).stream()
                .filter(s -> "IN_USE".equals(s.getTrangThaiSuDung()))
                .map(s -> vatPhamAoRepository.findById(s.getIdVatPham()).map(VatPhamAo::getLoaiHieuUng).orElse(null))
                .filter(java.util.Objects::nonNull)
                .toList();

        boolean hideLocation = !includePrivate && Boolean.TRUE.equals(settings.getAnViTri());
        int age = Period.between(profile.getNgaySinh(), LocalDate.now()).getYears();

        return ProfileResponse.builder()
                .idTaiKhoan(userId)
                .email(includePrivate ? account.getEmail() : null)
                .soDienThoai(includePrivate ? account.getSoDienThoai() : null)
                .vaiTro(account.getVaiTro())
                .hoTen(profile.getHoTen())
                .ngaySinh(profile.getNgaySinh())
                .tuoi(age)
                .gioiTinh(profile.getGioiTinh())
                .anhDaiDien(profile.getAnhDaiDien())
                .tieuSu(profile.getTieuSu())
                .soThich(profile.getSoThich())
                .trangThaiKyc(profile.getTrangThaiKyc())
                .toaDoLat(hideLocation ? null : profile.getToaDoLat())
                .toaDoLng(hideLocation ? null : profile.getToaDoLng())
                .nhanThongBao(settings.getNhanThongBao())
                .anViTri(settings.getAnViTri())
                .mbti(latestQuiz != null ? latestQuiz.getLoaiTinhCach() : null)
                .diemTuongThich(latestQuiz != null ? latestQuiz.getDiemSo() : null)
                .kycLatestStatus(latestKyc != null ? latestKyc.getTrangThai() : profile.getTrangThaiKyc())
                .kycRejectReason(latestKyc != null ? latestKyc.getLyDoTuChoi() : null)
                .kycSubmittedAt(latestKyc != null ? latestKyc.getNgayGui() : null)
                .activeEffects(activeEffects)
                .soDuXu(wallet != null ? wallet.getSoDuXu() : null)
                .build();
    }

    /**
     * UC04 (ActivityDiagram 04_image4.png):
     * Validate file format & content -> reject if violation -> update DB.
     */
    @Transactional
    public ProfileResponse updateMyProfile(Long userId, UpdateProfileRequest req) {
        if (Period.between(req.getNgaySinh(), LocalDate.now()).getYears() < 18) {
            throw ApiException.badRequest("UNDERAGE", "Ngày sinh không hợp lệ (cần từ 18 tuổi trở lên)");
        }
        moderationService.assertCleanContent(req.getHoTen(), "Họ tên");
        moderationService.assertCleanContent(req.getTieuSu(), "Tiểu sử");
        moderationService.assertCleanContent(req.getSoThich(), "Sở thích");

        if (req.getAnhDaiDien() != null && !req.getAnhDaiDien().isBlank()) {
            String url = req.getAnhDaiDien().trim().toLowerCase();
            if (!(url.startsWith("http://") || url.startsWith("https://")
                    || url.startsWith("/uploads/") || url.startsWith("/avatars/") || url.startsWith("/images/"))) {
                throw ApiException.badRequest("INVALID_IMAGE_URL", "Đường dẫn ảnh đại diện không hợp lệ");
            }
        }

        HoSoNguoiDung profile = hoSoRepository.findById(userId)
                .orElseThrow(() -> ApiException.notFound("PROFILE_NOT_FOUND", "Không tìm thấy hồ sơ"));

        profile.setHoTen(req.getHoTen().trim());
        profile.setNgaySinh(req.getNgaySinh());
        profile.setGioiTinh(req.getGioiTinh());
        if (req.getAnhDaiDien() != null && !req.getAnhDaiDien().isBlank()) {
            profile.setAnhDaiDien(req.getAnhDaiDien().trim());
        }
        profile.setTieuSu(req.getTieuSu());
        profile.setSoThich(req.getSoThich());
        if (req.getToaDoLat() != null) profile.setToaDoLat(req.getToaDoLat());
        if (req.getToaDoLng() != null) profile.setToaDoLng(req.getToaDoLng());
        hoSoRepository.save(profile);

        return getMyProfile(userId);
    }

    /**
     * UC07 (ActivityDiagram 06_image6.png):
     * Get and update CAI_DAT_TAI_KHOAN.
     */
    public CaiDatTaiKhoan getSettings(Long userId) {
        return caiDatRepository.findByIdTaiKhoan(userId)
                .orElseGet(() -> caiDatRepository.save(CaiDatTaiKhoan.builder()
                        .idTaiKhoan(userId)
                        .nhanThongBao(true)
                        .anViTri(false)
                        .build()));
    }

    @Transactional
    public CaiDatTaiKhoan updateSettings(Long userId, UpdateSettingsRequest req) {
        CaiDatTaiKhoan settings = getSettings(userId);
        settings.setNhanThongBao(req.getNhanThongBao());
        settings.setAnViTri(req.getAnViTri());
        return caiDatRepository.save(settings);
    }

    @Transactional
    public Map<String, Object> changePassword(Long userId, ChangePasswordRequest req) {
        if (!req.getNewPassword().equals(req.getConfirmPassword())) {
            throw ApiException.badRequest("PASSWORD_MISMATCH", "Xác nhận mật khẩu mới chưa khớp");
        }
        TaiKhoan account = taiKhoanRepository.findById(userId)
                .orElseThrow(() -> ApiException.notFound("USER_NOT_FOUND", "Không tìm thấy tài khoản"));
        if (!passwordEncoder.matches(req.getCurrentPassword(), account.getMatKhauHash())) {
            throw ApiException.badRequest("INVALID_CURRENT_PASSWORD", "Mật khẩu hiện tại không chính xác");
        }
        account.setMatKhauHash(passwordEncoder.encode(req.getNewPassword()));
        taiKhoanRepository.save(account);
        return Map.of("success", true, "message", "Đổi mật khẩu thành công");
    }

    @Transactional
    public Map<String, Object> deactivateAccount(AmouraUserPrincipal principal, DeactivateRequest req) {
        TaiKhoan account = taiKhoanRepository.findById(principal.getUserId())
                .orElseThrow(() -> ApiException.notFound("USER_NOT_FOUND", "Không tìm thấy tài khoản"));
        if (!passwordEncoder.matches(req.getPassword(), account.getMatKhauHash())) {
            throw ApiException.badRequest("INVALID_PASSWORD", "Mật khẩu xác nhận không đúng, từ chối vô hiệu hóa tài khoản");
        }
        account.setTrangThai("INACTIVE");
        taiKhoanRepository.save(account);
        if (principal.getTokenJti() != null) {
            long ttl = Math.max(principal.getTokenExpirationEpochMs() - System.currentTimeMillis(), 60_000L);
            ephemeralStore.set(JwtAuthenticationFilter.BLACKLIST_PREFIX + principal.getTokenJti(), "1", Duration.ofMillis(ttl));
        }
        return Map.of("deactivated", true, "message", "Tài khoản đã được vô hiệu hóa");
    }

    /**
     * UC06: Submit KYC verification (ID card + selfie).
     */
    @Transactional
    public HoSoKyc submitKyc(Long userId, KycSubmitRequest req) {
        HoSoNguoiDung profile = hoSoRepository.findById(userId)
                .orElseThrow(() -> ApiException.notFound("PROFILE_NOT_FOUND", "Không tìm thấy hồ sơ"));
        if ("VERIFIED".equals(profile.getTrangThaiKyc())) {
            throw ApiException.badRequest("ALREADY_VERIFIED", "Tài khoản của bạn đã được xác thực KYC");
        }
        if ("PENDING".equals(profile.getTrangThaiKyc())) {
            throw ApiException.conflict("KYC_ALREADY_PENDING", "Bạn đã gửi hồ sơ KYC và đang chờ Quản trị viên duyệt");
        }

        HoSoKyc saved = kycRepository.save(HoSoKyc.builder()
                .idTaiKhoan(userId)
                .anhCccd(req.getAnhCccd().trim())
                .anhSelfie(req.getAnhSelfie().trim())
                .trangThai("PENDING")
                .ngayGui(LocalDateTime.now())
                .build());

        profile.setTrangThaiKyc("PENDING");
        hoSoRepository.save(profile);
        return saved;
    }

    public Map<String, Object> getKycStatus(Long userId) {
        HoSoNguoiDung profile = hoSoRepository.findById(userId)
                .orElseThrow(() -> ApiException.notFound("PROFILE_NOT_FOUND", "Không tìm thấy hồ sơ"));
        HoSoKyc latest = kycRepository.findTopByIdTaiKhoanOrderByNgayGuiDesc(userId).orElse(null);
        return Map.of(
                "trangThaiKyc", profile.getTrangThaiKyc(),
                "hoSoKyc", latest != null ? latest : Map.of()
        );
    }
}
