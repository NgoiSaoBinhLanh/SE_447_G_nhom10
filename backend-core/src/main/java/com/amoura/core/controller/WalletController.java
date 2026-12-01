package com.amoura.core.controller;

import com.amoura.core.dto.WalletDtos.*;
import com.amoura.core.entity.GoiNapXu;
import com.amoura.core.security.AmouraUserPrincipal;
import com.amoura.core.service.WalletService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class WalletController {

    private final WalletService walletService;

    public WalletController(WalletService walletService) {
        this.walletService = walletService;
    }

    @GetMapping("/wallet/packages")
    public ResponseEntity<List<GoiNapXu>> getPackages() {
        return ResponseEntity.ok(walletService.getPackages());
    }

    @GetMapping("/wallet/me")
    public ResponseEntity<WalletSummaryDto> getMyWallet(@AuthenticationPrincipal AmouraUserPrincipal principal) {
        return ResponseEntity.ok(walletService.getMyWallet(principal.getUserId()));
    }

    @PostMapping("/wallet/topup")
    public ResponseEntity<Map<String, Object>> topUp(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @Valid @RequestBody TopUpRequest request
    ) {
        return ResponseEntity.ok(walletService.initiateTopUp(principal.getUserId(), request));
    }

    @PostMapping("/wallet/webhook")
    public ResponseEntity<Map<String, Object>> webhook(@Valid @RequestBody WebhookRequest request) {
        return ResponseEntity.ok(walletService.processWebhook(request));
    }

    @GetMapping("/store/vouchers")
    public ResponseEntity<List<VoucherDto>> getVouchers(@AuthenticationPrincipal AmouraUserPrincipal principal) {
        return ResponseEntity.ok(walletService.getVouchers(principal.getUserId()));
    }

    @PostMapping("/store/vouchers/{voucherId}/redeem")
    public ResponseEntity<Map<String, Object>> redeemVoucher(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @PathVariable Long voucherId
    ) {
        return ResponseEntity.ok(walletService.redeemVoucher(principal.getUserId(), voucherId));
    }

    @GetMapping("/store/items")
    public ResponseEntity<List<StoreItemDto>> getStoreItems(@AuthenticationPrincipal AmouraUserPrincipal principal) {
        return ResponseEntity.ok(walletService.getVirtualItems(principal.getUserId()));
    }

    @PostMapping("/store/items/{itemId}/buy")
    public ResponseEntity<Map<String, Object>> buyItem(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @PathVariable Long itemId
    ) {
        return ResponseEntity.ok(walletService.buyVirtualItem(principal.getUserId(), itemId));
    }

    @PostMapping("/store/inventory/{soHuuId}/activate")
    public ResponseEntity<Map<String, Object>> activateInventory(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @PathVariable Long soHuuId
    ) {
        return ResponseEntity.ok(walletService.activateInventoryItem(principal.getUserId(), soHuuId));
    }
}
