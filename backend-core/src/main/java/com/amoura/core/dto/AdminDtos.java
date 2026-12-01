package com.amoura.core.dto;

import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;

public class AdminDtos {

    @Data
    public static class BanUserRequest {
        @NotBlank(message = "Vui lòng nhập lý do khóa tài khoản")
        @Size(max = 500)
        private String lyDo;
    }

    @Data
    public static class KycReviewRequest {
        @NotBlank(message = "Thiếu quyết định duyệt KYC")
        @Pattern(regexp = "^(APPROVED|REJECTED)$", message = "Quyết định phải là APPROVED hoặc REJECTED")
        private String decision;

        @Size(max = 500)
        private String lyDoTuChoi;
    }

    @Data
    public static class ResolveReportRequest {
        @NotBlank(message = "Thiếu hướng xử lý báo cáo")
        @Pattern(regexp = "^(BAN_USER|DELETE_CONTENT|REJECT_REPORT)$", message = "Hành động không hợp lệ")
        private String action;

        @Size(max = 500)
        private String lyDo;
    }

    @Data
    public static class CreatePackageRequest {
        @NotBlank(message = "Tên gói không được để trống")
        private String tenGoi;

        @NotNull(message = "Số tiền không được để trống")
        @DecimalMin(value = "1000", message = "Số tiền phải lớn hơn 1.000đ")
        private BigDecimal soTien;

        @NotNull(message = "Số xu không được để trống")
        @Min(value = 1, message = "Số xu phải > 0")
        private Integer soXu;

        @Min(0)
        private Integer bonusXu = 0;
    }

    @Data
    public static class CreateVoucherRequest {
        @NotBlank(message = "Tên voucher không được để trống")
        private String tenVatPham;

        @NotNull(message = "Giá xu không được để trống")
        @Min(value = 1, message = "Giá xu phải > 0")
        private Integer giaXu;

        @NotBlank(message = "Mã code không được để trống")
        private String maCode;

        private String doiTac;

        @NotNull(message = "Số lượng tồn kho không được để trống")
        @Min(value = 1, message = "Số lượng phải > 0")
        private Integer soLuongConLai;

        private String hinhAnh;
    }

    @Data
    public static class UpdateItemStatusRequest {
        @NotBlank
        @Pattern(regexp = "^(ACTIVE|INACTIVE)$")
        private String trangThai;
    }
}
