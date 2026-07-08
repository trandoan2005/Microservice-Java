import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, Send, User } from 'lucide-react';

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
      // Send auth as Admin
      ws.current?.send(JSON.stringify({
        type: 'AUTH',
        userId: user.id,
        role: user.role
      }));
    };

    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'MESSAGE' || !data.type) {
        // Find which user sent it
        const senderId = data.senderId;
        if (!senderId) return; // ignore messages without sender

        setSessions(prev => {
          const newSessions = { ...prev };
          if (!newSessions[senderId]) {
            newSessions[senderId] = {
              userId: senderId,
              userName: data.senderName || `User ${senderId}`,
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
      // Could try to reconnect here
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
      senderName: user.fullName || 'Admin',
      receiverId: activeUserId,
      text: inputText
    };

    ws.current.send(JSON.stringify(msg));
    
    // Add to own session view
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

  return (
    <div style={{ padding: '30px' }}>
      <h2 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <MessageCircle size={32} /> Hỗ Trợ Trực Tuyến
      </h2>

      <div style={{ display: 'flex', height: 'calc(100vh - 150px)', background: 'white', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}>
        
        {/* Sidebar: Users list */}
        <div style={{ width: '300px', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', background: '#f8fafc' }}>
          <div style={{ padding: '20px', fontWeight: 800, borderBottom: '1px solid var(--border)' }}>
            Danh sách khách hàng
          </div>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {Object.values(sessions).length === 0 ? (
              <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>Chưa có tin nhắn nào</div>
            ) : (
              Object.values(sessions).map(session => (
                <div 
                  key={session.userId} 
                  onClick={() => selectUser(session.userId)}
                  style={{ 
                    padding: '15px 20px', 
                    borderBottom: '1px solid var(--border)', 
                    cursor: 'pointer',
                    background: activeUserId === session.userId ? 'var(--bg-main)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <User size={20} className="text-muted" />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700 }}>{session.userName}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '150px' }}>
                        {session.messages[session.messages.length - 1]?.text}
                      </div>
                    </div>
                  </div>
                  {session.unread > 0 && (
                    <div style={{ background: '#ef4444', color: 'white', fontSize: '0.75rem', fontWeight: 800, padding: '2px 8px', borderRadius: '10px' }}>
                      {session.unread}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Chat area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {activeSession ? (
            <>
              {/* Header */}
              <div style={{ padding: '20px', borderBottom: '1px solid var(--border)', fontWeight: 800, fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <User size={20} className="text-muted" />
                </div>
                {activeSession.userName}
              </div>

              {/* Messages */}
              <div style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '15px', background: '#f8fafc' }}>
                {activeSession.messages.map((m, i) => {
                  const isMine = m.senderId === user.id;
                  return (
                    <div key={i} style={{ alignSelf: isMine ? 'flex-end' : 'flex-start', maxWidth: '70%' }}>
                      <div style={{
                        background: isMine ? 'var(--primary)' : 'white',
                        color: isMine ? 'white' : 'var(--text-main)',
                        padding: '12px 20px',
                        borderRadius: '20px',
                        borderBottomRightRadius: isMine ? '5px' : '20px',
                        borderBottomLeftRadius: !isMine ? '5px' : '20px',
                        boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
                        border: isMine ? 'none' : '1px solid var(--border)'
                      }}>
                        {m.text}
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <form onSubmit={sendMessage} style={{ padding: '20px', borderTop: '1px solid var(--border)', display: 'flex', gap: '15px', background: 'white' }}>
                <input 
                  type="text" 
                  placeholder="Nhập câu trả lời..." 
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                  style={{ flex: 1, padding: '15px 20px', borderRadius: '30px', border: '1px solid var(--border)', outline: 'none', fontSize: '1rem' }}
                />
                <button type="submit" style={{ background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '50%', width: '50px', height: '50px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                  <Send size={20} style={{ marginLeft: '-2px' }} />
                </button>
              </form>
            </>
          ) : (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', flexDirection: 'column', gap: '10px' }}>
              <MessageCircle size={64} style={{ opacity: 0.2 }} />
              <div>Chọn một khách hàng để bắt đầu trò chuyện</div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default ChatSupport;
