package com.tranvandoan.field_service.service;

import com.tranvandoan.field_service.entity.Booking;
import com.tranvandoan.field_service.entity.User;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;
    private final ExecutorService executorService = Executors.newFixedThreadPool(2);

    public void sendBookingConfirmation(Booking booking, User user) {
        String subject = "🔑 METABALL PRO - Xác nhận yêu cầu đặt sân thành công #" + booking.getId();
        String htmlContent = buildHtmlContent(booking, user, "Đang chờ duyệt", 
            "Yêu cầu đặt sân của bạn đã được tiếp nhận thành công. Nhân viên sẽ tiến hành duyệt sân sớm nhất có thể.");
        sendEmailAsync(user.getEmail(), subject, htmlContent);
    }

    public void sendBookingStatusUpdate(Booking booking, User user) {
        String statusLabel = booking.getStatus().name();
        String description = "";
        
        switch (booking.getStatus()) {
            case CONFIRMED:
                statusLabel = "Đã tiếp nhận";
                description = "Lịch đặt sân của bạn đã được phê duyệt thành công! Hẹn gặp lại bạn tại cơ sở.";
                break;
            case COMPLETED:
                statusLabel = "Hoàn tất";
                description = "Cảm ơn bạn đã sử dụng dịch vụ tại METABALL PRO. Hẹn gặp lại quý khách lần sau!";
                break;
            case CANCELLED:
                statusLabel = "Đã hủy bỏ";
                description = "Chúng tôi rất tiếc phải thông báo lịch đặt sân của bạn đã bị hủy bỏ. Vui lòng liên hệ hotline nếu có thắc mắc.";
                break;
            default:
                break;
        }

        String subject = "🔔 METABALL PRO - Cập nhật trạng thái đặt sân #" + booking.getId();
        String htmlContent = buildHtmlContent(booking, user, statusLabel, description);
        sendEmailAsync(user.getEmail(), subject, htmlContent);
    }

    private void sendEmailAsync(String to, String subject, String content) {
        if (to == null || to.isEmpty()) {
            System.out.println(">>> [EMAIL LOG] Email address is empty, skipping send.");
            return;
        }
        
        executorService.submit(() -> {
            try {
                MimeMessage message = mailSender.createMimeMessage();
                MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
                helper.setTo(to);
                helper.setSubject(subject);
                helper.setText(content, true);
                mailSender.send(message);
                System.out.println(">>> [EMAIL SUCCESS] Sent email to: " + to);
            } catch (Exception e) {
                System.err.println(">>> [EMAIL ERROR] Failed to send email to " + to + ". Detail: " + e.getMessage());
                System.out.println("=== SIMULATED EMAIL CONTENT ===");
                System.out.println("To: " + to);
                System.out.println("Subject: " + subject);
                System.out.println("Content: \n" + content);
                System.out.println("=================================");
            }
        });
    }

    private String buildHtmlContent(Booking booking, User user, String statusLabel, String description) {
        return "<div style=\"font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;\">" +
               "  <div style=\"text-align: center; border-bottom: 2px solid #6366f1; padding-bottom: 15px;\">" +
               "    <h2 style=\"color: #6366f1; margin: 0;\">METABALL PRO</h2>" +
               "    <p style=\"font-size: 0.8rem; color: #64748b; margin: 5px 0 0 0;\">HỆ THỐNG ĐẶT SÂN THỂ THAO CAO CẤP</p>" +
               "  </div>" +
               "  <div style=\"padding: 20px 0;\">" +
               "    <p>Xin chào <strong>" + user.getFullName() + "</strong>,</p>" +
               "    <p>" + description + "</p>" +
               "    <div style=\"background-color: #f8fafc; border-radius: 8px; padding: 15px; margin: 20px 0;\">" +
               "      <h4 style=\"margin: 0 0 10px 0; color: #334155; border-bottom: 1px solid #cbd5e1; padding-bottom: 5px;\">CHI TIẾT ĐƠN ĐẶT LỊCH #" + booking.getId() + "</h4>" +
               "      <table style=\"width: 100%; font-size: 0.9rem; border-collapse: collapse;\">" +
               "        <tr><td style=\"padding: 6px 0; color: #64748b;\">Sân bãi:</td><td style=\"padding: 6px 0; text-align: right; font-weight: bold;\">" + (booking.getSportField() != null ? booking.getSportField().getName() : "N/A") + "</td></tr>" +
               "        <tr><td style=\"padding: 6px 0; color: #64748b;\">Cơ sở:</td><td style=\"padding: 6px 0; text-align: right; font-weight: bold;\">" + (booking.getSportField() != null && booking.getSportField().getFacility() != null ? booking.getSportField().getFacility().getName() : "N/A") + "</td></tr>" +
               "        <tr><td style=\"padding: 6px 0; color: #64748b;\">Ngày chơi:</td><td style=\"padding: 6px 0; text-align: right; font-weight: bold;\">" + booking.getBookingDate() + "</td></tr>" +
               "        <tr><td style=\"padding: 6px 0; color: #64748b;\">Giờ chơi:</td><td style=\"padding: 6px 0; text-align: right; font-weight: bold;\">" + booking.getStartTime().toString().substring(0, 5) + " - " + booking.getEndTime().toString().substring(0, 5) + "</td></tr>" +
               "        <tr><td style=\"padding: 6px 0; color: #64748b;\">Tổng thanh toán:</td><td style=\"padding: 6px 0; text-align: right; font-weight: bold; color: #10b981;\">" + String.format("%,.0f", booking.getTotalPrice()) + " ₫</td></tr>" +
               "        <tr><td style=\"padding: 6px 0; color: #64748b;\">Tiền cọc (30%):</td><td style=\"padding: 6px 0; text-align: right; font-weight: bold; color: #ef4444;\">" + String.format("%,.0f", booking.getDeposit()) + " ₫</td></tr>" +
               "        <tr><td style=\"padding: 6px 0; color: #64748b;\">Trạng thái:</td><td style=\"padding: 6px 0; text-align: right; font-weight: bold; color: #6366f1;\">" + statusLabel + "</td></tr>" +
               "      </table>" +
               "    </div>" +
               "  </div>" +
               "  <div style=\"text-align: center; border-top: 1px solid #e2e8f0; padding-top: 15px; font-size: 0.8rem; color: #94a3b8;\">" +
               "    <p style=\"margin: 0;\">Đây là email tự động từ hệ thống. Quý khách vui lòng không phản hồi email này.</p>" +
               "    <p style=\"margin: 5px 0 0 0;\">Hotline hỗ trợ: 1900 xxxx | Địa chỉ liên hệ: METABALL PRO Việt Nam</p>" +
               "  </div>" +
               "</div>";
    }
}
