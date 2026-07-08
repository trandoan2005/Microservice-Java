package com.tranvandoan.field_service.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "chi_tiet_dat_san")
@Data
public class BookingDetail {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "detail_id")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id", nullable = false)
    private Booking booking;

    @Column(name = "service_name", nullable = false)
    private String serviceName; // Gồm: Nước uống, thuê áo, trọng tài, v.v.

    private Integer quantity;

    @Column(name = "price")
    private Double price;
}
