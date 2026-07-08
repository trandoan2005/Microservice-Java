package com.tranvandoan.field_service.entity;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import jakarta.persistence.*;
import lombok.Data;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.time.LocalTime;
import java.util.List;

@Entity
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
@Table(name = "co_so")
@Data
public class Facility {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "ten_co_so", nullable = false)
    private String name;

    @Column(name = "dia_chi", nullable = false)
    private String address;

    @Column(name = "khu_vuc")
    private String area; // Quận 9, Thủ Đức, v.v.

    @Column(name = "phan_hang")
    private String tier; // STANDARD, PREMIUM, ELITE

    @Column(name = "sdt_lien_he")
    private String phoneContact;

    @Column(name = "gio_mo_cua")
    private LocalTime openTime;

    @Column(name = "gio_dong_cua")
    private LocalTime closeTime;

    @Column(name = "trang_thai")
    private String status; // ACTIVE, INACTIVE

    @Column(name = "vi_do")
    private Double latitude;

    @Column(name = "kinh_do")
    private Double longitude;

    @JsonIgnore
    @OneToMany(mappedBy = "facility", cascade = CascadeType.ALL)
    private List<SportField> sportFields;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
        name = "co_so_tien_ich",
        joinColumns = @JoinColumn(name = "co_so_id"),
        inverseJoinColumns = @JoinColumn(name = "tien_ich_id")
    )
    private List<Amenity> amenities;

    @JsonIgnore
    @OneToMany(mappedBy = "facility", cascade = CascadeType.ALL)
    private List<Staff> staffs;
}


