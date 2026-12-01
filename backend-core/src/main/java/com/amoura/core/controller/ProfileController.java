package com.amoura.core.controller;

import com.amoura.core.dto.ProfileDtos.*;
import com.amoura.core.entity.CaiDatTaiKhoan;
import com.amoura.core.entity.HoSoKyc;
import com.amoura.core.security.AmouraUserPrincipal;
import com.amoura.core.service.ProfileService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class ProfileController {

    private final ProfileService profileService;

    public ProfileController(ProfileService profileService) {
        this.profileService = profileService;
    }

    @GetMapping("/profile/me")
    public ResponseEntity<ProfileResponse> getMyProfile(@AuthenticationPrincipal AmouraUserPrincipal principal) {
        return ResponseEntity.ok(profileService.getMyProfile(principal.getUserId()));
    }

    @GetMapping("/profile/{userId}")
    public ResponseEntity<ProfileResponse> getPublicProfile(@PathVariable Long userId) {
        return ResponseEntity.ok(profileService.getPublicProfile(userId));
    }

    @PutMapping("/profile/me")
    public ResponseEntity<ProfileResponse> updateMyProfile(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @Valid @RequestBody UpdateProfileRequest request
    ) {
        return ResponseEntity.ok(profileService.updateMyProfile(principal.getUserId(), request));
    }

    @GetMapping("/settings")
    public ResponseEntity<CaiDatTaiKhoan> getSettings(@AuthenticationPrincipal AmouraUserPrincipal principal) {
        return ResponseEntity.ok(profileService.getSettings(principal.getUserId()));
    }

    @PutMapping("/settings")
    public ResponseEntity<CaiDatTaiKhoan> updateSettings(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @Valid @RequestBody UpdateSettingsRequest request
    ) {
        return ResponseEntity.ok(profileService.updateSettings(principal.getUserId(), request));
    }

    @PutMapping("/settings/change-password")
    public ResponseEntity<Map<String, Object>> changePassword(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @Valid @RequestBody ChangePasswordRequest request
    ) {
        return ResponseEntity.ok(profileService.changePassword(principal.getUserId(), request));
    }

    @PostMapping("/settings/deactivate")
    public ResponseEntity<Map<String, Object>> deactivate(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @Valid @RequestBody DeactivateRequest request
    ) {
        return ResponseEntity.ok(profileService.deactivateAccount(principal, request));
    }

    @PostMapping("/kyc/submit")
    public ResponseEntity<HoSoKyc> submitKyc(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @Valid @RequestBody KycSubmitRequest request
    ) {
        return ResponseEntity.ok(profileService.submitKyc(principal.getUserId(), request));
    }

    @GetMapping("/kyc/status")
    public ResponseEntity<Map<String, Object>> getKycStatus(@AuthenticationPrincipal AmouraUserPrincipal principal) {
        return ResponseEntity.ok(profileService.getKycStatus(principal.getUserId()));
    }
}
