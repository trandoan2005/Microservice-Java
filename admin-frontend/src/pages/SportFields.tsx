import React, { useEffect, useState } from 'react';
import { 
  Trophy, Target, Dumbbell, User, Plus, Search, 
  Loader2, Edit, Trash2, MapPin, ShieldCheck, 
  Waves, Zap, Building2, TrendingUp, Briefcase, CircleDot
} from 'lucide-react';
import api from '../utils/api';

interface SportField {
  id: number;
  name: string;
  facilityName: string;
  fieldTypeName: string;
  basePrice: number;
  managerId: number | null;
  managerName: string;
  status: string;
}

interface Facility { id: number; name: string; area: string; tier: string; }
interface FieldType { id: number; name: string; }
interface Staff { id: number; fullName: string; phone: string; position: string; }

const SportFields: React.FC = () => {
  const [fields, setFields] = useState<SportField[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [fieldTypes, setFieldTypes] = useState<FieldType[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Form states
  const [formName, setFormName] = useState('');
  const [formFacilityId, setFormFacilityId] = useState('');
  const [formFieldTypeId, setFormFieldTypeId] = useState('');
  const [formManagerId, setFormManagerId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [fRes, facRes, typeRes, staffRes] = await Promise.all([
        api.get('/fields'),
        api.get('/facilities'),
        api.get('/field-types'),
        api.get('/staff').catch(() => ({ data: [] }))
      ]);
      setFields(fRes.data || []);
      setFacilities(facRes.data || []);
      setFieldTypes(typeRes.data || []);
      setStaff(staffRes.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSportIcon = (typeName: string) => {
    const name = typeName.toLowerCase();
    if (name.includes('football')) return <Trophy className="text-emerald-400" size={24} />;
    if (name.includes('pickleball')) return <Target className="text-orange-400" size={24} />;
    if (name.includes('aquatic')) return <Waves className="text-sky-400" size={24} />;
    if (name.includes('tennis')) return <Zap className="text-yellow-400" size={24} />;
    if (name.includes('billiard') || name.includes('bia')) return <CircleDot className="text-rose-400" size={24} />;
    return <Dumbbell className="text-indigo-400" size={24} />;
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  const organizedData: {[facilityName: string]: {[sportType: string]: SportField[]}} = {};
  fields.forEach(field => {
    if (!organizedData[field.facilityName]) organizedData[field.facilityName] = {};
    if (!organizedData[field.facilityName][field.fieldTypeName]) organizedData[field.facilityName][field.fieldTypeName] = [];
    organizedData[field.facilityName][field.fieldTypeName].push(field);
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        name: formName,
        facilityId: Number(formFacilityId),
        fieldTypeId: Number(formFieldTypeId),
        managerId: formManagerId ? Number(formManagerId) : null
      };
      if (editingId) await api.put(`/fields/${editingId}`, payload);
      else await api.post('/fields', payload);
      closeModal();
      fetchData();
    } catch (error) {
      console.error('Error saving field:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const openModalForEdit = (f: SportField) => {
    setEditingId(f.id);
    setFormName(f.name);
    setFormFacilityId(facilities.find(fac => fac.name === f.facilityName)?.id.toString() || '');
    setFormFieldTypeId(fieldTypes.find(t => t.name === f.fieldTypeName)?.id.toString() || '');
    setFormManagerId(f.managerId?.toString() || '');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormName(''); setFormFacilityId(''); setFormFieldTypeId(''); setFormManagerId('');
  };

  return (
    <div className="animate-fadeIn">
      {/* VIP Stats Hub */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem', marginBottom: '4rem' }}>
         <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(99, 102, 241, 0.05))', borderColor: 'rgba(99, 102, 241, 0.3)' }}>
            <div style={{ width: '60px', height: '60px', borderRadius: '20px', background: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 20px rgba(99, 102, 241, 0.3)' }}>
               <Briefcase size={28} color="white" />
            </div>
            <div>
               <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Hồ sơ bãi sân</div>
               <div style={{ fontSize: '2rem', fontWeight: 900 }}>{fields.length} <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>UNIT</span></div>
            </div>
         </div>
         
         <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{ width: '60px', height: '60px', borderRadius: '20px', background: 'rgba(16, 185, 129, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981' }}>
               <TrendingUp size={28} />
            </div>
            <div>
               <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Operational Hubs</div>
               <div style={{ fontSize: '2rem', fontWeight: 900 }}>{facilities.length} <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>LOC</span></div>
            </div>
         </div>

         <button className="btn btn-primary animate-pulseGlow" style={{ height: 'auto', borderRadius: '32px' }} onClick={() => setIsModalOpen(true)}>
            <Plus size={32} /> <span style={{ fontSize: '1.2rem', fontWeight: 900 }}>KÍCH HOẠT SÂN MỚI</span>
         </button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '100px' }}>
          <Loader2 className="animate-spin text-primary mb-6" size={80} />
          <p style={{ fontWeight: 900, color: 'var(--color-text-muted)', letterSpacing: '5px' }}>SYNCHRONIZING SYSTEM...</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6rem' }}>
          {Object.entries(organizedData).map(([facilityName, sports]) => {
            const facInfo = facilities.find(f => f.name === facilityName);
            return (
              <div key={facilityName} className="animate-slideUp">
                {/* Complex Section Header */}
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '2rem', marginBottom: '3rem' }}>
                   <div style={{ width: '100px', height: '100px', borderRadius: '30px', background: 'var(--color-card)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--color-border)', boxShadow: '0 20px 40px rgba(0,0,0,0.3)' }}>
                      <Building2 size={50} color={facInfo?.tier === 'ELITE' ? 'var(--color-warning)' : 'white'} />
                   </div>
                   <div style={{ flex: 1, borderBottom: '2px solid var(--color-border)', paddingBottom: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.5rem' }}>
                         <span className="badge" style={{ background: facInfo?.tier === 'ELITE' ? 'linear-gradient(90deg, #f59e0b, #ef4444)' : 'var(--color-primary)', color: 'white' }}>{facInfo?.tier} LEVEL</span>
                         <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}><MapPin size={12} /> {facInfo?.area}</span>
                      </div>
                      <h2 style={{ fontSize: '3rem', fontWeight: 900, letterSpacing: '-2px', textTransform: 'uppercase' }}>{facilityName}</h2>
                   </div>
                </div>

                {/* Sports Segments */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4rem', paddingLeft: '4rem', borderLeft: '2px solid rgba(255,255,255,0.05)' }}>
                  {Object.entries(sports).map(([sportName, sportFields]) => (
                    <div key={sportName}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem' }}>
                        <div style={{ background: 'rgba(255,255,255,0.03)', padding: '10px', borderRadius: '15px' }}>
                          {getSportIcon(sportName)}
                        </div>
                        <h3 style={{ fontSize: '1.5rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '1px' }}>{sportName}</h3>
                        <div style={{ flex: 1, height: '1px', background: 'linear-gradient(90deg, rgba(255,255,255,0.1), transparent)' }}></div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
                        {sportFields.map(field => (
                          <div key={field.id} className="card" style={{ padding: '0', overflow: 'hidden' }}>
                             <div style={{ height: '6px', width: '100%', background: field.status === 'AVAILABLE' ? 'var(--color-success)' : 'var(--color-danger)' }}></div>
                             <div style={{ padding: '2rem' }}>
                               <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                                  <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--color-text-muted)' }}>MÃ SÂN: #{field.id}</span>
                                  <div style={{ textAlign: 'right' }}>
                                     <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Suất thuê</div>
                                     <div style={{ fontSize: '1.1rem', fontWeight: 900, color: 'var(--color-primary)' }}>{formatPrice(field.basePrice)}</div>
                                  </div>
                               </div>

                               <h4 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '2rem' }}>{field.name}</h4>

                               <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '20px', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem', border: '1px solid rgba(255,255,255,0.05)' }}>
                                  <div style={{ width: '45px', height: '45px', borderRadius: '50%', background: 'var(--color-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '1.2rem', color: 'var(--color-primary)' }}>
                                     {field.managerName?.[0] || '?' }
                                  </div>
                                  <div>
                                     <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Supervisor</div>
                                     <div style={{ fontSize: '0.9rem', fontWeight: 800 }}>{field.managerName || 'AI Pilot'}</div>
                                  </div>
                               </div>

                               <div style={{ display: 'flex', gap: '10px' }}>
                                  <button className="btn btn-secondary" style={{ flex: 2 }} onClick={() => openModalForEdit(field)}>CẤU HÌNH</button>
                                  <button className="btn btn-secondary" style={{ flex: 1, color: 'var(--color-danger)', borderColor: 'rgba(239, 68, 68, 0.2)' }} onClick={async () => { if(window.confirm('WIPE DATA?')) { await api.delete(`/fields/${field.id}`); fetchData(); } }}>
                                     <Trash2 size={18} />
                                  </button>
                               </div>
                             </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIP Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content animate-slideUp">
             <div style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))', padding: '3rem', borderRadius: '40px 40px 0 0' }}>
                <h2 style={{ fontSize: '2.5rem', fontWeight: 900, color: 'white', textTransform: 'uppercase', letterSpacing: '-1px' }}>
                   {editingId ? 'System Edit' : 'New Link Service'}
                </h2>
                <div className="badge" style={{ background: 'white', color: 'var(--color-primary)', marginTop: '1rem' }}>Secure Transaction</div>
             </div>
             
             <form onSubmit={handleSubmit} style={{ padding: '3rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <div>
                    <label className="form-label">Tên định danh (Unit Name)</label>
                    <input className="form-input" style={{ fontSize: '1.2rem', padding: '1.25rem' }} value={formName} onChange={e => setFormName(e.target.value)} required placeholder="VD: AeroCourt Pro A1" />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label className="form-label">Tổ hợp Complex</label>
                      <select className="form-input" value={formFacilityId} onChange={e => setFormFacilityId(e.target.value)} required>
                        <option value="">Chọn Complex</option>
                        {facilities.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="form-label">Phân khúc Sport</label>
                      <select className="form-input" value={formFieldTypeId} onChange={e => setFormFieldTypeId(e.target.value)} required>
                        <option value="">Chọn Bộ môn</option>
                        {fieldTypes.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                      </select>
                    </div>
                  </div>

                  <div>
                     <label className="form-label">Nhân sự Supervisor</label>
                     <select className="form-input" value={formManagerId} onChange={e => setFormManagerId(e.target.value)}>
                       <option value="">-- AI Allocation --</option>
                       {staff.map(s => <option key={s.id} value={s.id}>{s.fullName}</option>)}
                     </select>
                  </div>

                  <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                     <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={closeModal}>ABORT</button>
                     <button type="submit" className="btn btn-primary" style={{ flex: 2, height: '4rem' }} disabled={submitting}>
                       {submitting ? 'SYNCING...' : 'COMMIT CHANGES'}
                     </button>
                  </div>
                </div>
             </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SportFields;
