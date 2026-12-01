package com.amoura.core.controller;

import com.amoura.core.dto.PostDtos.*;
import com.amoura.core.security.AmouraUserPrincipal;
import com.amoura.core.service.PostService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/posts")
public class PostController {

    private final PostService postService;

    public PostController(PostService postService) {
        this.postService = postService;
    }

    @GetMapping("/feed")
    public ResponseEntity<List<PostResponseDto>> getFeed(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @RequestParam(defaultValue = "all") String tab
    ) {
        return ResponseEntity.ok(postService.getFeed(principal.getUserId(), tab));
    }

    @PostMapping
    public ResponseEntity<PostResponseDto> createPost(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @Valid @RequestBody CreatePostRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(postService.createPost(principal.getUserId(), request));
    }

    @PostMapping("/{postId}/like")
    public ResponseEntity<Map<String, Object>> toggleLike(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @PathVariable Long postId
    ) {
        return ResponseEntity.ok(postService.toggleLike(principal.getUserId(), postId));
    }

    @PostMapping("/{postId}/comments")
    public ResponseEntity<Map<String, Object>> addComment(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @PathVariable Long postId,
            @Valid @RequestBody CreateCommentRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(postService.addComment(principal.getUserId(), postId, request));
    }

    @DeleteMapping("/{postId}")
    public ResponseEntity<Map<String, Object>> deletePost(
            @AuthenticationPrincipal AmouraUserPrincipal principal,
            @PathVariable Long postId
    ) {
        return ResponseEntity.ok(postService.deletePost(principal.getUserId(), principal.getRole(), postId));
    }
}
