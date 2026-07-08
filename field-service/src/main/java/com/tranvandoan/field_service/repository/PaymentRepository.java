package com.tranvandoan.field_service.repository;

import com.tranvandoan.field_service.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {
    List<Payment> findByBookingId(Long bookingId);

    @org.springframework.data.jpa.repository.Query("SELECT COALESCE(SUM(p.amount), 0) FROM Payment p WHERE p.transactionDate >= :startTime AND p.paymentMethod = :method")
    Double sumAmountSinceAndMethod(java.time.LocalDateTime startTime, com.tranvandoan.field_service.enums.PaymentMethod method);

}
