import React, { useEffect, useState } from 'react';
import { Search, Loader2, Edit, Trash2 } from 'lucide-react';
import api from '../utils/api';

interface User {
  id: number;
  username: string;
  fullName: string;
  phone: string;
  email: string;
  role: string;
  locked: boolean;
}

const Users: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formRole, setFormRole] = useState('USER');
  const [submitting, setSubmitting] = useState(false);
  
  // New Staff Modal State
  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
  const [staffForm, setStaffForm] = useState({ username: '', password: '', fullName: '', email: '', phone: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users');
      setUsers(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const openModalForEdit = (user: User) => {
    setEditingId(user.id);
    setFormRole(user.role);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;

    setSubmitting(true);
    try {
      await api.put(`/users/${editingId}/role`, { role: formRole });
      closeModal();
      fetchData();
    } catch (error: any) {
      console.error('Error updating user role:', error);
      alert(error.response?.data || 'Không thể cập nhật quyền người dùng!');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa người dùng này?')) {
      try {
        await api.delete(`/users/${id}`);
        fetchData();
      } catch (error: any) {
        console.error('Error deleting user:', error);
        alert(error.response?.data || 'Không thể xóa vì đang có dữ liệu tương ứng!');
      }
    }
  };

  const handleToggleLock = async (user: User) => {
    if (window.confirm(user.locked ? 'Mở khóa tài khoản này?' : 'Khóa tài khoản này?')) {
      try {
        await api.put(`/users/${user.id}/toggle-lock`);
        fetchData();
      } catch (error: any) {
        console.error('Error toggling lock:', error);
        alert(error.response?.data || 'Không thể thay đổi trạng thái khóa!');
      }
    }
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/users/staff', staffForm);
      setIsStaffModalOpen(false);
      setStaffForm({ username: '', password: '', fullName: '', email: '', phone: '' });
      fetchData();
      alert('Tạo tài khoản nhân viên thành công!');
    } catch (error: any) {
      console.error('Error creating staff:', error);
      alert(error.response?.data || 'Không thể tạo tài khoản nhân viên!');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>Quản lý Người Dùng</h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
            Xem danh sách khách hàng và quản lý phân quyền.
          </p>
        </div>
      </div>

      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <div className="form-group box-input" style={{ width: '300px', marginBottom: 0 }}>
            <Search className="input-icon" size={18} />
            <input 
              type="text" 
              className="form-input with-icon" 
              placeholder="Tìm kiếm theo tên, email, tài khoản..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center p-6">
            <Loader2 className="animate-spin text-primary" size={32} />
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Họ Tên</th>
                  <th>Tài Khoản</th>
                  <th>Email</th>
                  <th>Trạng Thái</th>
                  <th>Quyền</th>
                  <th>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map(u => (
                    <tr key={u.id}>
                      <td style={{ fontWeight: 500, color: 'var(--color-text-muted)' }}>#{u.id}</td>
                      <td style={{ fontWeight: 600 }}>{u.fullName}</td>
                      <td>{u.username}</td>
                      <td>{u.email}</td>
                      <td>
                        {u.locked ? (
                          <span className="badge badge-danger">ĐÃ KHÓA</span>
                        ) : (
                          <span className="badge badge-success">HOẠT ĐỘNG</span>
                        )}
                      </td>
                      <td>
                        <span className={`badge ${u.role === 'ADMIN' ? 'badge-primary' : (u.role === 'STAFF' ? 'badge-info' : 'badge-warning')}`}>
                          {u.role}
                        </span>
                      </td>
                      <td style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }} onClick={() => openModalForEdit(u)}>
                          <Edit size={16} /> Phân Quyền
                        </button>
                        <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', color: u.locked ? 'var(--color-success)' : 'var(--color-warning)', borderColor: u.locked ? 'var(--color-success)' : 'var(--color-warning)' }} onClick={() => handleToggleLock(u)}>
                          {u.locked ? 'Mở Khóa' : 'Khóa'}
                        </button>
                        <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', color: 'var(--color-danger)', borderColor: 'var(--color-danger)' }} onClick={() => handleDelete(u.id)}>
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '2rem' }}>
                      Không tìm thấy người dùng nào.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Chỉnh sửa Quyền Người Dùng</h3>
              <button className="btn" style={{ padding: '0.25rem' }} onClick={closeModal}>×</button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group box-input">
                  <label className="form-label">Quyền hạn (Role)</label>
                  <select 
                    className="form-input" 
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value)}
                  >
                    <option value="CUSTOMER">CUSTOMER (Khách hàng)</option>
                    <option value="STAFF">STAFF (Nhân viên)</option>
                    <option value="OWNER">OWNER (Chủ sân)</option>
                    <option value="ADMIN">ADMIN (Quản trị viên)</option>
                  </select>
                </div>
              </div>
              
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>
                  Hủy
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Đang lưu...' : 'Cập Nhật Quyền'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isStaffModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Tạo Tài Khoản Nhân Viên Mới</h3>
              <button className="btn" style={{ padding: '0.25rem' }} onClick={() => setIsStaffModalOpen(false)}>×</button>
            </div>
            
            <form onSubmit={handleCreateStaff}>
              <div className="modal-body space-y-4">
                <div className="form-group box-input">
                  <label className="form-label">Tài khoản (Username) *</label>
                  <input className="form-input" required value={staffForm.username} onChange={e => setStaffForm({...staffForm, username: e.target.value})} />
                </div>
                <div className="form-group box-input">
                  <label className="form-label">Mật khẩu *</label>
                  <input className="form-input" type="password" required value={staffForm.password} onChange={e => setStaffForm({...staffForm, password: e.target.value})} />
                </div>
                <div className="form-group box-input">
                  <label className="form-label">Họ và Tên</label>
                  <input className="form-input" value={staffForm.fullName} onChange={e => setStaffForm({...staffForm, fullName: e.target.value})} />
                </div>
                <div className="form-group box-input">
                  <label className="form-label">Email</label>
                  <input className="form-input" type="email" value={staffForm.email} onChange={e => setStaffForm({...staffForm, email: e.target.value})} />
                </div>
                <div className="form-group box-input">
                  <label className="form-label">Số điện thoại</label>
                  <input className="form-input" value={staffForm.phone} onChange={e => setStaffForm({...staffForm, phone: e.target.value})} />
                </div>
              </div>
              
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsStaffModalOpen(false)}>
                  Hủy
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Đang tạo...' : 'Tạo Tài Khoản STAFF'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
