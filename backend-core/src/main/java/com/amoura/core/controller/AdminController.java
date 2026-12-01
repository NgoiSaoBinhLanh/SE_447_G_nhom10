package com.amoura.core.controller;

import com.amoura.core.dto.AdminDtos.*;
import com.amoura.core.entity.BaoCaoViPham;
import com.amoura.core.entity.GoiNapXu;
import com.amoura.core.entity.VatPham;
import com.amoura.core.security.AmouraUserPrincipal;
import com.amoura.core.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/users")
    public ResponseEntity<Map<String, Object>> listUsers(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(adminService.listUsers(status, keyword, page, size));
    }

    @PostMapping("/users/{userId}/ban")
    public ResponseEntity<Map<String, Object>> banUser(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @PathVariable Long userId,
            @Valid @RequestBody BanUserRequest request
    ) {
        return ResponseEntity.ok(adminService.banUser(principal.getUserId(), userId, request));
    }

    @PostMapping("/users/{userId}/unban")
    public ResponseEntity<Map<String, Object>> unbanUser(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @PathVariable Long userId
    ) {
        return ResponseEntity.ok(adminService.unbanUser(principal.getUserId(), userId));
    }

    @GetMapping("/kyc")
    public ResponseEntity<List<Map<String, Object>>> listKyc(@RequestParam(required = false) String status) {
        return ResponseEntity.ok(adminService.listKycSubmissions(status));
    }

    @PostMapping("/kyc/{kycId}/review")
    public ResponseEntity<Map<String, Object>> reviewKyc(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @PathVariable Long kycId,
            @Valid @RequestBody KycReviewRequest request
    ) {
        return ResponseEntity.ok(adminService.reviewKyc(principal.getUserId(), kycId, request));
    }

    @GetMapping("/posts")
    public ResponseEntity<List<Map<String, Object>>> listPosts() {
        return ResponseEntity.ok(adminService.listPostsForModeration());
    }

    @DeleteMapping("/posts/{postId}")
    public ResponseEntity<Map<String, Object>> deletePost(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @PathVariable Long postId,
            @RequestParam(required = false, defaultValue = "Vi phạm tiêu chuẩn cộng đồng") String reason
    ) {
        return ResponseEntity.ok(adminService.softDeletePost(principal.getUserId(), postId, reason));
    }

    @GetMapping("/reports")
    public ResponseEntity<List<BaoCaoViPham>> listReports(@RequestParam(required = false) String status) {
        return ResponseEntity.ok(adminService.listReports(status));
    }

    @PostMapping("/reports/{reportId}/resolve")
    public ResponseEntity<Map<String, Object>> resolveReport(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @PathVariable Long reportId,
            @Valid @RequestBody ResolveReportRequest request
    ) {
        return ResponseEntity.ok(adminService.resolveReport(principal.getUserId(), reportId, request));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        return ResponseEntity.ok(adminService.getStats());
    }

    @GetMapping("/catalog")
    public ResponseEntity<Map<String, Object>> getCatalog() {
        return ResponseEntity.ok(adminService.getCatalog());
    }

    @PostMapping("/catalog/packages")
    public ResponseEntity<GoiNapXu> createPackage(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @Valid @RequestBody CreatePackageRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(adminService.createPackage(principal.getUserId(), request));
    }

    @PostMapping("/catalog/vouchers")
    public ResponseEntity<Map<String, Object>> createVoucher(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @Valid @RequestBody CreateVoucherRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(adminService.createVoucher(principal.getUserId(), request));
    }

    @PatchMapping("/catalog/items/{itemId}/status")
    public ResponseEntity<VatPham> updateItemStatus(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @PathVariable Long itemId,
            @Valid @RequestBody UpdateItemStatusRequest request
    ) {
        return ResponseEntity.ok(adminService.updateItemStatus(principal.getUserId(), itemId, request));
    }
}
