import React, { useEffect, useState } from 'react';
import { Plus, Search, Loader2, Edit, Trash2, MapPin, Phone, Clock, Building, ShieldCheck, ChevronRight } from 'lucide-react';
import api from '../utils/api';

interface Facility {
  id: number;
  name: string;
  address: string;
  phoneContact: string;
  openTime: string;
  closeTime: string;
  status: string;
  tier: string;
  latitude: number | null;
  longitude: number | null;
}

const Facilities: React.FC = () => {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Form states
  const [formName, setFormName] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formOpenTime, setFormOpenTime] = useState('06:00');
  const [formCloseTime, setFormCloseTime] = useState('22:00');
  const [formLat, setFormLat] = useState<string>('');
  const [formLng, setFormLng] = useState<string>('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/facilities');
      setFacilities(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        name: formName,
        address: formAddress,
        phoneContact: formPhone,
        openTime: formOpenTime.length === 5 ? formOpenTime + ':00' : formOpenTime,
        closeTime: formCloseTime.length === 5 ? formCloseTime + ':00' : formCloseTime,
        status: 'ACTIVE',
        latitude: formLat ? parseFloat(formLat) : null,
        longitude: formLng ? parseFloat(formLng) : null
      };

      if (editingId) {
        await api.put(`/facilities/${editingId}`, payload);
      } else {
        await api.post('/facilities', payload);
      }
      
      closeModal();
      fetchData();
    } catch (error) {
      console.error('Error saving facility:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const openModalForEdit = (fac: Facility) => {
    setEditingId(fac.id);
    setFormName(fac.name);
    setFormAddress(fac.address);
    setFormPhone(fac.phoneContact || '');
    setFormOpenTime(fac.openTime?.substring(0, 5) || '06:00');
    setFormCloseTime(fac.closeTime?.substring(0, 5) || '22:00');
    setFormLat(fac.latitude?.toString() || '');
    setFormLng(fac.longitude?.toString() || '');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormName(''); setFormAddress(''); setFormPhone('');
    setFormOpenTime('06:00'); setFormCloseTime('22:00');
    setFormLat(''); setFormLng('');
  };

  const filteredFacilities = facilities.filter(f => 
    f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="animate-fadeIn">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
           <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.5rem' }}>
              <Building size={18} color="var(--color-primary)" />
              <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Hệ thống mạng lưới</span>
           </div>
           <h2 style={{ fontSize: '2.5rem', fontWeight: 900, letterSpacing: '-1px' }}>DANH SÁCH CHI NHÁNH</h2>
        </div>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={20} /> THÊM CƠ SỞ MỚI
        </button>
      </div>

      {loading ? (
        <div style={{ padding: '100px', textAlign: 'center' }}><Loader2 className="animate-spin text-primary" size={60} /></div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '2rem' }}>
          {filteredFacilities.map((fac, idx) => (
            <div key={fac.id} className="card animate-slideUp" style={{ animationDelay: `${idx * 0.1}s`, padding: '2rem' }}>
               <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                  <div style={{ background: 'rgba(99, 102, 241, 0.1)', padding: '12px', borderRadius: '15px' }}>
                    <Building color="var(--color-primary)" size={24} />
                  </div>
                  <div style={{ textAlign: 'right' }}>
                     <span style={{ fontSize: '0.65rem', fontWeight: 900, color: '#10b981', background: 'rgba(16, 185, 129, 0.1)', padding: '4px 10px', borderRadius: '100px' }}>VIP {fac.tier}</span>
                  </div>
               </div>

               <h3 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '0.5rem' }}>{fac.name}</h3>
               <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.5rem' }}>
                  <MapPin size={16} /> {fac.address}
               </p>

               <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1.5rem', borderRadius: '24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
                  <div>
                     <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--color-text-muted)' }}>MỞ CỬA</div>
                     <div style={{ fontWeight: 800 }}>{fac.openTime?.substring(0, 5)}</div>
                  </div>
                  <div>
                     <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--color-text-muted)' }}>ĐÓNG CỬA</div>
                     <div style={{ fontWeight: 800 }}>{fac.closeTime?.substring(0, 5)}</div>
                  </div>
                  <div style={{ gridColumn: 'span 2' }}>
                     <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--color-text-muted)' }}>HOTLINE</div>
                     <div style={{ fontWeight: 800, color: 'var(--color-secondary)' }}>{fac.phoneContact}</div>
                  </div>
               </div>

               <div style={{ display: 'flex', gap: '10px' }}>
                  <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => openModalForEdit(fac)}>CÀI ĐẶT</button>
                  <button className="btn btn-secondary" style={{ width: '54px', padding: 0, justifyContent: 'center' }} onClick={() => openModalForEdit(fac)}>
                     <Edit size={18} />
                  </button>
               </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="modal-overlay">
           <div className="modal-content" style={{ width: '500px' }}>
              <h3 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '2rem' }}>{editingId ? 'CẬP NHẬT CƠ SỞ' : 'CHI NHÁNH MỚI'}</h3>
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                 <div className="form-group">
                    <label className="form-label">Tên tổ hợp</label>
                    <input className="form-input" value={formName} onChange={e => setFormName(e.target.value)} required />
                 </div>
                 <div className="form-group">
                    <label className="form-label">Địa chỉ</label>
                    <input className="form-input" value={formAddress} onChange={e => setFormAddress(e.target.value)} required />
                 </div>
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                       <label className="form-label">Giờ mở</label>
                       <input type="time" className="form-input" value={formOpenTime} onChange={e => setFormOpenTime(e.target.value)} required />
                    </div>
                    <div className="form-group">
                       <label className="form-label">Giờ đóng</label>
                       <input type="time" className="form-input" value={formCloseTime} onChange={e => setFormCloseTime(e.target.value)} required />
                    </div>
                 </div>
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                       <label className="form-label">Vĩ độ (Latitude)</label>
                       <input type="number" step="any" className="form-input" value={formLat} onChange={e => setFormLat(e.target.value)} placeholder="10.8231" />
                    </div>
                    <div className="form-group">
                       <label className="form-label">Kinh độ (Longitude)</label>
                       <input type="number" step="any" className="form-input" value={formLng} onChange={e => setFormLng(e.target.value)} placeholder="106.6297" />
                    </div>
                 </div>
                 <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                    <button type="button" className="btn btn-secondary" onClick={closeModal} style={{ flex: 1 }}>HỦY</button>
                    <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>THIẾT LẬP NGAY</button>
                 </div>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default Facilities;
