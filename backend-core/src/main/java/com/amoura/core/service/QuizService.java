package com.amoura.core.service;

import com.amoura.core.dto.QuizDtos.*;
import com.amoura.core.entity.CauHoiTracNghiem;
import com.amoura.core.entity.KetQuaTracNghiem;
import com.amoura.core.exception.ApiException;
import com.amoura.core.repository.CauHoiTracNghiemRepository;
import com.amoura.core.repository.KetQuaTracNghiemRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class QuizService {

    private static final Map<String, String[]> MBTI_DESCRIPTIONS = Map.ofEntries(
            Map.entry("ENFP", new String[]{"Người Truyền Cảm Hứng Lãng Mạn", "Nhiệt huyết, giàu trí tưởng tượng và luôn lan tỏa năng lượng tích cực trong mọi buổi hẹn."}),
            Map.entry("INFJ", new String[]{"Tâm Hồn Đồng Điệu Sâu Sắc", "Nhạy cảm, tinh tế và luôn tìm kiếm sự kết nối chân thành, bền vững lâu dài."}),
            Map.entry("INTJ", new String[]{"Chiến Lược Gia Tinh Tế", "Thông minh, độc lập, chung thủy và cực kỳ nghiêm túc khi đã chọn đúng người."}),
            Map.entry("ENFJ", new String[]{"Người Dẫn Lối Ấm Áp", "Biết lắng nghe, quan tâm chu đáo và luôn tạo cảm giác an toàn cho nửa kia."}),
            Map.entry("ISFP", new String[]{"Nghệ Sĩ Dịu Dàng", "Yêu cái đẹp, thích những khoảnh khắc bình yên và thể hiện tình cảm qua từng cử chỉ nhỏ."}),
            Map.entry("ENTP", new String[]{"Nhà Khám Phá Hài Hước", "Linh hoạt, thông minh và luôn khiến các buổi trò chuyện tràn ngập tiếng cười."}),
            Map.entry("ESTP", new String[]{"Người Chinh Phục Năng Động", "Thực tế, quyến rũ và thích những trải nghiệm hẹn hò đầy sức sống."}),
            Map.entry("ISFJ", new String[]{"Người Bảo Vệ Chu Đáo", "Chân thành, tận tâm và luôn nhớ từng sở thích nhỏ của người mình yêu."})
    );

    private final CauHoiTracNghiemRepository questionRepository;
    private final KetQuaTracNghiemRepository resultRepository;
    private final ObjectMapper objectMapper;

    public QuizService(
            CauHoiTracNghiemRepository questionRepository,
            KetQuaTracNghiemRepository resultRepository,
            ObjectMapper objectMapper
    ) {
        this.questionRepository = questionRepository;
        this.resultRepository = resultRepository;
        this.objectMapper = objectMapper;
    }

    /**
     * UC05 (ActivityDiagram 05_image5.png): Load question bank from DB.
     */
    public Map<String, Object> getQuestionsAndLatest(Long userId) {
        List<CauHoiTracNghiem> questions = questionRepository.findAllByOrderByThuTuAsc();
        List<QuizQuestionDto> dtos = questions.stream().map(q -> {
            List<QuizOptionDto> opts = parseOptions(q.getDapAnJson());
            return QuizQuestionDto.builder()
                    .id(q.getId())
                    .thuTu(q.getThuTu())
                    .trucTinhCach(q.getTrucTinhCach())
                    .nhom(q.getNhom())
                    .noiDung(q.getNoiDung())
                    .options(opts)
                    .build();
        }).toList();

        KetQuaTracNghiem latest = resultRepository.findTopByIdTaiKhoanOrderByNgayThucHienDesc(userId).orElse(null);
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("questions", dtos);
        response.put("totalQuestions", dtos.size());
        if (latest != null) {
            response.put("latestResult", toResponse(latest));
        }
        return response;
    }

    /**
     * UC05 (ActivityDiagram 05_image5.png):
     * Verify all answers provided -> [chưa đủ] prompt missing -> [Đủ] compute MBTI & save to DB.
     */
    @Transactional
    public QuizResultResponse submitQuiz(Long userId, SubmitQuizRequest req) {
        List<CauHoiTracNghiem> questions = questionRepository.findAllByOrderByThuTuAsc();
        if (questions.isEmpty()) {
            throw ApiException.badRequest("NO_QUESTIONS", "Bộ câu hỏi trắc nghiệm chưa được khởi tạo trong CSDL");
        }

        List<Long> missingIds = new ArrayList<>();
        Map<String, Integer> traitCounts = new HashMap<>();

        for (CauHoiTracNghiem q : questions) {
            String answerKey = req.getAnswers() != null ? req.getAnswers().get(q.getId()) : null;
            if (answerKey == null || answerKey.isBlank()) {
                missingIds.add(q.getId());
                continue;
            }
            List<QuizOptionDto> opts = parseOptions(q.getDapAnJson());
            Optional<QuizOptionDto> chosen = opts.stream()
                    .filter(o -> o.getKey().equalsIgnoreCase(answerKey.trim()))
                    .findFirst();
            if (chosen.isEmpty()) {
                throw ApiException.badRequest("INVALID_OPTION", "Đáp án không hợp lệ cho câu hỏi số " + q.getThuTu());
            }
            traitCounts.merge(chosen.get().getTrait().toUpperCase(), 1, Integer::sum);
        }

        if (!missingIds.isEmpty()) {
            throw ApiException.badRequest(
                    "INCOMPLETE_ANSWERS",
                    "Bạn còn thiếu " + missingIds.size() + " câu hỏi chưa trả lời. Vui lòng hoàn thành đầy đủ.",
                    Map.of("missingQuestionIds", missingIds.toString())
            );
        }

        String mbti = ""
                + (traitCounts.getOrDefault("E", 0) >= traitCounts.getOrDefault("I", 0) ? "E" : "I")
                + (traitCounts.getOrDefault("S", 0) >= traitCounts.getOrDefault("N", 0) ? "S" : "N")
                + (traitCounts.getOrDefault("T", 0) >= traitCounts.getOrDefault("F", 0) ? "T" : "F")
                + (traitCounts.getOrDefault("J", 0) >= traitCounts.getOrDefault("P", 0) ? "J" : "P");

        int dominance = Math.abs(traitCounts.getOrDefault("E", 0) - traitCounts.getOrDefault("I", 0))
                + Math.abs(traitCounts.getOrDefault("S", 0) - traitCounts.getOrDefault("N", 0))
                + Math.abs(traitCounts.getOrDefault("T", 0) - traitCounts.getOrDefault("F", 0))
                + Math.abs(traitCounts.getOrDefault("J", 0) - traitCounts.getOrDefault("P", 0));
        int score = Math.min(99, 75 + dominance * 2);

        KetQuaTracNghiem saved = resultRepository.save(KetQuaTracNghiem.builder()
                .loaiTinhCach(mbti)
                .diemSo(score)
                .ngayThucHien(LocalDateTime.now())
                .idTaiKhoan(userId)
                .build());

        return toResponse(saved);
    }

    private List<QuizOptionDto> parseOptions(String json) {
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception ex) {
            return List.of();
        }
    }

    private QuizResultResponse toResponse(KetQuaTracNghiem entity) {
        String[] meta = MBTI_DESCRIPTIONS.getOrDefault(
                entity.getLoaiTinhCach(),
                new String[]{"Tần Số Độc Bản (" + entity.getLoaiTinhCach() + ")", "Bạn sở hữu cá tính hài hòa, chân thành và dễ tạo thiện cảm trong những cuộc trò chuyện sâu sắc."}
        );
        return QuizResultResponse.builder()
                .id(entity.getId())
                .loaiTinhCach(entity.getLoaiTinhCach())
                .diemSo(entity.getDiemSo())
                .title(meta[0])
                .description(meta[1])
                .strengths(List.of("Giao tiếp chân thành", "Lắng nghe tinh tế", "Sẵn sàng kết nối nghiêm túc"))
                .ngayThucHien(entity.getNgayThucHien())
                .build();
    }
}
