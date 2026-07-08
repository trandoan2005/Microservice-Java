package com.tranvandoan.reviewservice.repository;

import com.tranvandoan.reviewservice.entity.Review;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    
    // Find reviews by sport field
    List<Review> findBySportFieldId(Long sportFieldId);
    
    Page<Review> findBySportFieldId(Long sportFieldId, Pageable pageable);
    
    // Find reviews by user
    List<Review> findByUserId(Long userId);
    
    Page<Review> findByUserId(Long userId, Pageable pageable);
    
    // Find review by user and sport field (check if user already reviewed)
    Optional<Review> findByUserIdAndSportFieldId(Long userId, Long sportFieldId);
    
    // Get average rating for a sport field
    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.sportFieldId = ?1")
    Double getAverageRating(Long sportFieldId);
    
    // Count reviews for a sport field
    @Query("SELECT COUNT(r) FROM Review r WHERE r.sportFieldId = ?1")
    Long countReviews(Long sportFieldId);
    
    // Get recent reviews
    List<Review> findTop10ByOrderByCreatedAtDesc();
}
