package com.amoura.core.dto;

import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class ProfileDtos {

    @Data
    public static class UpdateProfileRequest {
        @NotBlank(message = "Họ và tên không được để trống")
        @Size(min = 2, max = 255, message = "Họ và tên từ 2 đến 255 ký tự")
        private String hoTen;

        @NotNull(message = "Ngày sinh không được để trống")
        private LocalDate ngaySinh;

        @NotBlank(message = "Giới tính không được để trống")
        @Pattern(regexp = "^(MALE|FEMALE|OTHER)$", message = "Giới tính không hợp lệ")
        private String gioiTinh;

        @Size(max = 500, message = "URL ảnh đại diện quá dài")
        private String anhDaiDien;

        @Size(max = 1000, message = "Tiểu sử tối đa 1000 ký tự")
        private String tieuSu;

        @Size(max = 500, message = "Sở thích tối đa 500 ký tự")
        private String soThich;

        private BigDecimal toaDoLat;
        private BigDecimal toaDoLng;
    }

    @Data
    public static class UpdateSettingsRequest {
        @NotNull(message = "Thiếu tùy chọn nhận thông báo")
        private Boolean nhanThongBao;

        @NotNull(message = "Thiếu tùy chọn ẩn vị trí")
        private Boolean anViTri;
    }

    @Data
    public static class ChangePasswordRequest {
        @NotBlank(message = "Vui lòng nhập mật khẩu hiện tại")
        private String currentPassword;

        @NotBlank(message = "Vui lòng nhập mật khẩu mới")
        @Size(min = 8, max = 100, message = "Mật khẩu mới phải ít nhất 8 ký tự")
        private String newPassword;

        @NotBlank(message = "Vui lòng xác nhận mật khẩu mới")
        private String confirmPassword;
    }

    @Data
    public static class DeactivateRequest {
        @NotBlank(message = "Vui lòng nhập mật khẩu để xác nhận vô hiệu hóa tài khoản")
        private String password;
    }

    @Data
    public static class KycSubmitRequest {
        @NotBlank(message = "Vui lòng tải lên ảnh CCCD/CMND")
        @Size(max = 500)
        private String anhCccd;

        @NotBlank(message = "Vui lòng tải lên ảnh Selfie xác thực")
        @Size(max = 500)
        private String anhSelfie;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProfileResponse {
        private Long idTaiKhoan;
        private String email;
        private String soDienThoai;
        private String vaiTro;
        private String hoTen;
        private LocalDate ngaySinh;
        private Integer tuoi;
        private String gioiTinh;
        private String anhDaiDien;
        private String tieuSu;
        private String soThich;
        private String trangThaiKyc;
        private BigDecimal toaDoLat;
        private BigDecimal toaDoLng;
        private Boolean nhanThongBao;
        private Boolean anViTri;
        private String mbti;
        private Integer diemTuongThich;
        private String kycLatestStatus;
        private String kycRejectReason;
        private LocalDateTime kycSubmittedAt;
        private List<String> activeEffects;
        private Integer soDuXu;
    }
}
