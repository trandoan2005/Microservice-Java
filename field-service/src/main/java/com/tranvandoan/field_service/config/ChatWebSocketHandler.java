package com.tranvandoan.field_service.config;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class ChatWebSocketHandler extends TextWebSocketHandler {

    // Map of userId -> WebSocketSession
    private static final Map<Long, WebSocketSession> sessions = new ConcurrentHashMap<>();
    // Keep track of admin sessions specifically for broadcasting to all admins if receiverId is not specified
    private static final Map<String, WebSocketSession> adminSessions = new ConcurrentHashMap<>();
    
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        // We expect the client to send an AUTH message immediately after connecting
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        String payload = message.getPayload();
        JsonNode jsonNode = objectMapper.readTree(payload);
        
        String type = jsonNode.has("type") ? jsonNode.get("type").asText() : "MESSAGE";

        if ("AUTH".equals(type)) {
            Long userId = jsonNode.has("userId") ? jsonNode.get("userId").asLong() : null;
            String role = jsonNode.has("role") ? jsonNode.get("role").asText() : "CUSTOMER";
            
            if (userId != null) {
                sessions.put(userId, session);
                // Also store a mapping in the session attributes for cleanup on disconnect
                session.getAttributes().put("userId", userId);
            }
            if ("ADMIN".equals(role) || "STAFF".equals(role)) {
                adminSessions.put(session.getId(), session);
                session.getAttributes().put("isAdmin", true);
            }
            return;
        }

        // It's a regular message
        Long senderId = jsonNode.has("senderId") ? jsonNode.get("senderId").asLong() : null;
        Long receiverId = jsonNode.has("receiverId") && !jsonNode.get("receiverId").isNull() ? jsonNode.get("receiverId").asLong() : null;
        
        // If receiver is specified, send directly to them
        if (receiverId != null && sessions.containsKey(receiverId)) {
            WebSocketSession receiverSession = sessions.get(receiverId);
            if (receiverSession.isOpen()) {
                receiverSession.sendMessage(new TextMessage(payload));
            }
        } else if (receiverId == null) {
            // If receiverId is null, it's a message from customer to admin, broadcast to all admins
            for (WebSocketSession adminSession : adminSessions.values()) {
                if (adminSession.isOpen()) {
                    adminSession.sendMessage(new TextMessage(payload));
                }
            }
        }

        // Always echo back to sender to confirm (or sender can handle it optimistically)
        // Actually, no need to echo back if the frontend handles it.
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) throws Exception {
        Long userId = (Long) session.getAttributes().get("userId");
        if (userId != null) {
            sessions.remove(userId);
        }
        adminSessions.remove(session.getId());
    }
}
