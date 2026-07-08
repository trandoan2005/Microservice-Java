package com.tranvandoan.field_service.config;

import com.tranvandoan.field_service.entity.*;
import com.tranvandoan.field_service.enums.BookingStatus;
import com.tranvandoan.field_service.enums.FieldStatus;
import com.tranvandoan.field_service.enums.Role;
import com.tranvandoan.field_service.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Arrays;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired private FacilityRepository facilityRepository;
    @Autowired private FieldTypeRepository fieldTypeRepository;
    @Autowired private SportFieldRepository sportFieldRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private AmenityRepository amenityRepository;
    @Autowired private StaffRepository staffRepository;
    @Autowired private BookingRepository bookingRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    @Override
    @SuppressWarnings("null")
    public void run(String... args) throws Exception {
        if (facilityRepository.count() == 0) {
            System.out.println(">>> KHỞI TẠO HỆ THỐNG QUẢN TRỊ METABALL PRO (MEGA EDITION)...");

            // 1. Users & Customers
            User admin = createMasterUser("admin", "admin123", "Admin Master", Role.ADMIN);
            User customer = createMasterUser("user", "user123", "Nguyễn Văn Khách", Role.CUSTOMER);
            User customer2 = createMasterUser("vip01", "123456", "Lê Gia Bảo", Role.CUSTOMER);

            admin = userRepository.save(admin);
            customer = userRepository.save(customer);
            customer2 = userRepository.save(customer2);

            // 2. Amenities
            Amenity sauna = createAmenity("Sauna & Cold Plunge");
            Amenity bar = createAmenity("VIP Sport Lounge");
            Amenity valet = createAmenity("Premium Parking");
            Amenity towel = createAmenity("Free Towel Service");
            Amenity light = createAmenity("Hệ thống đèn cao áp 4K");
            amenityRepository.saveAll(Arrays.asList(sauna, bar, valet, towel, light));

            // 3. Sport Types (FieldTypes)
            FieldType fb = createFieldType("Bóng Đá (Cỏ 5G)", "Mặt cỏ nhập khẩu, tiêu chuẩn FIFA.", 450000.0);
            FieldType pb = createFieldType("Pickleball Pro", "Mặt sân chống trượt, giảm chấn.", 250000.0);
            FieldType bia = createFieldType("Billiards (VIP)", "Bàn Signature vải băng siêu mượt.", 90000.0);
            FieldType pool = createFieldType("Swimming (Hồ Bơi)", "Hệ thống lọc ozone không clo.", 120000.0);
            FieldType bad = createFieldType("Cầu Lông (Olympic)", "Thảm silicon dày 8mm.", 110000.0);
            FieldType bb = createFieldType("Bóng Rổ (Indoor)", "Sàn gỗ đỏ chịu lực.", 350000.0);
            FieldType ten = createFieldType("Tennis (Hard Court)", "Sân cứng chuẩn ATP.", 400000.0);
            FieldType ping = createFieldType("Bóng Bàn", "Bàn thi đấu Double Fish.", 50000.0);
            fb = fieldTypeRepository.save(fb);
            pb = fieldTypeRepository.save(pb);
            bia = fieldTypeRepository.save(bia);
            pool = fieldTypeRepository.save(pool);
            bad = fieldTypeRepository.save(bad);
            bb = fieldTypeRepository.save(bb);
            ten = fieldTypeRepository.save(ten);
            ping = fieldTypeRepository.save(ping);

            // 4. Strategic Facilities
            Facility complex1 = createFacility("AeroCourt Quận 9", "99 Lê Văn Việt, Q9", "Quận 9", "ELITE", "0999 111 222", LocalTime.of(5, 0), LocalTime.of(23, 59), 10.8443, 106.7766);
            Facility complex2 = createFacility("The Cue Center Q1", "12 Hàm Nghi, Q1", "Quận 1", "SUPREME", "0999 333 444", LocalTime.of(8, 0), LocalTime.of(23, 0), 10.7712, 106.7042);
            Facility complex3 = createFacility("SkyView Thủ Đức", "20 Võ Văn Ngân", "Thủ Đức", "PREMIUM", "0999 555 666", LocalTime.of(6, 0), LocalTime.of(21, 0), 10.8515, 106.7584);
            Facility complex4 = createFacility("Bình Thạnh Sports Club", "45 Xô Viết Nghệ Tĩnh", "Bình Thạnh", "STANDARD", "0999 777 888", LocalTime.of(5, 0), LocalTime.of(22, 0), 10.8038, 106.7082);
            
            complex1 = facilityRepository.save(complex1);
            complex2 = facilityRepository.save(complex2);
            complex3 = facilityRepository.save(complex3);
            complex4 = facilityRepository.save(complex4);

            // 5. Staff Superiors
            Staff donald = createStaff("Donald Trần", "09001", "CEO", complex1);
            Staff phan = createStaff("Phan Billiard", "09002", "Supervisor", complex2);
            Staff lan = createStaff("Lê Lan", "09003", "Manager", complex3);
            staffRepository.saveAll(Arrays.asList(donald, phan, lan));

            // 6. Extensive Fields
            List<SportField> fields = Arrays.asList(
                // Q9 Complex
                createSportField("Football A1", complex1, fb, donald, FieldStatus.AVAILABLE),
                createSportField("Football A2", complex1, fb, donald, FieldStatus.AVAILABLE),
                createSportField("Pickleball P1", complex1, pb, donald, FieldStatus.MAINTENANCE),
                createSportField("Pickleball P2", complex1, pb, donald, FieldStatus.AVAILABLE),
                createSportField("Badminton B1", complex1, bad, donald, FieldStatus.AVAILABLE),
                // Q1 Complex
                createSportField("Table Signature 01", complex2, bia, phan, FieldStatus.AVAILABLE),
                createSportField("Table Signature 02", complex2, bia, phan, FieldStatus.MAINTENANCE),
                createSportField("Table Signature 03", complex2, bia, phan, FieldStatus.AVAILABLE),
                createSportField("Table Signature 04", complex2, bia, phan, FieldStatus.AVAILABLE),
                createSportField("Bóng Bàn King 01", complex2, ping, phan, FieldStatus.AVAILABLE),
                // Thủ Đức
                createSportField("Olympic Pool", complex3, pool, lan, FieldStatus.AVAILABLE),
                createSportField("Pool for Kids", complex3, pool, lan, FieldStatus.AVAILABLE),
                createSportField("Basketball Indoor", complex3, bb, lan, FieldStatus.AVAILABLE),
                // Bình Thạnh
                createSportField("Tennis Court T1", complex4, ten, lan, FieldStatus.AVAILABLE),
                createSportField("Tennis Court T2", complex4, ten, lan, FieldStatus.AVAILABLE)
            );
            sportFieldRepository.saveAll(fields);

            // 7. Sample Bookings for Dashboard Analytics
            createBooking(customer.getId(), fields.get(0), LocalDate.now(), LocalTime.of(18, 0), LocalTime.of(19, 0), 450000.0, BookingStatus.PENDING);
            createBooking(customer.getId(), fields.get(5), LocalDate.now(), LocalTime.of(20, 0), LocalTime.of(21, 0), 90000.0, BookingStatus.CONFIRMED);
            createBooking(customer2.getId(), fields.get(10), LocalDate.now().plusDays(1), LocalTime.of(9, 0), LocalTime.of(11, 0), 300000.0, BookingStatus.CONFIRMED);
            createBooking(customer2.getId(), fields.get(1), LocalDate.now().minusDays(1), LocalTime.of(17, 0), LocalTime.of(18, 0), 450000.0, BookingStatus.COMPLETED);

            System.out.println(">>> HỆ THỐNG 'METABALL PRO MEGA' ĐÃ SẴN SÀNG VỚI 4 CHI NHÁNH & 8 MÔN THỂ THAO!");
        }
    }

    private User createMasterUser(String u, String p, String f, Role r) {
        User user = new User(); user.setUsername(u); user.setPassword(passwordEncoder.encode(p));
        user.setFullName(f); user.setRole(r); return user;
    }

    private Amenity createAmenity(String name) {
        Amenity a = new Amenity(); a.setName(name); return a;
    }

    private Facility createFacility(String name, String addr, String area, String tier, String phone, LocalTime open, LocalTime close, Double lat, Double lng) {
        Facility f = new Facility(); f.setName(name); f.setAddress(addr); f.setArea(area); f.setTier(tier);
        f.setPhoneContact(phone); f.setOpenTime(open); f.setCloseTime(close); f.setStatus("ACTIVE"); 
        f.setLatitude(lat); f.setLongitude(lng);
        return f;
    }

    private FieldType createFieldType(String name, String desc, Double basePrice) {
        FieldType ft = new FieldType(); ft.setName(name); ft.setDescription(desc); ft.setBasePrice(basePrice); return ft;
    }

    private Staff createStaff(String name, String phone, String pos, Facility f) {
        Staff s = new Staff(); s.setFullName(name); s.setPhone(phone); s.setPosition(pos); s.setStatus("WORKING"); s.setFacility(f); return s;
    }

    private SportField createSportField(String name, Facility f, FieldType t, Staff m, FieldStatus s) {
        SportField sf = new SportField(); sf.setName(name); sf.setFacility(f); sf.setFieldType(t); sf.setManager(m); sf.setStatus(s); return sf;
    }

    private void createBooking(Long uid, SportField s, LocalDate d, LocalTime start, LocalTime end, Double price, BookingStatus status) {
        Booking b = new Booking(); b.setUserId(uid); b.setSportField(s); b.setBookingDate(d);
        b.setStartTime(start); b.setEndTime(end); b.setTotalPrice(price);
        b.setDeposit(price * 0.3); // Tiền cọc 30%
        b.setStatus(status);
        bookingRepository.save(b);
    }
}
