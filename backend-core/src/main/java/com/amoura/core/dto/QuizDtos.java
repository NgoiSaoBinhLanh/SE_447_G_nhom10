package com.amoura.core.dto;

import jakarta.validation.constraints.NotEmpty;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public class QuizDtos {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class QuizOptionDto {
        private String key;
        private String title;
        private String subtitle;
        private String trait;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class QuizQuestionDto {
        private Long id;
        private Integer thuTu;
        private String trucTinhCach;
        private String nhom;
        private String noiDung;
        private List<QuizOptionDto> options;
    }

    @Data
    public static class SubmitQuizRequest {
        @NotEmpty(message = "Vui lòng trả lời đầy đủ bộ câu hỏi trắc nghiệm")
        private Map<Long, String> answers;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class QuizResultResponse {
        private Long id;
        private String loaiTinhCach;
        private Integer diemSo;
        private String title;
        private String description;
        private List<String> strengths;
        private LocalDateTime ngayThucHien;
    }
}
