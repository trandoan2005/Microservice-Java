import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, User, Paperclip, Search, Sparkles, Smile } from 'lucide-react';
import api from '../utils/api';

interface ChatMessage {
  senderId?: number;
  receiverId?: number;
  text: string;
  senderName?: string;
}

interface ChatSession {
  userId: number;
  userName: string;
  messages: ChatMessage[];
  unread: number;
}

const ChatSupport: React.FC = () => {
  const [sessions, setSessions] = useState<Record<number, ChatSession>>({});
  const [activeUserId, setActiveUserId] = useState<number | null>(null);
  const [inputText, setInputText] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  
  const ws = useRef<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  useEffect(() => {
    if (user) {
      connectWebSocket();
    }
    return () => {
      if (ws.current) {
        ws.current.close();
      }
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [sessions, activeUserId]);

  const connectWebSocket = () => {
    ws.current = new WebSocket('ws://localhost:8080/ws-chat');

    ws.current.onopen = () => {
      ws.current?.send(JSON.stringify({
        type: 'AUTH',
        userId: user.id,
        role: user.role
      }));
    };

    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'MESSAGE' || !data.type) {
        const senderId = data.senderId;
        if (!senderId) return;

        setSessions(prev => {
          const newSessions = { ...prev };
          if (!newSessions[senderId]) {
            newSessions[senderId] = {
              userId: senderId,
              userName: data.senderName || `Khách hàng ${senderId}`,
              messages: [],
              unread: 0
            };
          }
          
          newSessions[senderId].messages.push(data);
          if (activeUserId !== senderId) {
            newSessions[senderId].unread += 1;
          }
          
          return newSessions;
        });
      }
    };

    ws.current.onclose = () => {
      ws.current = null;
    };
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !ws.current || !activeUserId) return;

    const msg: ChatMessage = {
      senderId: user.id,
      senderName: user.fullName || 'Nhân viên hỗ trợ',
      receiverId: activeUserId,
      text: inputText
    };

    ws.current.send(JSON.stringify(msg));
    
    setSessions(prev => {
      const newSessions = { ...prev };
      if (newSessions[activeUserId]) {
        newSessions[activeUserId].messages.push(msg);
      }
      return newSessions;
    });
    
    setInputText('');
  };

  const selectUser = (userId: number) => {
    setActiveUserId(userId);
    setSessions(prev => {
      const newSessions = { ...prev };
      if (newSessions[userId]) {
        newSessions[userId].unread = 0;
      }
      return newSessions;
    });
  };

  const activeSession = activeUserId ? sessions[activeUserId] : null;

  // Filter sessions based on search term
  const filteredSessions = Object.values(sessions).filter(s => 
    s.userName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden', padding: '1.25rem', gap: '1.25rem', background: '#0b0f19' }}>
      
      {/* LEFT COLUMN: SESSIONS LIST */}
      <div className="card" style={{ width: '320px', flexShrink: 0, display: 'flex', flexDirection: 'column', background: '#111827', border: '1px solid rgba(255,255,255,0.03)', borderRadius: '20px', padding: 0, overflow: 'hidden' }}>
        
        {/* Header Search */}
        <div style={{ padding: '1.25rem', borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.01)' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 900, color: 'white', marginBottom: '1rem', letterSpacing: '0.5px' }}>HỘI THOẠI HỖ TRỢ</h3>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.05)', padding: '6px 12px', borderRadius: '10px' }}>
            <Search size={14} color="#94a3b8" />
            <input 
              type="text" 
              placeholder="Tìm kiếm khách hàng..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              style={{ background: 'transparent', border: 'none', color: 'white', fontSize: '0.8rem', outline: 'none', width: '100%' }}
            />
          </div>
        </div>

        {/* Sessions Scrollable */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {filteredSessions.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.8rem' }}>Không có cuộc hội thoại nào.</div>
          ) : (
            filteredSessions.map(session => {
              const lastMsg = session.messages[session.messages.length - 1];
              const isSelected = activeUserId === session.userId;
              return (
                <div 
                  key={session.userId} 
                  onClick={() => selectUser(session.userId)}
                  style={{ 
                    padding: '12px 14px', 
                    borderRadius: '12px',
                    cursor: 'pointer',
                    background: isSelected ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                    border: `1px solid ${isSelected ? 'rgba(59, 130, 246, 0.15)' : 'transparent'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={e => {
                    if (!isSelected) {
                      e.currentTarget.style.background = 'rgba(255,255,255,0.02)';
                    }
                  }}
                  onMouseLeave={e => {
                    if (!isSelected) {
                      e.currentTarget.style.background = 'transparent';
                    }
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
                    <div style={{ position: 'relative', flexShrink: 0 }}>
                      <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'linear-gradient(135deg, #3b82f6, #6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: '0.9rem' }}>
                        {session.userName.substring(0, 1).toUpperCase()}
                      </div>
                      <span style={{ position: 'absolute', bottom: 1, right: 1, width: 9, height: 9, borderRadius: '50%', background: '#10b981', border: '2px solid #111827' }}></span>
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontWeight: 800, color: 'white', fontSize: '0.85rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{session.userName}</div>
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: '2px' }}>
                        {lastMsg ? lastMsg.text : 'Chưa có tin nhắn...'}
                      </div>
                    </div>
                  </div>
                  {session.unread > 0 && (
                    <div style={{ background: '#ef4444', color: 'white', fontSize: '0.65rem', fontWeight: 900, width: '18px', height: '18px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {session.unread}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* RIGHT COLUMN: ACTIVE CHAT THREAD */}
      <div className="card" style={{ flex: 1, background: '#111827', border: '1px solid rgba(255,255,255,0.03)', borderRadius: '20px', padding: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {activeSession ? (
          <>
            {/* Header chat session */}
            <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.01)', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, #3b82f6, #6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800 }}>
                {activeSession.userName.substring(0, 1).toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 900, color: 'white', fontSize: '0.95rem' }}>{activeSession.userName}</div>
                <div style={{ fontSize: '0.7rem', color: '#10b981', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px', marginTop: '1px' }}>
                  <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#10b981' }}></span> Đang kết nối trực tuyến
                </div>
              </div>
            </div>

            {/* Chat Messages Feed */}
            <div style={{ flex: 1, padding: '1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '14px', background: 'rgba(0,0,0,0.1)' }}>
              {activeSession.messages.map((m, i) => {
                const isMine = m.senderId === user.id;
                return (
                  <div key={i} style={{ alignSelf: isMine ? 'flex-end' : 'flex-start', display: 'flex', gap: '8px', maxWidth: '75%', alignItems: 'flex-end' }}>
                    {!isMine && (
                      <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#1e293b', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '0.7rem', fontWeight: 800, flexShrink: 0 }}>
                        {activeSession.userName.substring(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: isMine ? 'flex-end' : 'flex-start' }}>
                      <div style={{
                        background: isMine ? 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)' : 'rgba(255,255,255,0.03)',
                        color: 'white',
                        padding: '10px 16px',
                        borderRadius: '16px',
                        borderBottomRightRadius: isMine ? '4px' : '16px',
                        borderBottomLeftRadius: !isMine ? '4px' : '16px',
                        fontSize: '0.85rem',
                        fontWeight: 700,
                        lineHeight: '1.4',
                        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
                        border: isMine ? 'none' : '1px solid rgba(255,255,255,0.04)'
                      }}>
                        {m.text}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input form */}
            <form onSubmit={sendMessage} style={{ padding: '1.25rem', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', gap: '10px', alignItems: 'center', background: 'rgba(255,255,255,0.01)' }}>
              <button type="button" style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', display: 'flex', padding: '6px' }}><Paperclip size={18} /></button>
              
              <input 
                type="text" 
                placeholder="Nhập nội dung phản hồi..." 
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                style={{ flex: 1, background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', padding: '0.75rem 1rem', color: 'white', outline: 'none', fontSize: '0.85rem', fontWeight: 700 }}
              />
              
              <button type="button" style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', display: 'flex', padding: '6px' }}><Smile size={18} /></button>
              
              <button type="submit" style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)', color: 'white', border: 'none', borderRadius: '12px', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 4px 10px rgba(59, 130, 246, 0.25)' }}>
                <Send size={16} style={{ marginLeft: '-1px' }} />
              </button>
            </form>
          </>
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', flexDirection: 'column', gap: '14px', background: 'rgba(0,0,0,0.08)' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <MessageSquare size={32} style={{ opacity: 0.4 }} />
            </div>
            <div style={{ fontSize: '0.85rem', fontWeight: 800, letterSpacing: '0.5px' }}>HỘP THƯ HỖ TRỢ TRỰC TUYẾN</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Chọn một khách hàng ở danh sách bên trái để bắt đầu nhắn tin hỗ trợ.</div>
          </div>
        )}
      </div>

    </div>
  );
};

export default ChatSupport;
