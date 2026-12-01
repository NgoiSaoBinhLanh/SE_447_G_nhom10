package com.amoura.core.controller;

import com.amoura.core.dto.MatchDtos.*;
import com.amoura.core.entity.BaoCaoViPham;
import com.amoura.core.security.AmouraUserPrincipal;
import com.amoura.core.service.MatchService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class MatchController {

    private final MatchService matchService;

    public MatchController(MatchService matchService) {
        this.matchService = matchService;
    }

    @GetMapping("/discovery")
    public ResponseEntity<Map<String, Object>> discover(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @RequestParam(required = false) String gender,
            @RequestParam(required = false) Integer minAge,
            @RequestParam(required = false) Integer maxAge,
            @RequestParam(required = false) Double maxDistanceKm,
            @RequestParam(required = false) String keyword
    ) {
        return ResponseEntity.ok(matchService.discoverProfiles(
                principal.getUserId(), gender, minAge, maxAge, maxDistanceKm, keyword
        ));
    }

    @PostMapping("/discovery/swipe")
    public ResponseEntity<SwipeResponse> swipe(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @Valid @RequestBody SwipeRequest request
    ) {
        return ResponseEntity.ok(matchService.swipe(principal.getUserId(), request));
    }

    @GetMapping("/matches")
    public ResponseEntity<List<MatchSummaryDto>> getMatches(@AuthenticationPrincipal AmouraUserPrincipal principal) {
        return ResponseEntity.ok(matchService.getMyMatches(principal.getUserId()));
    }

    @DeleteMapping("/matches/{matchId}")
    public ResponseEntity<Map<String, Object>> unmatch(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @PathVariable Long matchId
    ) {
        return ResponseEntity.ok(matchService.unmatch(principal.getUserId(), matchId));
    }

    @PostMapping("/reports")
    public ResponseEntity<BaoCaoViPham> submitReport(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @Valid @RequestBody ReportRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(matchService.submitReport(principal.getUserId(), request));
    }
}
