package com.amoura.core.service;

import com.amoura.core.exception.ApiException;
import org.springframework.stereotype.Service;

import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

/**
 * Auto Filter / Content Moderation for UC04 (Profile), UC13 (Comments), UC30 (Posts).
 */
@Service
public class ContentModerationService {

    private static final List<String> BANNED_TERMS = List.of(
            "lua dao", "lừa đảo", "chuyen khoan ngay", "chuyển khoản ngay",
            "link khieu dam", "sex tour", "ban dam", "bán dâm",
            "ca do bong da", "cá độ", "danh bac", "đánh bạc",
            "ma tuy", "ma túy", "phan dong", "chửi thề", "dm ", "vcl"
    );

    private static final Pattern SCAM_URL_PATTERN = Pattern.compile(
            "(?i)(bit\\.ly|tinyurl\\.com|t\\.me/\\+?[a-z0-9_]+|zalo\\.me/g/)",
            Pattern.CASE_INSENSITIVE
    );

    public void assertCleanContent(String text, String contextLabel) {
        if (text == null || text.isBlank()) {
            return;
        }
        String lower = text.toLowerCase(Locale.ROOT);
        String normalized = Normalizer.normalize(lower, Normalizer.Form.NFD)
                .replaceAll("\\p{InCombiningDiacriticalMarks}+", "");

        if (SCAM_URL_PATTERN.matcher(lower).find()) {
            throw ApiException.unprocessable(
                    "CONTENT_VIOLATION",
                    contextLabel + " chứa liên kết rút gọn hoặc mời gọi ngoài hệ thống không được phép."
            );
        }

        for (String term : BANNED_TERMS) {
            String termNorm = Normalizer.normalize(term, Normalizer.Form.NFD)
                    .replaceAll("\\p{InCombiningDiacriticalMarks}+", "");
            if (lower.contains(term) || normalized.contains(termNorm)) {
                throw ApiException.unprocessable(
                        "CONTENT_VIOLATION",
                        contextLabel + " chứa từ ngữ vi phạm tiêu chuẩn cộng đồng Amoura."
                );
            }
        }
    }
}
