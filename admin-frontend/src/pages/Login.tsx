import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, User } from 'lucide-react';
import api from '../utils/api';
import './Login.css';

const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', { username, password });
      if (response.data && response.data.token) {
        const token = response.data.token;
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          const role = payload.role || payload.roles || '';
          if (!role.includes('ADMIN')) {
            setError('Tài khoản của bạn không có quyền truy cập trang Quản Trị (ADMIN).');
            setLoading(false);
            return;
          }
        } catch (e) {
          console.error('Error decoding token', e);
        }
        localStorage.setItem('token', token);
        navigate('/');
      } else {
        localStorage.setItem('token', response.data.accessToken || 'demo-token');
        navigate('/');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h2>Cổng Quản Trị</h2>
          <p>Đăng nhập để quản lý hệ thống</p>
        </div>
        
        {error && <div className="login-error">{error}</div>}

        <form onSubmit={handleLogin}>
          <div className="form-group box-input">
            <User className="input-icon" size={18} />
            <input
              type="text"
              className="form-input with-icon"
              placeholder="Tài khoản"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          
          <div className="form-group box-input">
            <Lock className="input-icon" size={18} />
            <input
              type="password"
              className="form-input with-icon"
              placeholder="Mật khẩu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary w-full" disabled={loading}>
            {loading ? 'Đang đăng nhập...' : 'Đăng Nhập'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
