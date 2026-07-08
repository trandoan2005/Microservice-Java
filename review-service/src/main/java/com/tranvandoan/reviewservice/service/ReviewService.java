package com.tranvandoan.reviewservice.service;

import com.tranvandoan.reviewservice.client.CoreServiceClient;
import com.tranvandoan.reviewservice.dto.ReviewRequest;
import com.tranvandoan.reviewservice.dto.ReviewResponse;
import com.tranvandoan.reviewservice.dto.SportFieldDto;
import com.tranvandoan.reviewservice.dto.UserDto;
import com.tranvandoan.reviewservice.entity.Review;
import com.tranvandoan.reviewservice.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final CoreServiceClient coreServiceClient;

    @Transactional
    public ReviewResponse createReview(Long userId, ReviewRequest request) {
        // Optional: Call coreServiceClient to verify user and sportField exist
        try {
            coreServiceClient.getUserById(userId);
            coreServiceClient.getFieldById(request.getSportFieldId());
        } catch (Exception e) {
            throw new RuntimeException("User or Sport field not found");
        }

        if (reviewRepository.findByUserIdAndSportFieldId(userId, request.getSportFieldId()).isPresent()) {
            throw new RuntimeException("You have already reviewed this sport field");
        }

        Review review = new Review();
        review.setUserId(userId);
        review.setSportFieldId(request.getSportFieldId());
        review.setRating(request.getRating());
        review.setTitle(request.getTitle());
        review.setComment(request.getComment());

        Review savedReview = reviewRepository.save(review);
        return convertToResponse(savedReview);
    }

    @Transactional
    public ReviewResponse updateReview(Long reviewId, ReviewRequest request) {
        Review review = reviewRepository.findById(reviewId)
            .orElseThrow(() -> new RuntimeException("Review not found"));

        review.setRating(request.getRating());
        review.setTitle(request.getTitle());
        review.setComment(request.getComment());

        Review updatedReview = reviewRepository.save(review);
        return convertToResponse(updatedReview);
    }

    public ReviewResponse getReview(Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
            .orElseThrow(() -> new RuntimeException("Review not found"));
        return convertToResponse(review);
    }

    public List<ReviewResponse> getReviewsByField(Long sportFieldId) {
        return reviewRepository.findBySportFieldId(sportFieldId).stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }

    public Page<ReviewResponse> getReviewsByFieldPaginated(Long sportFieldId, Pageable pageable) {
        return reviewRepository.findBySportFieldId(sportFieldId, pageable)
            .map(this::convertToResponse);
    }

    public List<ReviewResponse> getReviewsByUser(Long userId) {
        return reviewRepository.findByUserId(userId).stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }

    public Page<ReviewResponse> getReviewsByUserPaginated(Long userId, Pageable pageable) {
        return reviewRepository.findByUserId(userId, pageable)
            .map(this::convertToResponse);
    }

    public Page<ReviewResponse> getAllReviewsPaginated(Pageable pageable) {
        return reviewRepository.findAll(pageable)
            .map(this::convertToResponse);
    }

    public List<ReviewResponse> getRecentReviews() {
        return reviewRepository.findTop10ByOrderByCreatedAtDesc().stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }

    public Double getAverageRating(Long sportFieldId) {
        Double avg = reviewRepository.getAverageRating(sportFieldId);
        return avg != null ? avg : 0.0;
    }

    public Long getReviewCount(Long sportFieldId) {
        return reviewRepository.countReviews(sportFieldId);
    }

    @Transactional
    public void deleteReview(Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
            .orElseThrow(() -> new RuntimeException("Review not found"));
        reviewRepository.delete(review);
    }

    private ReviewResponse convertToResponse(Review review) {
        ReviewResponse response = new ReviewResponse();
        response.setId(review.getId());
        response.setRating(review.getRating());
        response.setTitle(review.getTitle());
        response.setComment(review.getComment());
        response.setCreatedAt(review.getCreatedAt());
        response.setUpdatedAt(review.getUpdatedAt());
        
        response.setUserId(review.getUserId());
        response.setSportFieldId(review.getSportFieldId());

        try {
            UserDto user = coreServiceClient.getUserById(review.getUserId());
            if (user != null) {
                response.setUserName(user.getFullName());
                response.setUserPhone(user.getPhone());
            }
        } catch (Exception e) {
            response.setUserName("Unknown");
        }

        try {
            SportFieldDto field = coreServiceClient.getFieldById(review.getSportFieldId());
            if (field != null) {
                response.setSportFieldName(field.getName());
            }
        } catch (Exception e) {
            response.setSportFieldName("Unknown");
        }

        return response;
    }
}
