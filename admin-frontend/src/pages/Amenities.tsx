import React, { useEffect, useState } from 'react';
import { Plus, Search, Loader2, Edit, Trash2, Heart, Box, ShieldCheck } from 'lucide-react';
import api from '../utils/api';

interface Amenity {
  id: number;
  name: string;
}

const Amenities: React.FC = () => {
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formName, setFormName] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/amenities');
      setAmenities(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
       console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingId) await api.put(`/amenities/${editingId}`, { name: formName });
      else await api.post('/amenities', { name: formName });
      closeModal();
      fetchData();
    } catch (error) {
       console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormName('');
  };

  const filteredAmenities = amenities.filter(f => f.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="animate-fadeIn">
      <div className="flex justify-between items-center mb-8">
        <div>
           <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.5rem' }}>
              <Heart size={18} color="var(--color-primary)" fill="var(--color-primary)" />
              <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Dịch vụ bổ trợ</span>
           </div>
           <h2 style={{ fontSize: '2.5rem', fontWeight: 900, letterSpacing: '-1px' }}>QUẢN LÝ TIỆN ÍCH</h2>
        </div>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={20} /> THÊM TIỆN ÍCH
        </button>
      </div>

      {loading ? (
        <div style={{ padding: '100px', textAlign: 'center' }}><Loader2 className="animate-spin text-primary" size={60} /></div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
           {filteredAmenities.map((am, idx) => (
             <div key={am.id} className="card animate-slideUp" style={{ animationDelay: `${idx * 0.05}s`, padding: '1.5rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                   <div style={{ padding: '10px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px' }}><ShieldCheck size={20} color="var(--color-secondary)" /></div>
                   <span style={{ fontWeight: 800, fontSize: '1.1rem' }}>{am.name}</span>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                   <button className="btn btn-secondary" style={{ width: '44px', padding: 0, justifyContent: 'center' }} onClick={() => { setEditingId(am.id); setFormName(am.name); setIsModalOpen(true); }}>
                      <Edit size={16} />
                   </button>
                   <button className="btn btn-secondary" style={{ width: '44px', padding: 0, justifyContent: 'center', color: '#ef4444' }}>
                      <Trash2 size={16} />
                   </button>
                </div>
             </div>
           ))}
        </div>
      )}

      {isModalOpen && (
        <div className="modal-overlay">
           <div className="modal-content" style={{ width: '450px' }}>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '2rem' }}>{editingId ? 'CẬP NHẬT TIỆN ÍCH' : 'TIỆN ÍCH MỚI'}</h3>
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                 <div className="form-group">
                    <label className="form-label">Tên tiện ích</label>
                    <input className="form-input" value={formName} onChange={e => setFormName(e.target.value)} placeholder="VD: Sauna, Buffet..." required />
                 </div>
                 <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                    <button type="button" className="btn btn-secondary" onClick={closeModal} style={{ flex: 1 }}>HỦY</button>
                    <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>{submitting ? 'ĐANG LƯU...' : 'XÁC NHẬN'}</button>
                 </div>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default Amenities;
