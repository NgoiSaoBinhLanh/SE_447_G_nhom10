package com.amoura.core.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

public class PostDtos {

    @Data
    public static class CreatePostRequest {
        @Size(max = 2000, message = "Nội dung bài viết tối đa 2000 ký tự")
        private String noiDung;

        @Size(max = 500, message = "URL hình ảnh tối đa 500 ký tự")
        private String hinhAnh;

        @Pattern(regexp = "^(PUBLIC|FRIENDS|PRIVATE)$", message = "Trạng thái phải là PUBLIC, FRIENDS hoặc PRIVATE")
        private String trangThai = "PUBLIC";
    }

    @Data
    public static class CreateCommentRequest {
        @NotBlank(message = "Nội dung bình luận không được để trống")
        @Size(max = 1000, message = "Bình luận tối đa 1000 ký tự")
        private String noiDung;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CommentDto {
        private Long id;
        private Long idBaiViet;
        private Long idTaiKhoan;
        private String authorName;
        private String authorAvatar;
        private String noiDung;
        private LocalDateTime thoiGian;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PostResponseDto {
        private Long id;
        private Long idTaiKhoan;
        private String authorName;
        private Integer authorAge;
        private String authorAvatar;
        private String authorKyc;
        private String authorMbti;
        private String noiDung;
        private String hinhAnh;
        private String trangThai;
        private LocalDateTime ngayDang;
        private long likeCount;
        private long commentCount;
        private boolean likedByMe;
        private List<CommentDto> comments;
    }
}
