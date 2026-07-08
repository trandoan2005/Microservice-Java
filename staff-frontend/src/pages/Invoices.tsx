import React, { useState, useEffect } from 'react';
import { Search, Loader2, FileText, Download, Filter, Eye } from 'lucide-react';
import api from '../utils/api';

interface Booking {
  id: number;
  customerName: string;
  facilityName: string;
  sportFieldName: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  totalPrice: number;
  status: string;
  createdAt: string;
}

const Invoices: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const res = await api.get('/bookings/admin/all');
      // Filter only PAID/COMPLETED bookings to simulate invoices
      const paidBookings = (res.data || []).filter((b: any) => b.status === 'PAID' || b.status === 'COMPLETED');
      
      setBookings(paidBookings);
    } catch (error) {
      console.error('Error fetching invoices:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredBookings = bookings.filter(b => 
    b.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.id.toString().includes(searchTerm) ||
    b.sportFieldName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };
  
  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const day = d.getDate().toString().padStart(2, '0');
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    return `${day}/${month}/${d.getFullYear()}`;
  };

  const formatDateTime = (dateStr: string) => {
    const d = new Date(dateStr);
    const hours = d.getHours().toString().padStart(2, '0');
    const minutes = d.getMinutes().toString().padStart(2, '0');
    const day = d.getDate().toString().padStart(2, '0');
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    return `${hours}:${minutes} ${day}/${month}`;
  };

  return (
    <div style={{ padding: '2rem', height: '100%', overflow: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 900, color: 'white', marginBottom: '0.5rem' }}>Lịch sử hóa đơn</h1>
          <p style={{ color: '#94a3b8' }}>Quản lý và tra cứu các giao dịch đã thanh toán thành công.</p>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', fontWeight: 600, cursor: 'pointer' }}>
            <Filter size={18} /> Lọc theo ngày
          </button>
          <button style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: '#10b981', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 700, cursor: 'pointer' }}>
            <Download size={18} /> Xuất Báo Cáo
          </button>
        </div>
      </div>

      <div style={{ background: 'rgba(30, 41, 59, 0.5)', backdropFilter: 'blur(10px)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)', overflow: 'hidden' }}>
        {/* Toolbar */}
        <div style={{ padding: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(15, 23, 42, 0.8)', padding: '10px 15px', borderRadius: '12px', width: '350px', border: '1px solid rgba(255,255,255,0.1)' }}>
            <Search size={18} color="#94a3b8" style={{ marginRight: '10px' }} />
            <input 
              type="text" 
              placeholder="Tìm theo mã HĐ, tên khách, sân..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ background: 'transparent', border: 'none', outline: 'none', color: 'white', width: '100%' }}
            />
          </div>
        </div>

        {/* Table */}
        <div style={{ overflowX: 'auto' }}>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
              <Loader2 className="animate-spin text-primary" size={40} />
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.02)' }}>
                  <th style={{ padding: '1.2rem 1.5rem', color: '#94a3b8', fontWeight: 700, fontSize: '0.85rem' }}>MÃ HĐ</th>
                  <th style={{ padding: '1.2rem 1.5rem', color: '#94a3b8', fontWeight: 700, fontSize: '0.85rem' }}>KHÁCH HÀNG</th>
                  <th style={{ padding: '1.2rem 1.5rem', color: '#94a3b8', fontWeight: 700, fontSize: '0.85rem' }}>THÔNG TIN SÂN</th>
                  <th style={{ padding: '1.2rem 1.5rem', color: '#94a3b8', fontWeight: 700, fontSize: '0.85rem' }}>THỜI GIAN ĐÁ</th>
                  <th style={{ padding: '1.2rem 1.5rem', color: '#94a3b8', fontWeight: 700, fontSize: '0.85rem' }}>TỔNG TIỀN</th>
                  <th style={{ padding: '1.2rem 1.5rem', color: '#94a3b8', fontWeight: 700, fontSize: '0.85rem' }}>TRẠNG THÁI</th>
                  <th style={{ padding: '1.2rem 1.5rem', color: '#94a3b8', fontWeight: 700, fontSize: '0.85rem' }}></th>
                </tr>
              </thead>
              <tbody>
                {filteredBookings.length > 0 ? (
                  filteredBookings.map((b) => (
                    <tr key={b.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'background 0.2s', cursor: 'pointer' }} onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,0.02)'} onMouseLeave={e => e.currentTarget.style.background='transparent'}>
                      <td style={{ padding: '1.2rem 1.5rem', color: 'white', fontWeight: 800 }}>#{b.id}</td>
                      <td style={{ padding: '1.2rem 1.5rem' }}>
                        <div style={{ color: 'white', fontWeight: 700 }}>{b.customerName || 'Khách vãng lai'}</div>
                        <div style={{ color: '#64748b', fontSize: '0.85rem', marginTop: '4px' }}>Tạo lúc: {formatDateTime(b.createdAt)}</div>
                      </td>
                      <td style={{ padding: '1.2rem 1.5rem' }}>
                        <div style={{ color: 'white', fontWeight: 700 }}>{b.sportFieldName}</div>
                        <div style={{ color: '#64748b', fontSize: '0.85rem', marginTop: '4px' }}>{b.facilityName}</div>
                      </td>
                      <td style={{ padding: '1.2rem 1.5rem' }}>
                        <div style={{ color: 'white', fontWeight: 700 }}>{formatDate(b.bookingDate)}</div>
                        <div style={{ color: '#10b981', fontSize: '0.85rem', fontWeight: 700, marginTop: '4px' }}>{b.startTime.substring(0, 5)} - {b.endTime.substring(0, 5)}</div>
                      </td>
                      <td style={{ padding: '1.2rem 1.5rem', color: '#3b82f6', fontWeight: 900, fontSize: '1.1rem' }}>
                        {formatPrice(b.totalPrice)}
                      </td>
                      <td style={{ padding: '1.2rem 1.5rem' }}>
                        <span style={{ display: 'inline-flex', padding: '4px 10px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', borderRadius: '100px', fontSize: '0.75rem', fontWeight: 800 }}>
                          ĐÃ THANH TOÁN
                        </span>
                      </td>
                      <td style={{ padding: '1.2rem 1.5rem', textAlign: 'right' }}>
                        <button style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: 'white', width: '36px', height: '36px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                          <Eye size={18} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '4rem', color: '#64748b' }}>
                      <FileText size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
                      <div>Không tìm thấy hóa đơn nào</div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default Invoices;
