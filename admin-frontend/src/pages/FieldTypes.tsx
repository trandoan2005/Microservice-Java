import React, { useEffect, useState } from 'react';
import { Plus, Search, Loader2, Edit, Trash2, Package, Tag, Info, DollarSign } from 'lucide-react';
import api from '../utils/api';

interface FieldType {
  id: number;
  name: string;
  description: string;
  basePrice: number;
}

const FieldTypes: React.FC = () => {
  const [fieldTypes, setFieldTypes] = useState<FieldType[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formPrice, setFormPrice] = useState<number | ''>('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/field-types');
      setFieldTypes(res.data || []);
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
      const payload = { name: formName, description: formDesc, basePrice: Number(formPrice) };
      if (editingId) await api.put(`/field-types/${editingId}`, payload);
      else await api.post('/field-types', payload);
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
    setFormName(''); setFormDesc(''); setFormPrice('');
  };

  const filteredFieldTypes = fieldTypes.filter(f => f.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="animate-fadeIn">
      <div className="flex justify-between items-center mb-10">
        <div>
           <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.5rem' }}>
              <Package size={18} color="var(--color-primary)" />
              <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Phân loại kỹ thuật</span>
           </div>
           <h2 style={{ fontSize: '2.5rem', fontWeight: 900, letterSpacing: '-1px' }}>DANH MỤC MÔN</h2>
        </div>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={20} /> THÊM LOẠI HÌNH
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 350px', gap: '2rem', alignItems: 'start' }}>
         <div className="card" style={{ padding: '0' }}>
            {loading ? <div style={{ padding: '100px', textAlign: 'center' }}><Loader2 className="animate-spin text-primary" size={60} /></div> : (
              <table className="table">
                <thead>
                  <tr>
                    <th style={{ paddingLeft: '2.5rem' }}>DỊCH VỤ</th>
                    <th>THÔNG SỐ</th>
                    <th>GIÁ CƠ BẢN</th>
                    <th style={{ textAlign: 'center', paddingRight: '2.5rem' }}>TÁC VỤ</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFieldTypes.map((t, idx) => (
                    <tr key={t.id} className="animate-slideUp" style={{ animationDelay: `${idx * 0.05}s` }}>
                      <td style={{ paddingLeft: '2.5rem' }}>
                         <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>{t.name}</div>
                         <div style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', fontWeight: 800 }}>MODULE-ID: #LT{t.id}</div>
                      </td>
                      <td style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', maxWidth: '280px' }}>{t.description}</td>
                      <td style={{ fontWeight: 900, color: 'var(--color-secondary)' }}>{t.basePrice?.toLocaleString()} ₫</td>
                      <td style={{ textAlign: 'center', paddingRight: '2.5rem' }}>
                         <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                            <button className="btn btn-secondary" style={{ width: '40px', padding: 0, justifyContent: 'center' }} onClick={() => { setEditingId(t.id); setFormName(t.name); setFormDesc(t.description); setFormPrice(t.basePrice); setIsModalOpen(true); }}><Edit size={16} /></button>
                            <button className="btn btn-secondary" style={{ width: '40px', padding: 0, justifyContent: 'center', color: 'var(--color-danger)' }}><Trash2 size={16} /></button>
                         </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
         </div>

         <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="card" style={{ padding: '1.5rem' }}>
               <label style={{ fontSize: '0.65rem', fontWeight: 900, color: 'var(--color-primary)', display: 'block', marginBottom: '1rem' }}>TRUY XUẤT NHANH</label>
               <div className="header-search" style={{ width: '100%', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--color-border)' }}>
                  <Search size={18} />
                  <input placeholder="Tên môn thể thao..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} style={{ padding: '10px' }} />
               </div>
            </div>

            <div className="card" style={{ padding: '2rem', border: '1px solid rgba(99, 102, 241, 0.2)', background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.05), rgba(0,0,0,0))' }}>
               <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}>
                  <Info size={20} color="var(--color-primary)" />
                  <span style={{ fontWeight: 900, fontSize: '0.9rem' }}>VẬN HÀNH GIÁ</span>
               </div>
               <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', lineHeight: '1.8' }}>
                  Hệ thống sử dụng <b>Đơn giá cơ bản</b> làm mốc. Bạn có thể thiết lập thêm các hệ số nhân cho giờ cao điểm hoặc khách hàng thân thiết trong phần Cài đặt nâng cao.
               </p>
            </div>
         </div>
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
           <div className="modal-content" style={{ width: '500px', padding: '0', overflow: 'hidden' }}>
              <div style={{ padding: '2.5rem', background: 'var(--color-primary)', color: 'white' }}>
                 <h3 style={{ fontSize: '1.5rem', fontWeight: 900 }}>{editingId ? 'CẬP NHẬT MÔN' : 'THÊM MÔN THỂ THAO'}</h3>
              </div>
              <form onSubmit={handleSubmit} style={{ padding: '2.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                 <div className="form-group">
                    <label className="form-label">Tên môn / Loại dịch vụ</label>
                    <input className="form-input" value={formName} onChange={e => setFormName(e.target.value)} required />
                 </div>
                 <div className="form-group">
                    <label className="form-label">Thông số dịch vụ</label>
                    <textarea className="form-input" style={{ minHeight: '100px' }} value={formDesc} onChange={e => setFormDesc(e.target.value)} />
                 </div>
                 <div className="form-group">
                    <label className="form-label">Giá cơ bản (VNĐ/H)</label>
                    <div style={{ position: 'relative' }}>
                       <DollarSign size={18} style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }} />
                       <input type="number" className="form-input" style={{ paddingLeft: '45px', fontSize: '1.2rem', fontWeight: 900, color: 'var(--color-secondary)' }} value={formPrice} onChange={e => setFormPrice(Number(e.target.value))} required />
                    </div>
                 </div>
                 <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                    <button type="button" className="btn btn-secondary" onClick={closeModal} style={{ flex: 1 }}>BỎ QUA</button>
                    <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>{submitting ? 'ĐANG XỬ LÝ...' : 'LƯU THÔNG TIN'}</button>
                 </div>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default FieldTypes;
