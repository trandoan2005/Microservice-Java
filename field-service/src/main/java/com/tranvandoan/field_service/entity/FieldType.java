package com.tranvandoan.field_service.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "loai_san")
@Data
public class FieldType {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "ten_loai", nullable = false)
    private String name; // Ví dụ: Sân cỏ 5 người, Sân tennis

    @Column(name = "mo_ta")
    private String description;

    @Column(name = "gia_co_ban")
    private Double basePrice; // Giá cơ bản
}