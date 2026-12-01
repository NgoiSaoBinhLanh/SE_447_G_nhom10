package com.amoura.core.service;

import com.amoura.core.dto.AuthDtos.*;
import com.amoura.core.entity.*;
import com.amoura.core.exception.ApiException;
import com.amoura.core.repository.*;
import com.amoura.core.security.JwtAuthenticationFilter;
import com.amoura.core.security.JwtService;
import io.jsonwebtoken.Claims;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Period;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
public class AuthService {

    private static final int MAX_LOGIN_ATTEMPTS = 5;
    private static final Duration LOGIN_LOCK_DURATION = Duration.ofMinutes(15);
    private static final Duration REGISTER_OTP_TTL = Duration.ofSeconds(60);
    private static final Duration RESET_OTP_TTL = Duration.ofMinutes(5);
    private static final Duration RESET_TOKEN_TTL = Duration.ofMinutes(10);

    private static final String OTP_REG_PREFIX = "otp:register:";
    private static final String OTP_RESET_PREFIX = "otp:reset:";
    private static final String RESET_TOKEN_PREFIX = "reset_token:";
    private static final String LOGIN_ATTEMPT_PREFIX = "login:attempts:";
    private static final String LOGIN_LOCK_PREFIX = "login:lock:";

    private final TaiKhoanRepository taiKhoanRepository;
    private final HoSoNguoiDungRepository hoSoRepository;
    private final CaiDatTaiKhoanRepository caiDatRepository;
    private final ViXuAoRepository viXuAoRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final EphemeralStore ephemeralStore;
    private final ContentModerationService moderationService;
    private final SecureRandom random = new SecureRandom();

    public AuthService(
            TaiKhoanRepository taiKhoanRepository,
            HoSoNguoiDungRepository hoSoRepository,
            CaiDatTaiKhoanRepository caiDatRepository,
            ViXuAoRepository viXuAoRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            EphemeralStore ephemeralStore,
            ContentModerationService moderationService
    ) {
        this.taiKhoanRepository = taiKhoanRepository;
        this.hoSoRepository = hoSoRepository;
        this.caiDatRepository = caiDatRepository;
        this.viXuAoRepository = viXuAoRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.ephemeralStore = ephemeralStore;
        this.moderationService = moderationService;
    }

    /**
     * UC01 (ActivityDiagram 01_image1.png):
     * Save account as INACTIVE (pending OTP) and send 60s OTP.
     */
    @Transactional
    public Map<String, Object> register(RegisterRequest req) {
        if (Period.between(req.getNgaySinh(), LocalDate.now()).getYears() < 18) {
            throw ApiException.badRequest("UNDERAGE", "Bạn phải đủ 18 tuổi trở lên để sử dụng Amoura");
        }
        moderationService.assertCleanContent(req.getHoTen(), "Họ tên");

        String cleanEmail = req.getEmail().trim().toLowerCase();
        String cleanPhone = (req.getSoDienThoai() != null && !req.getSoDienThoai().isBlank())
                ? req.getSoDienThoai().trim()
                : null;

        Optional<TaiKhoan> existingByEmail = taiKhoanRepository.findByEmailIgnoreCase(cleanEmail);
        if (existingByEmail.isPresent()) {
            TaiKhoan existing = existingByEmail.get();
            if (!"INACTIVE".equals(existing.getTrangThai())) {
                throw ApiException.conflict("EMAIL_EXISTS", "Email đã tồn tại trong hệ thống. Vui lòng đăng nhập.");
            }
            // Re-registering an unverified pending account updates fields and resends OTP
            existing.setSoDienThoai(cleanPhone);
            existing.setMatKhauHash(passwordEncoder.encode(req.getMatKhau()));
            taiKhoanRepository.save(existing);

            HoSoNguoiDung profile = hoSoRepository.findById(existing.getId()).orElse(null);
            if (profile != null) {
                profile.setHoTen(req.getHoTen().trim());
                profile.setNgaySinh(req.getNgaySinh());
                profile.setGioiTinh(req.getGioiTinh());
                hoSoRepository.save(profile);
            }
            String otp = generateAndStoreOtp(OTP_REG_PREFIX + cleanEmail, REGISTER_OTP_TTL);
            return buildOtpResponse(cleanEmail, otp, REGISTER_OTP_TTL.toSeconds(), "Tài khoản đang chờ xác thực. Mã OTP mới đã được gửi.");
        }

        if (cleanPhone != null && taiKhoanRepository.findBySoDienThoai(cleanPhone).isPresent()) {
            throw ApiException.conflict("PHONE_EXISTS", "Số điện thoại đã được đăng ký. Vui lòng đăng nhập.");
        }

        TaiKhoan account = taiKhoanRepository.save(TaiKhoan.builder()
                .email(cleanEmail)
                .soDienThoai(cleanPhone)
                .matKhauHash(passwordEncoder.encode(req.getMatKhau()))
                .vaiTro("USER")
                .trangThai("INACTIVE")
                .ngayTao(LocalDateTime.now())
                .build());

        hoSoRepository.save(HoSoNguoiDung.builder()
                .idTaiKhoan(account.getId())
                .hoTen(req.getHoTen().trim())
                .ngaySinh(req.getNgaySinh())
                .gioiTinh(req.getGioiTinh())
                .anhDaiDien("/uploads/avatars/default.svg")
                .trangThaiKyc("UNVERIFIED")
                .build());

        caiDatRepository.save(CaiDatTaiKhoan.builder()
                .idTaiKhoan(account.getId())
                .nhanThongBao(true)
                .anViTri(false)
                .build());

        viXuAoRepository.save(ViXuAo.builder()
                .idTaiKhoan(account.getId())
                .soDuXu(0)
                .ngayCapNhatCuoi(LocalDateTime.now())
                .build());

        String otp = generateAndStoreOtp(OTP_REG_PREFIX + cleanEmail, REGISTER_OTP_TTL);
        return buildOtpResponse(cleanEmail, otp, REGISTER_OTP_TTL.toSeconds(), "Đã lưu tài khoản ở trạng thái chờ. Vui lòng nhập mã OTP trong 60 giây.");
    }

    @Transactional
    public AuthResponse verifyRegisterOtp(VerifyOtpRequest req) {
        TaiKhoan account = taiKhoanRepository.findByEmailOrPhone(req.getIdentifier().trim())
                .orElseThrow(() -> ApiException.notFound("ACCOUNT_NOT_FOUND", "Không tìm thấy tài khoản chờ kích hoạt"));

        String key = OTP_REG_PREFIX + account.getEmail().toLowerCase();
        String expected = ephemeralStore.get(key);
        if (expected == null || !expected.equals(req.getOtp().trim())) {
            throw ApiException.badRequest("OTP_INVALID_OR_EXPIRED", "Mã OTP không chính xác hoặc đã hết hạn. Vui lòng nhập lại hoặc gửi lại mã.");
        }

        ephemeralStore.delete(key);
        account.setTrangThai("ACTIVE");
        taiKhoanRepository.save(account);
        return issueAuthResponse(account);
    }

    public Map<String, Object> resendRegisterOtp(IdentifierRequest req) {
        TaiKhoan account = taiKhoanRepository.findByEmailOrPhone(req.getIdentifier().trim())
                .orElseThrow(() -> ApiException.notFound("ACCOUNT_NOT_FOUND", "Không tìm thấy tài khoản"));
        if ("ACTIVE".equals(account.getTrangThai())) {
            throw ApiException.badRequest("ALREADY_ACTIVE", "Tài khoản đã được kích hoạt trước đó");
        }
        if ("BANNED".equals(account.getTrangThai())) {
            throw ApiException.forbidden("ACCOUNT_BANNED", "Tài khoản đã bị khóa");
        }
        String otp = generateAndStoreOtp(OTP_REG_PREFIX + account.getEmail().toLowerCase(), REGISTER_OTP_TTL);
        return buildOtpResponse(account.getEmail(), otp, REGISTER_OTP_TTL.toSeconds(), "Đã gửi lại mã OTP xác thực.");
    }

    /**
     * UC02 (ActivityDiagram 02_image2.png):
     * Validate credentials -> check login attempt limit (lock if exceeded) -> check account lock status -> issue JWT.
     */
    public AuthResponse login(LoginRequest req) {
        String idKey = req.getIdentifier().trim().toLowerCase();
        if (ephemeralStore.exists(LOGIN_LOCK_PREFIX + idKey)) {
            throw ApiException.tooManyRequests(
                    "ACCOUNT_LOCKED_TOO_MANY_ATTEMPTS",
                    "Bạn đã đăng nhập sai quá 5 lần. Tài khoản tạm khóa trong 15 phút."
            );
        }

        Optional<TaiKhoan> found = taiKhoanRepository.findByEmailOrPhone(req.getIdentifier().trim());
        if (found.isEmpty() || !passwordEncoder.matches(req.getMatKhau(), found.get().getMatKhauHash())) {
            long attempts = ephemeralStore.incrementWithTtl(LOGIN_ATTEMPT_PREFIX + idKey, LOGIN_LOCK_DURATION);
            if (attempts >= MAX_LOGIN_ATTEMPTS) {
                ephemeralStore.set(LOGIN_LOCK_PREFIX + idKey, "LOCKED", LOGIN_LOCK_DURATION);
                throw ApiException.tooManyRequests(
                        "ACCOUNT_LOCKED_TOO_MANY_ATTEMPTS",
                        "Vượt quá giới hạn số lần đăng nhập sai (5 lần). Tài khoản tạm khóa 15 phút."
                );
            }
            long remaining = MAX_LOGIN_ATTEMPTS - attempts;
            throw ApiException.unauthorized(
                    "INVALID_CREDENTIALS",
                    "Tài khoản hoặc mật khẩu không chính xác (còn " + remaining + " lần thử)."
            );
        }

        ephemeralStore.delete(LOGIN_ATTEMPT_PREFIX + idKey);
        TaiKhoan account = found.get();

        if ("BANNED".equals(account.getTrangThai())) {
            throw ApiException.forbidden("ACCOUNT_BANNED", "Tài khoản của bạn đã bị khóa do vi phạm tiêu chuẩn cộng đồng.");
        }
        if ("INACTIVE".equals(account.getTrangThai())) {
            throw ApiException.forbidden("ACCOUNT_INACTIVE", "Tài khoản chưa xác thực OTP. Vui lòng hoàn tất xác thực.");
        }

        return issueAuthResponse(account);
    }

    /**
     * UC03 (ActivityDiagram 03_image3.png):
     * Step 1: Verify account exists -> send OTP.
     */
    public Map<String, Object> requestForgotPasswordOtp(IdentifierRequest req) {
        TaiKhoan account = taiKhoanRepository.findByEmailOrPhone(req.getIdentifier().trim())
                .orElseThrow(() -> ApiException.notFound("ACCOUNT_NOT_FOUND", "Tài khoản không tồn tại trong hệ thống. Vui lòng kiểm tra lại Email/SĐT."));
        if ("BANNED".equals(account.getTrangThai())) {
            throw ApiException.forbidden("ACCOUNT_BANNED", "Tài khoản đang bị khóa, không thể khôi phục mật khẩu.");
        }
        String otp = generateAndStoreOtp(OTP_RESET_PREFIX + account.getEmail().toLowerCase(), RESET_OTP_TTL);
        return buildOtpResponse(account.getEmail(), otp, RESET_OTP_TTL.toSeconds(), "Đã gửi mã OTP khôi phục mật khẩu.");
    }

    /**
     * UC03 Step 2: Verify OTP -> issue short-lived resetToken.
     */
    public Map<String, Object> verifyForgotPasswordOtp(VerifyOtpRequest req) {
        TaiKhoan account = taiKhoanRepository.findByEmailOrPhone(req.getIdentifier().trim())
                .orElseThrow(() -> ApiException.notFound("ACCOUNT_NOT_FOUND", "Tài khoản không tồn tại"));
        String key = OTP_RESET_PREFIX + account.getEmail().toLowerCase();
        String expected = ephemeralStore.get(key);
        if (expected == null || !expected.equals(req.getOtp().trim())) {
            throw ApiException.badRequest("OTP_INVALID_OR_EXPIRED", "Mã OTP không đúng hoặc đã hết hạn.");
        }
        ephemeralStore.delete(key);
        String resetToken = UUID.randomUUID().toString();
        ephemeralStore.set(RESET_TOKEN_PREFIX + resetToken, account.getEmail().toLowerCase(), RESET_TOKEN_TTL);
        return Map.of(
                "verified", true,
                "resetToken", resetToken,
                "message", "Xác thực OTP thành công. Vui lòng đặt mật khẩu mới."
        );
    }

    /**
     * UC03 Step 3: Save new password.
     */
    @Transactional
    public Map<String, Object> resetPassword(ResetPasswordRequest req) {
        if (!req.getNewPassword().equals(req.getConfirmPassword())) {
            throw ApiException.badRequest("PASSWORD_MISMATCH", "Xác nhận mật khẩu chưa khớp");
        }
        String email = ephemeralStore.get(RESET_TOKEN_PREFIX + req.getResetToken().trim());
        if (email == null) {
            throw ApiException.badRequest("RESET_TOKEN_INVALID", "Phiên đặt lại mật khẩu đã hết hạn. Vui lòng thực hiện lại.");
        }
        TaiKhoan account = taiKhoanRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> ApiException.notFound("ACCOUNT_NOT_FOUND", "Không tìm thấy tài khoản"));

        account.setMatKhauHash(passwordEncoder.encode(req.getNewPassword()));
        taiKhoanRepository.save(account);
        ephemeralStore.delete(RESET_TOKEN_PREFIX + req.getResetToken().trim());
        ephemeralStore.delete(LOGIN_ATTEMPT_PREFIX + email.toLowerCase());
        ephemeralStore.delete(LOGIN_LOCK_PREFIX + email.toLowerCase());

        return Map.of(
                "success", true,
                "message", "Khôi phục mật khẩu thành công! Bạn có thể đăng nhập bằng mật khẩu mới."
        );
    }

    /**
     * UC23 (ActivityDiagram 11_image11.png):
     * Blacklist JWT token on server.
     */
    public Map<String, Object> logout(String bearerHeader) {
        if (bearerHeader != null && bearerHeader.startsWith("Bearer ")) {
            String token = bearerHeader.substring(7).trim();
            try {
                Claims claims = jwtService.parseAccessToken(token);
                String jti = claims.getId();
                long expMs = claims.getExpiration() != null
                        ? Math.max(claims.getExpiration().getTime() - System.currentTimeMillis(), 60_000L)
                        : jwtService.getAccessExpirationMs();
                if (jti != null) {
                    ephemeralStore.set(JwtAuthenticationFilter.BLACKLIST_PREFIX + jti, "1", Duration.ofMillis(expMs));
                }
            } catch (Exception ignored) {
                // Token already invalid/expired; logout still succeeds cleanly
            }
        }
        return Map.of("loggedOut", true, "message", "Đăng xuất thành công");
    }

    public AuthResponse refresh(RefreshRequest req) {
        Claims claims;
        try {
            claims = jwtService.parseRefreshToken(req.getRefreshToken().trim());
        } catch (Exception ex) {
            throw ApiException.unauthorized("INVALID_REFRESH_TOKEN", "Refresh token không hợp lệ hoặc đã hết hạn");
        }
        Long userId = Long.parseLong(claims.getSubject());
        TaiKhoan account = taiKhoanRepository.findById(userId)
                .orElseThrow(() -> ApiException.unauthorized("ACCOUNT_NOT_FOUND", "Tài khoản không tồn tại"));
        if (!"ACTIVE".equals(account.getTrangThai())) {
            throw ApiException.forbidden("ACCOUNT_INACTIVE", "Tài khoản không ở trạng thái hoạt động");
        }
        return issueAuthResponse(account);
    }

    @Transactional
    public AuthResponse oauthLogin(OAuthLoginRequest req) {
        String email = req.getEmail().trim().toLowerCase();
        TaiKhoan account = taiKhoanRepository.findByEmailIgnoreCase(email).orElseGet(() -> {
            TaiKhoan created = taiKhoanRepository.save(TaiKhoan.builder()
                    .email(email)
                    .matKhauHash(passwordEncoder.encode(UUID.randomUUID().toString()))
                    .vaiTro("USER")
                    .trangThai("ACTIVE")
                    .ngayTao(LocalDateTime.now())
                    .build());
            String hoTen = (req.getHoTen() != null && !req.getHoTen().isBlank())
                    ? req.getHoTen().trim()
                    : email.substring(0, email.indexOf('@'));
            hoSoRepository.save(HoSoNguoiDung.builder()
                    .idTaiKhoan(created.getId())
                    .hoTen(hoTen)
                    .ngaySinh(LocalDate.of(2000, 1, 1))
                    .gioiTinh("OTHER")
                    .anhDaiDien(req.getAnhDaiDien())
                    .trangThaiKyc("UNVERIFIED")
                    .build());
            caiDatRepository.save(CaiDatTaiKhoan.builder()
                    .idTaiKhoan(created.getId())
                    .nhanThongBao(true)
                    .anViTri(false)
                    .build());
            viXuAoRepository.save(ViXuAo.builder()
                    .idTaiKhoan(created.getId())
                    .soDuXu(0)
                    .ngayCapNhatCuoi(LocalDateTime.now())
                    .build());
            return created;
        });

        if ("BANNED".equals(account.getTrangThai())) {
            throw ApiException.forbidden("ACCOUNT_BANNED", "Tài khoản của bạn đã bị khóa");
        }
        if ("INACTIVE".equals(account.getTrangThai())) {
            account.setTrangThai("ACTIVE");
            taiKhoanRepository.save(account);
        }
        return issueAuthResponse(account);
    }

    private AuthResponse issueAuthResponse(TaiKhoan account) {
        String accessToken = jwtService.generateAccessToken(account.getId(), account.getEmail(), account.getVaiTro());
        String refreshToken = jwtService.generateRefreshToken(account.getId(), account.getEmail(), account.getVaiTro());
        HoSoNguoiDung profile = hoSoRepository.findById(account.getId()).orElse(null);
        ViXuAo wallet = viXuAoRepository.findByIdTaiKhoan(account.getId()).orElse(null);

        UserSummary summary = UserSummary.builder()
                .id(account.getId())
                .email(account.getEmail())
                .soDienThoai(account.getSoDienThoai())
                .vaiTro(account.getVaiTro())
                .trangThai(account.getTrangThai())
                .hoTen(profile != null ? profile.getHoTen() : account.getEmail())
                .anhDaiDien(profile != null ? profile.getAnhDaiDien() : null)
                .trangThaiKyc(profile != null ? profile.getTrangThaiKyc() : "UNVERIFIED")
                .soDuXu(wallet != null ? wallet.getSoDuXu() : 0)
                .build();

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .expiresInMs(jwtService.getAccessExpirationMs())
                .user(summary)
                .build();
    }

    private String generateAndStoreOtp(String key, Duration ttl) {
        String otp = String.format("%06d", random.nextInt(1_000_000));
        ephemeralStore.set(key, otp, ttl);
        return otp;
    }

    private Map<String, Object> buildOtpResponse(String email, String otp, long expiresInSeconds, String message) {
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("email", email);
        res.put("expiresInSeconds", expiresInSeconds);
        res.put("message", message);
        res.put("devOtpHint", otp);
        return res;
    }
}
