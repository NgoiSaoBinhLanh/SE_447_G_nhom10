package com.amoura.core.dto;

import jakarta.validation.constraints.*;
import lombok.*;

import java.time.LocalDate;

public class AuthDtos {

    @Data
    public static class RegisterRequest {
        @NotBlank(message = "Họ và tên không được để trống")
        @Size(min = 2, max = 100, message = "Họ và tên phải từ 2 đến 100 ký tự")
        private String hoTen;

        @NotBlank(message = "Email không được để trống")
        @Email(message = "Email không đúng định dạng")
        private String email;

        @Pattern(regexp = "^$|^[0-9]{9,15}$", message = "Số điện thoại phải từ 9 đến 15 chữ số")
        private String soDienThoai;

        @NotNull(message = "Ngày sinh không được để trống")
        private LocalDate ngaySinh;

        @NotBlank(message = "Giới tính không được để trống")
        @Pattern(regexp = "^(MALE|FEMALE|OTHER)$", message = "Giới tính phải là MALE, FEMALE hoặc OTHER")
        private String gioiTinh;

        @NotBlank(message = "Mật khẩu không được để trống")
        @Size(min = 8, max = 100, message = "Mật khẩu phải có ít nhất 8 ký tự")
        private String matKhau;

        @AssertTrue(message = "Bạn cần đồng ý với điều khoản dịch vụ để đăng ký")
        private boolean agreeTerms;
    }

    @Data
    public static class VerifyOtpRequest {
        @NotBlank(message = "Email hoặc SĐT không được để trống")
        private String identifier;

        @NotBlank(message = "Mã OTP không được để trống")
        @Pattern(regexp = "^[0-9]{6}$", message = "Mã OTP gồm 6 chữ số")
        private String otp;
    }

    @Data
    public static class IdentifierRequest {
        @NotBlank(message = "Vui lòng nhập Email hoặc Số điện thoại")
        private String identifier;
    }

    @Data
    public static class LoginRequest {
        @NotBlank(message = "Vui lòng nhập Email hoặc Số điện thoại")
        private String identifier;

        @NotBlank(message = "Vui lòng nhập mật khẩu")
        private String matKhau;

        private boolean rememberMe;
    }

    @Data
    public static class ResetPasswordRequest {
        @NotBlank(message = "Thiếu mã phiên đặt lại mật khẩu")
        private String resetToken;

        @NotBlank(message = "Mật khẩu mới không được để trống")
        @Size(min = 8, max = 100, message = "Mật khẩu mới phải có ít nhất 8 ký tự")
        private String newPassword;

        @NotBlank(message = "Xác nhận mật khẩu không được để trống")
        private String confirmPassword;
    }

    @Data
    public static class RefreshRequest {
        @NotBlank(message = "Thiếu refreshToken")
        private String refreshToken;
    }

    @Data
    public static class OAuthLoginRequest {
        @NotBlank(message = "Provider không hợp lệ")
        private String provider;

        @NotBlank(message = "Email không được để trống")
        @Email(message = "Email không đúng định dạng")
        private String email;

        private String hoTen;
        private String anhDaiDien;
    }

    @Data
    @Builder
    @AllArgsConstructor
    @NoArgsConstructor
    public static class UserSummary {
        private Long id;
        private String email;
        private String soDienThoai;
        private String vaiTro;
        private String trangThai;
        private String hoTen;
        private String anhDaiDien;
        private String trangThaiKyc;
        private Integer soDuXu;
    }

    @Data
    @Builder
    @AllArgsConstructor
    @NoArgsConstructor
    public static class AuthResponse {
        private String accessToken;
        private String refreshToken;
        private long expiresInMs;
        private UserSummary user;
    }
}
