package com.amoura.core.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class WalletDtos {

    @Data
    public static class TopUpRequest {
        @NotNull(message = "Vui lòng chọn gói nạp xu")
        private Long packageId;

        private String gateway = "VNPAY";
    }

    @Data
    public static class WebhookRequest {
        @NotBlank(message = "Thiếu mã giao dịch")
        private String maGiaoDich;

        @NotBlank(message = "Thiếu trạng thái giao dịch")
        private String status;

        @NotBlank(message = "Thiếu chữ ký xác thực")
        private String signature;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class StoreItemDto {
        private Long id;
        private String tenVatPham;
        private Integer giaXu;
        private String hinhAnh;
        private String trangThai;
        private String loaiHieuUng;
        private String hieuUngDong;
        private boolean owned;
        private String trangThaiSuDung;
        private Long soHuuId;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VoucherDto {
        private Long id;
        private String tenVatPham;
        private Integer giaXu;
        private String hinhAnh;
        private String trangThai;
        private String doiTac;
        private Integer soLuongConLai;
        private String maCode;
        private boolean redeemedByMe;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class InventoryItemDto {
        private Long soHuuId;
        private Long idVatPham;
        private String tenVatPham;
        private String hinhAnh;
        private Integer soLuong;
        private String trangThaiSuDung;
        private LocalDateTime ngayMua;
        private String loaiHieuUng;
        private String maCode;
        private String doiTac;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class WalletSummaryDto {
        private Integer soDuXu;
        private LocalDateTime ngayCapNhatCuoi;
        private List<GiaoDichDto> transactions;
        private List<InventoryItemDto> inventory;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class GiaoDichDto {
        private Long id;
        private String maGiaoDich;
        private BigDecimal soTien;
        private Integer soXu;
        private String loaiGiaoDich;
        private String trangThai;
        private LocalDateTime ngayGiaoDich;
    }
}
