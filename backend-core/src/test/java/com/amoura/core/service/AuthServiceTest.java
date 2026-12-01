package com.amoura.core.service;

import com.amoura.core.dto.AuthDtos.*;
import com.amoura.core.entity.*;
import com.amoura.core.exception.ApiException;
import com.amoura.core.repository.*;
import com.amoura.core.security.JwtAuthenticationFilter;
import com.amoura.core.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock private TaiKhoanRepository taiKhoanRepository;
    @Mock private HoSoNguoiDungRepository hoSoRepository;
    @Mock private CaiDatTaiKhoanRepository caiDatRepository;
    @Mock private ViXuAoRepository viXuAoRepository;

    private EphemeralStore ephemeralStore;
    private JwtService jwtService;
    private PasswordEncoder passwordEncoder;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        ephemeralStore = new EphemeralStore(null);
        jwtService = new JwtService(
                "test_access_secret_key_at_least_32_characters_long",
                "test_refresh_secret_key_at_least_32_characters_long",
                900000L,
                604800000L
        );
        passwordEncoder = new BCryptPasswordEncoder();
        authService = new AuthService(
                taiKhoanRepository,
                hoSoRepository,
                caiDatRepository,
                viXuAoRepository,
                passwordEncoder,
                jwtService,
                ephemeralStore,
                new ContentModerationService()
        );
    }

    @Test
    void registerCreatesInactiveAccountAndVerifyOtpActivatesIt() {
        RegisterRequest req = new RegisterRequest();
        req.setHoTen("Nguyễn Minh Anh");
        req.setEmail("newuser@amoura.vn");
        req.setSoDienThoai("0909123456");
        req.setNgaySinh(LocalDate.of(2001, 5, 12));
        req.setGioiTinh("FEMALE");
        req.setMatKhau("Amoura@123");
        req.setAgreeTerms(true);

        when(taiKhoanRepository.findByEmailIgnoreCase("newuser@amoura.vn")).thenReturn(Optional.empty());
        when(taiKhoanRepository.findBySoDienThoai("0909123456")).thenReturn(Optional.empty());
        when(taiKhoanRepository.save(any(TaiKhoan.class))).thenAnswer(inv -> {
            TaiKhoan tk = inv.getArgument(0);
            if (tk.getId() == null) tk.setId(100L);
            return tk;
        });

        Map<String, Object> regRes = authService.register(req);
        assertNotNull(regRes.get("devOtpHint"));
        String otp = String.valueOf(regRes.get("devOtpHint"));

        TaiKhoan savedInactive = TaiKhoan.builder()
                .id(100L)
                .email("newuser@amoura.vn")
                .vaiTro("USER")
                .trangThai("INACTIVE")
                .matKhauHash(passwordEncoder.encode("Amoura@123"))
                .ngayTao(LocalDateTime.now())
                .build();
        when(taiKhoanRepository.findByEmailOrPhone("newuser@amoura.vn")).thenReturn(Optional.of(savedInactive));
        when(hoSoRepository.findById(100L)).thenReturn(Optional.of(HoSoNguoiDung.builder()
                .idTaiKhoan(100L).hoTen("Nguyễn Minh Anh").trangThaiKyc("UNVERIFIED").build()));
        when(viXuAoRepository.findByIdTaiKhoan(100L)).thenReturn(Optional.of(ViXuAo.builder()
                .idTaiKhoan(100L).soDuXu(0).build()));

        VerifyOtpRequest wrongOtp = new VerifyOtpRequest();
        wrongOtp.setIdentifier("newuser@amoura.vn");
        wrongOtp.setOtp("000000");
        assertThrows(ApiException.class, () -> authService.verifyRegisterOtp(wrongOtp));

        VerifyOtpRequest okOtp = new VerifyOtpRequest();
        okOtp.setIdentifier("newuser@amoura.vn");
        okOtp.setOtp(otp);
        AuthResponse auth = authService.verifyRegisterOtp(okOtp);
        assertNotNull(auth.getAccessToken());
        assertEquals("ACTIVE", savedInactive.getTrangThai());
    }

    @Test
    void loginLocksAfterFiveFailedAttemptsAndBlocksBannedUser() {
        TaiKhoan active = TaiKhoan.builder()
                .id(2L)
                .email("minhanh@amoura.vn")
                .matKhauHash(passwordEncoder.encode("Amoura@123"))
                .vaiTro("USER")
                .trangThai("ACTIVE")
                .build();
        when(taiKhoanRepository.findByEmailOrPhone("minhanh@amoura.vn")).thenReturn(Optional.of(active));

        LoginRequest bad = new LoginRequest();
        bad.setIdentifier("minhanh@amoura.vn");
        bad.setMatKhau("WrongPass");

        for (int i = 0; i < 4; i++) {
            ApiException ex = assertThrows(ApiException.class, () -> authService.login(bad));
            assertEquals("INVALID_CREDENTIALS", ex.getCode());
        }
        ApiException locked = assertThrows(ApiException.class, () -> authService.login(bad));
        assertEquals("ACCOUNT_LOCKED_TOO_MANY_ATTEMPTS", locked.getCode());

        // Even with right password while locked -> blocked
        LoginRequest good = new LoginRequest();
        good.setIdentifier("minhanh@amoura.vn");
        good.setMatKhau("Amoura@123");
        ApiException stillLocked = assertThrows(ApiException.class, () -> authService.login(good));
        assertEquals("ACCOUNT_LOCKED_TOO_MANY_ATTEMPTS", stillLocked.getCode());
    }

    @Test
    void logoutBlacklistsTokenAndForgotPasswordResetsHash() {
        String token = jwtService.generateAccessToken(2L, "minhanh@amoura.vn", "USER");
        String jti = jwtService.parseAccessToken(token).getId();

        Map<String, Object> logoutRes = authService.logout("Bearer " + token);
        assertEquals(true, logoutRes.get("loggedOut"));
        assertTrue(ephemeralStore.exists(JwtAuthenticationFilter.BLACKLIST_PREFIX + jti));

        TaiKhoan user = TaiKhoan.builder()
                .id(2L).email("minhanh@amoura.vn").trangThai("ACTIVE")
                .matKhauHash(passwordEncoder.encode("OldPass@123")).build();
        when(taiKhoanRepository.findByEmailOrPhone("minhanh@amoura.vn")).thenReturn(Optional.of(user));
        when(taiKhoanRepository.findByEmailIgnoreCase("minhanh@amoura.vn")).thenReturn(Optional.of(user));

        IdentifierRequest idReq = new IdentifierRequest();
        idReq.setIdentifier("minhanh@amoura.vn");
        Map<String, Object> otpRes = authService.requestForgotPasswordOtp(idReq);

        VerifyOtpRequest verifyReq = new VerifyOtpRequest();
        verifyReq.setIdentifier("minhanh@amoura.vn");
        verifyReq.setOtp(String.valueOf(otpRes.get("devOtpHint")));
        Map<String, Object> verified = authService.verifyForgotPasswordOtp(verifyReq);

        ResetPasswordRequest resetReq = new ResetPasswordRequest();
        resetReq.setResetToken(String.valueOf(verified.get("resetToken")));
        resetReq.setNewPassword("NewPass@123");
        resetReq.setConfirmPassword("NewPass@123");
        authService.resetPassword(resetReq);

        assertTrue(passwordEncoder.matches("NewPass@123", user.getMatKhauHash()));
    }
}
