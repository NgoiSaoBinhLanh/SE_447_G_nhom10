package com.amoura.core.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.time.LocalDateTime;

public class ChatDtos {

    @Data
    public static class SendMessageRequest {
        @Size(max = 2000, message = "Tin nhắn tối đa 2000 ký tự")
        private String noiDung;

        @NotBlank(message = "Loại tin nhắn không được để trống")
        @Pattern(regexp = "^(TEXT|IMAGE|STICKER|SYSTEM_GIFT|ICEBREAKER|DATE_PLACE)$", message = "Loại tin nhắn không hợp lệ")
        private String loaiTinNhan = "TEXT";

        private Long idChuDe;
        private Long idDiaDiem;
        private Long idQuaTang;
    }

    @Data
    public static class UpdateMessageStatusRequest {
        @NotBlank(message = "Trạng thái không hợp lệ")
        @Pattern(regexp = "^(DELIVERED|READ|REVOKED)$", message = "Trạng thái phải là DELIVERED, READ hoặc REVOKED")
        private String trangThai;
    }

    @Data
    public static class SendGiftRequest {
        @NotNull(message = "Vui lòng chọn quà tặng")
        private Long giftId;

        @Size(max = 500)
        private String noiDung;
    }

    @Data
    public static class StartCallRequest {
        @NotNull(message = "Thiếu ID tương hợp")
        private Long idTuongHop;
    }

    @Data
    public static class UpdateCallRequest {
        @NotBlank
        @Pattern(regexp = "^(COMPLETED|MISSED|REJECTED)$", message = "Trạng thái cuộc gọi không hợp lệ")
        private String trangThai;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MessageDto {
        private Long id;
        private Long idTuongHop;
        private Long idNguoiGui;
        private String noiDung;
        private String loaiTinNhan;
        private String trangThai;
        private LocalDateTime thoiGianGui;
        private Long idChuDe;
        private Long idDiaDiem;
        private Long idQuaTang;
        private String hieuUngDong;
        private Integer soNgayChuoi;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class GiftCatalogDto {
        private Long id;
        private String tenVatPham;
        private Integer giaXu;
        private String hinhAnh;
        private String hieuUngDong;
    }
}
