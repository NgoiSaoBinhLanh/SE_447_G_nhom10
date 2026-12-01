package com.amoura.core.controller;

import com.amoura.core.dto.QuizDtos.*;
import com.amoura.core.security.AmouraUserPrincipal;
import com.amoura.core.service.QuizService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/quiz")
public class QuizController {

    private final QuizService quizService;

    public QuizController(QuizService quizService) {
        this.quizService = quizService;
    }

    @GetMapping("/questions")
    public ResponseEntity<Map<String, Object>> getQuestions(@AuthenticationPrincipal AmouraUserPrincipal principal) {
        return ResponseEntity.ok(quizService.getQuestionsAndLatest(principal.getUserId()));
    }

    @PostMapping("/submit")
    public ResponseEntity<QuizResultResponse> submitQuiz(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @Valid @RequestBody SubmitQuizRequest request
    ) {
        return ResponseEntity.ok(quizService.submitQuiz(principal.getUserId(), request));
    }
}
