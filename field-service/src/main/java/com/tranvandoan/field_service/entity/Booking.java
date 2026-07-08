package com.tranvandoan.field_service.entity;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import com.tranvandoan.field_service.enums.BookingStatus;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
@Table(name = "dat_san")
@Data
public class Booking {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id")
    private Long userId; // ID của khách hàng

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "san_the_thao_id")
    private SportField sportField;

    @Column(name = "ngay_dat")
    private LocalDate bookingDate;

    @Column(name = "gio_bat_dau")
    private LocalTime startTime;

    @Column(name = "gio_ket_thuc")
    private LocalTime endTime;

    @Column(name = "tong_tien")
    private Double totalPrice;

    @Column(name = "tien_coc")
    private Double deposit;

    @Column(name = "so_tien_con_lai")
    private Double remainingAmount;

    @Enumerated(EnumType.STRING)
    @Column(name = "trang_thai_thanh_toan")
    private com.tranvandoan.field_service.enums.PaymentStatus paymentStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "trang_thai")
    private BookingStatus status;

    @Column(name = "dich_vu_cho", columnDefinition = "TEXT")
    private String pendingOrders; // JSON lưu dịch vụ order giữa trận: {"water":3,"revive":2}

    @org.hibernate.annotations.CreationTimestamp
    @Column(name = "thoi_gian_tao", updatable = false)
    private java.time.LocalDateTime createdAt;
}

