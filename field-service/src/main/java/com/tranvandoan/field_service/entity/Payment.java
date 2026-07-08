package com.tranvandoan.field_service.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.tranvandoan.field_service.enums.PaymentMethod;
import com.tranvandoan.field_service.enums.TransactionType;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
@Table(name = "thanh_toan")
@Data
public class Payment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "dat_san_id")
    private Booking booking;

    @Column(name = "so_tien")
    private Double amount;

    @Enumerated(EnumType.STRING)
    @Column(name = "phuong_thuc")
    private PaymentMethod paymentMethod;

    @Enumerated(EnumType.STRING)
    @Column(name = "loai_giao_dich")
    private TransactionType transactionType;

    @Column(name = "ngay_giao_dich")
    private LocalDateTime transactionDate;
}
