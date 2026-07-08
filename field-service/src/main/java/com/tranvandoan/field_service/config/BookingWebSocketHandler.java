package com.tranvandoan.field_service.config;

import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.io.IOException;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

@Component
public class BookingWebSocketHandler extends TextWebSocketHandler {

    private static final List<WebSocketSession> sessions = new CopyOnWriteArrayList<>();

    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        sessions.add(session);
        System.out.println("[WS-BOOKING] New connection. Total sessions: " + sessions.size());
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) throws Exception {
        sessions.remove(session);
        System.out.println("[WS-BOOKING] Connection closed. Total sessions: " + sessions.size());
    }

    public void broadcast(String message) {
        System.out.println("[WS-BOOKING] Broadcasting '" + message + "' to " + sessions.size() + " sessions");
        for (WebSocketSession session : sessions) {
            if (session.isOpen()) {
                try {
                    session.sendMessage(new TextMessage(message));
                    System.out.println("[WS-BOOKING] Sent to session: " + session.getId());
                } catch (IOException e) {
                    System.err.println("Error sending WebSocket message: " + e.getMessage());
                }
            }
        }
    }
}
