package com.amoura.core.controller;

import com.amoura.core.dto.ChatDtos.*;
import com.amoura.core.entity.ChuDePhaBang;
import com.amoura.core.entity.CuocGoiVideo;
import com.amoura.core.entity.DiaDiemHenHo;
import com.amoura.core.exception.ApiException;
import com.amoura.core.security.AmouraUserPrincipal;
import com.amoura.core.service.ChatService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class ChatController {

    private final ChatService chatService;
    private final String internalSecret;

    public ChatController(
            ChatService chatService,
            @Value("${app.internal.secret:amoura_internal_secret_dev}") String internalSecret
    ) {
        this.chatService = chatService;
        this.internalSecret = internalSecret;
    }

    @GetMapping("/chat/{matchId}/messages")
    public ResponseEntity<List<MessageDto>> getMessages(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @PathVariable Long matchId
    ) {
        return ResponseEntity.ok(chatService.getMessages(principal.getUserId(), matchId));
    }

    @PostMapping("/chat/{matchId}/messages")
    public ResponseEntity<MessageDto> sendMessage(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @PathVariable Long matchId,
            @Valid @RequestBody SendMessageRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(chatService.sendMessage(principal.getUserId(), matchId, request));
    }

    @PatchMapping("/chat/messages/{messageId}/status")
    public ResponseEntity<MessageDto> updateStatus(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @PathVariable Long messageId,
            @Valid @RequestBody UpdateMessageStatusRequest request
    ) {
        return ResponseEntity.ok(chatService.updateMessageStatus(principal.getUserId(), messageId, request));
    }

    @GetMapping("/chat/icebreakers")
    public ResponseEntity<List<ChuDePhaBang>> getIcebreakers() {
        return ResponseEntity.ok(chatService.getIcebreakers());
    }

    @GetMapping("/chat/date-places")
    public ResponseEntity<List<DiaDiemHenHo>> getDatePlaces() {
        return ResponseEntity.ok(chatService.getDatePlaces());
    }

    @GetMapping("/chat/gifts")
    public ResponseEntity<List<GiftCatalogDto>> getGifts() {
        return ResponseEntity.ok(chatService.getGiftCatalog());
    }

    @PostMapping("/chat/{matchId}/gifts")
    public ResponseEntity<Map<String, Object>> sendGift(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @PathVariable Long matchId,
            @Valid @RequestBody SendGiftRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(chatService.sendGift(principal.getUserId(), matchId, request));
    }

    @PostMapping("/video/calls")
    public ResponseEntity<CuocGoiVideo> startCall(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @Valid @RequestBody StartCallRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(chatService.startCall(principal.getUserId(), request));
    }

    @PatchMapping("/video/calls/{callId}")
    public ResponseEntity<CuocGoiVideo> updateCall(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @PathVariable Long callId,
            @Valid @RequestBody UpdateCallRequest request
    ) {
        return ResponseEntity.ok(chatService.updateCall(principal.getUserId(), callId, request));
    }

    @PostMapping("/internal/streaks/reconcile")
    public ResponseEntity<Map<String, Object>> reconcileStreaks(
            @RequestHeader(value = "X-Internal-Secret", required = false) String secret
    ) {
        if (!internalSecret.equals(secret)) {
            throw ApiException.forbidden("INVALID_INTERNAL_SECRET", "Không được phép gọi internal endpoint");
        }
        return ResponseEntity.ok(chatService.reconcileStreaks());
    }
}
