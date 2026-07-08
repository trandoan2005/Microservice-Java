import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';

interface ChatMessage {
  senderId?: number;
  receiverId?: number;
  text: string;
  senderName?: string;
}

const ChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const ws = useRef<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  useEffect(() => {
    if (user && isOpen && !ws.current) {
      connectWebSocket();
    }
    return () => {
      if (ws.current && !isOpen) {
        ws.current.close();
        ws.current = null;
      }
    };
  }, [isOpen, user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const connectWebSocket = () => {
    ws.current = new WebSocket('ws://localhost:8080/ws-chat');

    ws.current.onopen = () => {
      // Send auth
      ws.current?.send(JSON.stringify({
        type: 'AUTH',
        userId: user.id,
        role: user.role
      }));
    };

    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'MESSAGE' || !data.type) {
        setMessages(prev => [...prev, data]);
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
    if (!inputText.trim() || !ws.current) return;

    const msg: ChatMessage = {
      senderId: user.id,
      senderName: user.fullName,
      text: inputText
    };

    ws.current.send(JSON.stringify(msg));
    setMessages(prev => [...prev, msg]);
    setInputText('');
  };

  if (!token) return null; // Only show if logged in

  return (
    <>
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          style={{
            position: 'fixed',
            bottom: '30px',
            right: '30px',
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            background: 'var(--primary)',
            color: 'white',
            border: 'none',
            boxShadow: '0 10px 25px rgba(59, 130, 246, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 1000,
            transition: 'transform 0.2s',
          }}
          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
        >
          <MessageCircle size={30} />
        </button>
      )}

      {isOpen && (
        <div style={{
          position: 'fixed',
          bottom: '30px',
          right: '30px',
          width: '350px',
          height: '500px',
          background: 'white',
          borderRadius: '20px',
          boxShadow: '0 15px 35px rgba(0,0,0,0.2)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 1000,
          overflow: 'hidden'
        }}>
          {/* Header */}
          <div style={{ background: 'var(--primary)', color: 'white', padding: '15px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <MessageCircle size={20}/> Hỗ Trợ Trực Tuyến
            </h3>
            <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}>
              <X size={20} />
            </button>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, padding: '20px', overflowY: 'auto', background: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {messages.length === 0 && (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '20px', fontSize: '0.9rem' }}>
                Gửi tin nhắn để bắt đầu trò chuyện với nhân viên hỗ trợ.
              </div>
            )}
            {messages.map((m, i) => {
              const isMine = m.senderId === user.id;
              return (
                <div key={i} style={{ alignSelf: isMine ? 'flex-end' : 'flex-start', maxWidth: '80%' }}>
                  {!isMine && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '3px', marginLeft: '5px' }}>{m.senderName || 'Admin'}</div>}
                  <div style={{
                    background: isMine ? 'var(--primary)' : 'white',
                    color: isMine ? 'white' : 'var(--text-main)',
                    padding: '10px 15px',
                    borderRadius: '20px',
                    borderBottomRightRadius: isMine ? '5px' : '20px',
                    borderBottomLeftRadius: !isMine ? '5px' : '20px',
                    boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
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
          <form onSubmit={sendMessage} style={{ padding: '15px', borderTop: '1px solid var(--border)', background: 'white', display: 'flex', gap: '10px' }}>
            <input 
              type="text" 
              placeholder="Nhập tin nhắn..." 
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              style={{ flex: 1, padding: '10px 15px', borderRadius: '20px', border: '1px solid var(--border)', outline: 'none' }}
            />
            <button type="submit" style={{ background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <Send size={18} style={{ marginLeft: '-2px' }} />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default ChatWidget;
