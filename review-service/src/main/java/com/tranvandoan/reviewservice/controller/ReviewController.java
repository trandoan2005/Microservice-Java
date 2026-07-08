package com.tranvandoan.reviewservice.controller;

import com.tranvandoan.reviewservice.client.CoreServiceClient;
import com.tranvandoan.reviewservice.dto.ReviewRequest;
import com.tranvandoan.reviewservice.dto.ReviewResponse;
import com.tranvandoan.reviewservice.dto.UserDto;
import com.tranvandoan.reviewservice.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;
    private final CoreServiceClient coreServiceClient;

    @PostMapping
    public ResponseEntity<ReviewResponse> createReview(
            @RequestHeader(value = "Authorization", required = false) String token,
            @RequestBody ReviewRequest request) {
        
        Long userId = getCurrentUserId(token);
        ReviewResponse response = reviewService.createReview(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ReviewResponse> getReview(@PathVariable Long id) {
        ReviewResponse response = reviewService.getReview(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/field/{fieldId}")
    public ResponseEntity<Page<ReviewResponse>> getReviewsByField(
            @PathVariable Long fieldId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy) {
        Pageable pageable = PageRequest.of(page, size, Sort.Direction.DESC, sortBy);
        Page<ReviewResponse> response = reviewService.getReviewsByFieldPaginated(fieldId, pageable);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<Page<ReviewResponse>> getReviewsByUser(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.Direction.DESC, "createdAt");
        Page<ReviewResponse> response = reviewService.getReviewsByUserPaginated(userId, pageable);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<Page<ReviewResponse>> getAllReviews(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy) {
        Pageable pageable = PageRequest.of(page, size, Sort.Direction.DESC, sortBy);
        Page<ReviewResponse> response = reviewService.getAllReviewsPaginated(pageable);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/field/{fieldId}/stats")
    public ResponseEntity<Map<String, Object>> getFieldStats(@PathVariable Long fieldId) {
        Map<String, Object> stats = new HashMap<>();
        stats.put("averageRating", reviewService.getAverageRating(fieldId));
        stats.put("reviewCount", reviewService.getReviewCount(fieldId));
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/recent")
    public ResponseEntity<List<ReviewResponse>> getRecentReviews() {
        List<ReviewResponse> response = reviewService.getRecentReviews();
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ReviewResponse> updateReview(
            @PathVariable Long id,
            @RequestBody ReviewRequest request) {
        ReviewResponse response = reviewService.updateReview(id, request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteReview(@PathVariable Long id) {
        reviewService.deleteReview(id);
        return ResponseEntity.noContent().build();
    }

    private Long getCurrentUserId(String token) {
        if (token == null || !token.startsWith("Bearer ")) {
            throw new RuntimeException("Missing or invalid Authorization header");
        }
        UserDto user = coreServiceClient.getCurrentUser(token);
        if (user == null || user.getId() == null) {
            throw new RuntimeException("Unauthorized");
        }
        return user.getId();
    }
}
