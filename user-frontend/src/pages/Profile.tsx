import React, { useEffect, useState } from 'react';
import { Camera, Lock, Calendar, MapPin, Clock, Loader2, CheckCircle2, XCircle, Edit, Trash2 } from 'lucide-react';
import api from '../utils/api';

interface Booking {
  id: number;
  sportFieldName: string;
  facilityName: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  totalPrice: number;
  status: string;
}

interface UserProfile {
  id: number;
  fullName: string;
  username: string;
  email: string;
  phone: string;
  avatar: string;
}

const Profile: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'info' | 'password' | 'bookings'>('info');
  
  // Profile state
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [avatarBase64, setAvatarBase64] = useState<string>('');
  
  // Password state
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  // Bookings state
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(true);

  // Edit booking modal state
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [newDate, setNewDate] = useState('');
  const [newStartTime, setNewStartTime] = useState('');
  const [newEndTime, setNewEndTime] = useState('');

  useEffect(() => {
    fetchProfile();
    fetchBookings();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/users/me');
      setProfile(res.data);
      if (res.data.avatar) {
        setAvatarBase64(res.data.avatar);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchBookings = async () => {
    try {
      setLoadingBookings(true);
      const res = await api.get('/bookings/my-bookings');
      setBookings(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingBookings(false);
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveAvatar = async () => {
    try {
      await api.put('/users/me/avatar', { avatar: avatarBase64 });
      alert('Đã cập nhật ảnh đại diện thành công!');
    } catch (error) {
      alert('Có lỗi xảy ra khi cập nhật ảnh đại diện.');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.put('/users/me/password', { oldPassword, newPassword });
      alert('Đổi mật khẩu thành công!');
      setOldPassword('');
      setNewPassword('');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Có lỗi xảy ra khi đổi mật khẩu.');
    }
  };

  const handleCancelBooking = async (id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn hủy lịch này?')) {
      try {
        await api.put(`/bookings/${id}/cancel`);
        alert('Hủy lịch thành công!');
        fetchBookings();
      } catch (error: any) {
        alert(error.response?.data || 'Không thể hủy lịch.');
      }
    }
  };

  const openEditModal = (book: Booking) => {
    setEditingBooking(book);
    setNewDate(book.bookingDate);
    setNewStartTime(book.startTime);
    setNewEndTime(book.endTime);
    setShowEditModal(true);
  };

  const handleEditBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBooking) return;
    try {
      // Ensure we only append :00 if it's not already HH:mm:ss
      const start = newStartTime.length <= 5 ? newStartTime + ":00" : newStartTime;
      const end = newEndTime.length <= 5 ? newEndTime + ":00" : newEndTime;
      
      await api.put(`/bookings/${editingBooking.id}/modify`, {
        bookingDate: newDate,
        startTime: start,
        endTime: end
      });
      alert('Sửa lịch thành công!');
      setShowEditModal(false);
      fetchBookings();
    } catch (error: any) {
      alert(error.response?.data?.message || error.response?.data || 'Sân đã có người đặt trong giờ này hoặc không hợp lệ.');
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  return (
    <div className="container" style={{ padding: '60px 2rem' }}>
      <h1 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: '2rem' }}>Tài Khoản Của Tôi</h1>
      
      <div style={{ display: 'flex', gap: '2rem' }}>
        {/* Sidebar */}
        <div style={{ width: '250px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button 
            onClick={() => setActiveTab('info')}
            style={{ padding: '15px 20px', textAlign: 'left', background: activeTab === 'info' ? 'var(--primary)' : 'white', color: activeTab === 'info' ? 'white' : 'var(--text-main)', borderRadius: '15px', fontWeight: 700, border: 'none', cursor: 'pointer' }}
          >
            Thông tin cá nhân
          </button>
          <button 
            onClick={() => setActiveTab('password')}
            style={{ padding: '15px 20px', textAlign: 'left', background: activeTab === 'password' ? 'var(--primary)' : 'white', color: activeTab === 'password' ? 'white' : 'var(--text-main)', borderRadius: '15px', fontWeight: 700, border: 'none', cursor: 'pointer' }}
          >
            Đổi mật khẩu
          </button>
          <button 
            onClick={() => setActiveTab('bookings')}
            style={{ padding: '15px 20px', textAlign: 'left', background: activeTab === 'bookings' ? 'var(--primary)' : 'white', color: activeTab === 'bookings' ? 'white' : 'var(--text-main)', borderRadius: '15px', fontWeight: 700, border: 'none', cursor: 'pointer' }}
          >
            Lịch đặt của tôi
          </button>
        </div>

        {/* Content */}
        <div style={{ flex: 1, background: 'white', padding: '40px', borderRadius: '32px', border: '1px solid var(--border)' }}>
          
          {activeTab === 'info' && profile && (
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '2rem' }}>Hồ Sơ</h2>
              <div style={{ display: 'flex', gap: '3rem', alignItems: 'flex-start' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ width: '150px', height: '150px', borderRadius: '50%', background: '#f0f0f0', overflow: 'hidden', marginBottom: '1rem', position: 'relative', border: '4px solid white', boxShadow: '0 10px 20px rgba(0,0,0,0.1)' }}>
                    {avatarBase64 ? (
                      <img src={avatarBase64} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <Camera size={40} style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: '#ccc' }} />
                    )}
                  </div>
                  <input type="file" id="avatar" accept="image/*" onChange={handleAvatarChange} style={{ display: 'none' }} />
                  <label htmlFor="avatar" className="btn btn-outline" style={{ display: 'block', marginBottom: '10px', cursor: 'pointer', fontSize: '0.9rem', padding: '8px' }}>
                    Chọn ảnh
                  </label>
                  {avatarBase64 !== profile.avatar && (
                    <button className="btn btn-primary" onClick={handleSaveAvatar} style={{ width: '100%', padding: '8px', fontSize: '0.9rem' }}>
                      Lưu ảnh
                    </button>
                  )}
                </div>
                
                <div style={{ flex: 1, display: 'grid', gap: '1.5rem' }}>
                  <div>
                    <label style={{ display: 'block', fontWeight: 700, marginBottom: '5px' }}>Họ và tên</label>
                    <input type="text" className="form-control" value={profile.fullName} disabled />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontWeight: 700, marginBottom: '5px' }}>Tên đăng nhập</label>
                    <input type="text" className="form-control" value={profile.username} disabled />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontWeight: 700, marginBottom: '5px' }}>Email</label>
                    <input type="text" className="form-control" value={profile.email || ''} disabled />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontWeight: 700, marginBottom: '5px' }}>Số điện thoại</label>
                    <input type="text" className="form-control" value={profile.phone || ''} disabled />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'password' && (
            <div style={{ maxWidth: '400px' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Lock /> Đổi Mật Khẩu
              </h2>
              <form onSubmit={handleChangePassword} style={{ display: 'grid', gap: '1.5rem' }}>
                <div>
                  <label style={{ display: 'block', fontWeight: 700, marginBottom: '5px' }}>Mật khẩu cũ</label>
                  <input type="password" required className="form-control" value={oldPassword} onChange={e => setOldPassword(e.target.value)} />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: 700, marginBottom: '5px' }}>Mật khẩu mới</label>
                  <input type="password" required className="form-control" value={newPassword} onChange={e => setNewPassword(e.target.value)} />
                </div>
                <button type="submit" className="btn btn-primary" style={{ padding: '15px' }}>Cập nhật mật khẩu</button>
              </form>
            </div>
          )}

          {activeTab === 'bookings' && (
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '2rem' }}>Lịch Đặt Của Tôi</h2>
              {loadingBookings ? (
                <div style={{ textAlign: 'center' }}><Loader2 className="animate-spin text-primary" size={40} /></div>
              ) : bookings.length === 0 ? (
                <p>Bạn chưa có lịch đặt nào.</p>
              ) : (
                <div style={{ display: 'grid', gap: '1.5rem' }}>
                  {bookings.map(book => (
                    <div key={book.id} style={{ background: '#f8fafc', padding: '20px', borderRadius: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                         <div style={{ width: '50px', height: '50px', borderRadius: '15px', background: book.status === 'COMPLETED' || book.status === 'CONFIRMED' ? '#ecfdf5' : book.status === 'CANCELLED' ? '#fef2f2' : '#fffbeb', color: book.status === 'COMPLETED' || book.status === 'CONFIRMED' ? '#10b981' : book.status === 'CANCELLED' ? '#ef4444' : '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {book.status === 'CANCELLED' ? <XCircle size={24} /> : <CheckCircle2 size={24} />}
                         </div>
                         <div>
                            <h4 style={{ fontSize: '1.1rem', fontWeight: 900 }}>{book.sportFieldName} <span style={{ fontSize: '0.75rem', padding: '3px 8px', borderRadius: '10px', background: 'var(--text-main)', color: 'white', marginLeft: '10px' }}>{book.status}</span></h4>
                            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                               <MapPin size={14} /> {book.facilityName}
                            </p>
                            <div style={{ fontSize: '0.85rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '5px', marginTop: '5px' }}>
                               <Calendar size={14} /> {book.bookingDate} | <Clock size={14} /> {book.startTime.substring(0,5)} - {book.endTime.substring(0,5)}
                            </div>
                         </div>
                      </div>
                      
                      <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <div style={{ fontWeight: 900, fontSize: '1.2rem', color: 'var(--primary)' }}>{formatPrice(book.totalPrice)}</div>
                        {book.status === 'PENDING' && (
                          <div style={{ display: 'flex', gap: '5px', justifyContent: 'flex-end' }}>
                            <button className="btn btn-outline" onClick={() => openEditModal(book)} style={{ padding: '5px 10px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '5px' }}><Edit size={14}/> Sửa</button>
                            <button className="btn" style={{ background: '#ef4444', color: 'white', padding: '5px 10px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '5px' }} onClick={() => handleCancelBooking(book.id)}><Trash2 size={14}/> Hủy</button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </div>

      {/* Edit Booking Modal */}
      {showEditModal && editingBooking && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'white', padding: '40px', borderRadius: '32px', width: '400px' }}>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '1.5rem' }}>Dời Lịch Đặt</h3>
            <p style={{ marginBottom: '1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Lưu ý: Giá thuê có thể thay đổi tùy theo khung giờ mới.</p>
            <form onSubmit={handleEditBooking} style={{ display: 'grid', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontWeight: 700, marginBottom: '5px' }}>Ngày</label>
                <input type="date" required className="form-control" value={newDate} onChange={e => setNewDate(e.target.value)} />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 700, marginBottom: '5px' }}>Giờ bắt đầu</label>
                <input type="time" required className="form-control" value={newStartTime.substring(0,5)} onChange={e => setNewStartTime(e.target.value)} />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 700, marginBottom: '5px' }}>Giờ kết thúc</label>
                <input type="time" required className="form-control" value={newEndTime.substring(0,5)} onChange={e => setNewEndTime(e.target.value)} />
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '1rem' }}>
                <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => setShowEditModal(false)}>Hủy</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Cập Nhật</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Profile;
