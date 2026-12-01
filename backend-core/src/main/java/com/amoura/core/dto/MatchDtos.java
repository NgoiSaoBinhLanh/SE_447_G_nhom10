package com.amoura.core.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

public class MatchDtos {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CandidateDto {
        private Long id;
        private String hoTen;
        private Integer tuoi;
        private String gioiTinh;
        private String anhDaiDien;
        private String tieuSu;
        private List<String> soThich;
        private String trangThaiKyc;
        private String mbti;
        private Integer matchScore;
        private String distanceLabel;
        private Double distanceKm;
    }

    @Data
    public static class SwipeRequest {
        @NotNull(message = "Thiếu ID hồ sơ đối phương")
        private Long targetUserId;

        @NotNull(message = "Thiếu trạng thái thích/bỏ qua")
        private Boolean isLike;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SwipeResponse {
        private boolean isLike;
        private boolean matched;
        private Long matchId;
        private String statusText;
        private String message;
        private CandidateDto partner;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MatchSummaryDto {
        private Long matchId;
        private Long partnerId;
        private String partnerName;
        private Integer partnerAge;
        private String partnerAvatar;
        private String partnerKyc;
        private String partnerMbti;
        private Integer soNgayChuoi;
        private LocalDateTime ngayTuongHop;
        private LocalDateTime thoiGianTuongTacCuoi;
    }

    @Data
    public static class ReportRequest {
        @NotBlank(message = "Loại đối tượng vi phạm không được để trống")
        @Pattern(regexp = "^(USER|POST|COMMENT)$", message = "Loại đối tượng phải là USER, POST hoặc COMMENT")
        private String loaiDoiTuong;

        @NotNull(message = "Thiếu ID đối tượng vi phạm")
        private Long idDoiTuongViPham;

        @NotBlank(message = "Vui lòng chọn hoặc nhập lý do báo cáo")
        @Size(max = 1000, message = "Lý do báo cáo tối đa 1000 ký tự")
        private String lyDo;

        @Size(max = 500)
        private String anhBangChung;
    }
}
