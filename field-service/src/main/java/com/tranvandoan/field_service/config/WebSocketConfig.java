package com.tranvandoan.field_service.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

@Configuration
@EnableWebSocket
public class WebSocketConfig implements WebSocketConfigurer {

    private final BookingWebSocketHandler bookingWebSocketHandler;
    private final ChatWebSocketHandler chatWebSocketHandler;

    public WebSocketConfig(BookingWebSocketHandler bookingWebSocketHandler, ChatWebSocketHandler chatWebSocketHandler) {
        this.bookingWebSocketHandler = bookingWebSocketHandler;
        this.chatWebSocketHandler = chatWebSocketHandler;
    }

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(bookingWebSocketHandler, "/ws-bookings")
                .setAllowedOrigins("*");
        
        registry.addHandler(chatWebSocketHandler, "/ws-chat")
                .setAllowedOrigins("*");
    }
}
