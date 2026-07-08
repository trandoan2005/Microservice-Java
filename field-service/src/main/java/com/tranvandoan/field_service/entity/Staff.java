package com.tranvandoan.field_service.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "nhan_vien")
@Data
public class Staff {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "ho_ten", nullable = false)
    private String fullName;

    @Column(name = "so_dien_thoai")
    private String phone;

    @Column(name = "chuc_vu")
    private String position; // Manager, Receptionist, Security, etc.

    @Column(name = "trang_thai")
    private String status; // ON_DUTY, OFF_DUTY

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "co_so_id")
    private Facility facility;
}
