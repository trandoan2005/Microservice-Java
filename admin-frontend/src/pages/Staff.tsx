import React, { useEffect, useState } from 'react';
import { Plus, Search, Loader2, Edit, Trash2, UserCheck, UserX, Smartphone, Briefcase, Building } from 'lucide-react';
import api from '../utils/api';

interface Staff {
  id: number;
  fullName: string;
  phone: string;
  position: string;
  status: string; // WORKING, OFF
  facilityId: number;
  facilityName: string;
}

interface Facility {
  id: number;
  name: string;
}

const StaffPage: React.FC = () => {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Form states
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formPosition, setFormPosition] = useState('');
  const [formStatus, setFormStatus] = useState('WORKING');
  const [formFacilityId, setFormFacilityId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [staffRes, facRes] = await Promise.all([
        api.get('/staff'),
        api.get('/facilities')
      ]);
      setStaff(staffRes.data);
      setFacilities(facRes.data);
    } catch (error) {
      console.error('Error fetching staff data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        fullName: formName,
        phone: formPhone,
        position: formPosition,
        status: formStatus,
        facilityId: Number(formFacilityId)
      };

      if (editingId) {
        await api.put(`/staff/${editingId}`, payload);
      } else {
        await api.post('/staff', payload);
      }
      closeModal();
      fetchData();
    } catch (error) {
      console.error('Error saving staff:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const openModalForEdit = (s: Staff) => {
    setEditingId(s.id);
    setFormName(s.fullName);
    setFormPhone(s.phone || '');
    setFormPosition(s.position || '');
    setFormStatus(s.status);
    setFormFacilityId(s.facilityId?.toString() || '');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Xóa nhân viên này?')) {
      await api.delete(`/staff/${id}`);
      fetchData();
    }
  };

  const filteredStaff = staff.filter(s => 
    s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.position.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="animate-fadeIn">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-extrabold">Đội Ngũ Nhân Sự</h2>
          <p className="text-muted text-sm">Quản lý nhân viên, nhiệm vụ và trạng thái làm việc tại từng chi nhánh.</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditingId(null); setFormName(''); setFormPhone(''); setFormPosition(''); setFormStatus('WORKING'); setFormFacilityId(''); setIsModalOpen(true); }}>
          <Plus size={18} /> Thêm Nhân Viên
        </button>
      </div>

      <div className="card mb-6" style={{ padding: '1rem' }}>
        <div className="form-group box-input" style={{ width: '350px', marginBottom: 0 }}>
          <Search className="input-icon" size={18} />
          <input type="text" className="form-input with-icon" placeholder="Tìm tên nhân viên, chức vụ..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
      </div>

      {loading ? <div className="flex justify-center p-20"><Loader2 className="animate-spin text-primary" size={48} /></div> : (
        <div className="fields-grid animate-slideUp">
          {filteredStaff.map(s => (
            <div key={s.id} className="field-card" style={{ borderLeft: `4px solid ${s.status === 'WORKING' ? 'var(--color-success)' : 'var(--color-text-muted)'}` }}>
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-lg">{s.fullName}</h3>
                  <div className="flex items-center gap-2 text-xs font-semibold text-muted mb-3">
                    <Briefcase size={12} /> {s.position.toUpperCase()}
                  </div>
                </div>
                <div className={`badge ${s.status === 'WORKING' ? 'badge-success' : 'badge-danger'}`}>
                  {s.status === 'WORKING' ? <UserCheck size={14} className="mr-1" /> : <UserX size={14} className="mr-1" />}
                  {s.status === 'WORKING' ? 'ĐANG LÀM' : 'ĐANG OFF'}
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2"><Smartphone size={14} className="text-primary" /> {s.phone || 'N/A'}</div>
                <div className="flex items-center gap-2"><Building size={14} className="text-primary" /> {s.facilityName}</div>
              </div>

              <div className="field-card-actions pt-4 mt-4 border-t border-border">
                <button className="btn btn-secondary w-full" onClick={() => openModalForEdit(s)}><Edit size={16} /> Sửa</button>
                <button className="btn btn-secondary text-danger" onClick={() => handleDelete(s.id)}><Trash2 size={16} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '400px' }}>
            <div className="modal-header"><h3>{editingId ? 'Cập nhật nhân viên' : 'Thêm nhân viên mới'}</h3></div>
            <form onSubmit={handleSubmit} className="modal-body space-y-4">
              <div className="form-group"><label className="form-label">Họ và tên</label><input className="form-input" value={formName} onChange={e => setFormName(e.target.value)} required /></div>
              <div className="form-group"><label className="form-label">Số điện thoại</label><input className="form-input" value={formPhone} onChange={e => setFormPhone(e.target.value)} /></div>
              <div className="form-group"><label className="form-label">Chức vụ</label><input className="form-input" value={formPosition} onChange={e => setFormPosition(e.target.value)} placeholder="VD: Lễ tân, Bảo vệ..." /></div>
              <div className="form-group"><label className="form-label">Trạng thái</label><select className="form-input" value={formStatus} onChange={e => setFormStatus(e.target.value)}><option value="WORKING">Đang làm việc</option><option value="OFF">Đang nghỉ</option></select></div>
              <div className="form-group">
                <label className="form-label">Làm việc tại</label>
                <select className="form-input" value={formFacilityId} onChange={e => setFormFacilityId(e.target.value)} required>
                  <option value="">Chọn chi nhánh...</option>
                  {facilities.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select>
              </div>
              <div className="modal-footer"><button type="button" className="btn btn-secondary" onClick={closeModal}>Hủy</button><button className="btn btn-primary">{submitting ? '...' : 'Lưu lại'}</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StaffPage;
