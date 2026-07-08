import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Search, ChevronDown, List, LayoutGrid, Loader2 } from 'lucide-react';
import api from '../utils/api';
import { motion } from 'framer-motion';

interface Facility {
  id: number;
  name: string;
  address: string;
  area: string;
  tier: string;
  phoneContact: string;
  openTime: string;
  closeTime: string;
  latitude: number;
  longitude: number;
  distance?: number;
}

const SPORT_TYPES = [
  { id: 'all', label: 'Tất cả', icon: '🏟️' },
  { id: 'football', label: 'Bóng đá', icon: '⚽' },
  { id: 'volleyball', label: 'Bóng chuyền', icon: '🏐' },
  { id: 'basketball', label: 'Bóng rổ', icon: '🏀' },
  { id: 'table_tennis', label: 'Bóng bàn', icon: '🏓' },
  { id: 'tennis', label: 'Quần vợt (Tennis)', icon: '🎾' },
  { id: 'badminton', label: 'Cầu lông', icon: '🏸' },
  { id: 'pickleball', label: 'Pickleball', icon: '🏓' },
  { id: 'other', label: 'Khác', icon: '🏅' },
];

const Complexes: React.FC = () => {
  const [complexes, setComplexes] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSport, setSelectedSport] = useState('all');
  const [selectedArea, setSelectedArea] = useState('all');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  const [fields, setFields] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [facRes, fieldRes] = await Promise.all([
          api.get('/facilities'),
          api.get('/fields')
        ]);
        setComplexes(facRes.data);
        setFields(fieldRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const displayedComplexes = complexes.filter(c => {
    if (searchTerm && !c.name.toLowerCase().includes(searchTerm.toLowerCase()) && !c.address.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }
    
    // Lọc theo loại sân
    if (selectedSport !== 'all') {
      const sportObj = SPORT_TYPES.find(s => s.id === selectedSport);
      if (sportObj) {
        // Kiểm tra xem cơ sở này có bất kỳ sân nào thuộc loại môn này không
        const hasSport = fields.some(f => 
          f.facilityName === c.name && 
          f.fieldTypeName && f.fieldTypeName.toLowerCase().includes(sportObj.label.toLowerCase())
        );
        if (!hasSport) return false;
      }
    }
    
    // Lọc theo area (nếu có mapping, tạm thời giữ nguyên)
    return true;
  });

  return (
    <div style={{ background: '#f8fafc', minHeight: '100vh', paddingBottom: '60px' }}>
      {/* Top Search Bar */}
      <div style={{ background: '#064e3b', padding: '15px 0' }}>
        <div className="container">
          <div style={{ 
            background: 'rgba(255,255,255,0.1)', 
            padding: '10px', 
            borderRadius: '12px', 
            display: 'flex', 
            gap: '10px',
            alignItems: 'center'
          }}>
            <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center' }}>
              <div style={{ position: 'absolute', left: '15px', color: '#94a3b8' }}>
                <Search size={18} />
              </div>
              <input 
                type="text" 
                placeholder="Tên sân, khu vực..." 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                style={{ 
                  width: '100%', 
                  padding: '12px 15px 12px 45px', 
                  borderRadius: '8px', 
                  border: 'none', 
                  background: 'rgba(255,255,255,0.2)', 
                  color: 'white',
                  outline: 'none',
                  fontSize: '0.9rem'
                }}
              />
            </div>
            
            <div style={{ width: '200px', position: 'relative' }}>
              <div style={{ position: 'absolute', left: '15px', top: '12px' }}>⚽</div>
              <select 
                value={selectedSport}
                onChange={e => setSelectedSport(e.target.value)}
                style={{ 
                  width: '100%', 
                  padding: '12px 35px', 
                  borderRadius: '8px', 
                  border: 'none', 
                  background: 'rgba(255,255,255,0.2)', 
                  color: 'white',
                  outline: 'none',
                  appearance: 'none',
                  fontSize: '0.9rem',
                  cursor: 'pointer'
                }}
              >
                {SPORT_TYPES.map(type => (
                  <option key={type.id} value={type.id} style={{ color: 'black' }}>{type.label}</option>
                ))}
              </select>
              <ChevronDown size={16} style={{ position: 'absolute', right: '15px', top: '14px', color: 'white', pointerEvents: 'none' }} />
            </div>

            <div style={{ width: '250px', position: 'relative' }}>
              <select 
                value={selectedArea}
                onChange={e => setSelectedArea(e.target.value)}
                style={{ 
                  width: '100%', 
                  padding: '12px 15px', 
                  borderRadius: '8px', 
                  border: 'none', 
                  background: 'rgba(255,255,255,0.2)', 
                  color: 'white',
                  outline: 'none',
                  appearance: 'none',
                  fontSize: '0.9rem',
                  cursor: 'pointer'
                }}
              >
                <option value="all" style={{ color: 'black' }}>Tất cả tỉnh thành</option>
                <option value="hcm" style={{ color: 'black' }}>TP. Hồ Chí Minh</option>
              </select>
              <ChevronDown size={16} style={{ position: 'absolute', right: '15px', top: '14px', color: 'white', pointerEvents: 'none' }} />
            </div>

            <button style={{ 
              background: 'var(--secondary)', 
              color: 'white', 
              border: 'none', 
              padding: '12px 24px', 
              borderRadius: '8px', 
              fontWeight: 700, 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px',
              cursor: 'pointer'
            }}>
              <Search size={18} /> Tìm ngay
            </button>
          </div>
        </div>
      </div>
      
      {/* Wave shape below header */}
      <div style={{ height: '40px', background: '#064e3b', borderBottomLeftRadius: '50% 100%', borderBottomRightRadius: '50% 100%', marginBottom: '40px' }}></div>

      <div className="container" style={{ display: 'flex', gap: '30px' }}>
        {/* Sidebar */}
        <div style={{ width: '250px', flexShrink: 0 }}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '20px', boxShadow: '0 4px 6px rgba(0,0,0,0.02)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 800, margin: 0 }}>Loại sân</h3>
              <button 
                onClick={() => setSelectedSport('all')}
                style={{ background: 'none', border: 'none', color: 'var(--secondary)', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}
              >
                Xóa lọc
              </button>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              {SPORT_TYPES.map(type => (
                <button
                  key={type.id}
                  onClick={() => setSelectedSport(type.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 15px',
                    borderRadius: '8px',
                    border: 'none',
                    background: selectedSport === type.id ? '#ecfdf5' : 'transparent',
                    color: selectedSport === type.id ? '#047857' : '#475569',
                    fontWeight: selectedSport === type.id ? 700 : 500,
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.2s'
                  }}
                >
                  <span>{type.icon}</span>
                  {type.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div style={{ flex: 1 }}>
          <div style={{ 
            background: 'white', 
            borderRadius: '16px', 
            padding: '15px 20px', 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: '20px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.02)'
          }}>
            <div style={{ fontWeight: 700, color: '#1e293b' }}>
              {displayedComplexes.length} cơ sở · Trang 1/1
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button 
                onClick={() => setViewMode('list')}
                style={{ 
                  background: viewMode === 'list' ? 'var(--secondary)' : '#f1f5f9', 
                  color: viewMode === 'list' ? 'white' : '#64748b', 
                  border: 'none', 
                  padding: '8px', 
                  borderRadius: '8px', 
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <List size={20} />
              </button>
              <button 
                onClick={() => setViewMode('grid')}
                style={{ 
                  background: viewMode === 'grid' ? 'var(--secondary)' : '#f1f5f9', 
                  color: viewMode === 'grid' ? 'white' : '#64748b', 
                  border: 'none', 
                  padding: '8px', 
                  borderRadius: '8px', 
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <LayoutGrid size={20} />
              </button>
            </div>
          </div>

          {loading ? (
            <div style={{ padding: '100px', textAlign: 'center' }}><Loader2 className="animate-spin text-primary" size={50} /></div>
          ) : displayedComplexes.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '100px 20px', background: 'white', borderRadius: '16px', boxShadow: '0 4px 6px rgba(0,0,0,0.02)' }}>
               <span style={{ fontSize: '3rem', opacity: 0.5 }}>🏟️</span>
               <h3 style={{ marginTop: '20px', color: '#1e293b', fontSize: '1.2rem' }}>Không tìm thấy cơ sở nào</h3>
               <p style={{ color: '#64748b', marginTop: '10px' }}>Hiện tại chưa có sân thuộc bộ môn này trên hệ thống. Bạn có thể thêm dữ liệu sân bên trang Quản trị.</p>
            </div>
          ) : viewMode === 'list' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {displayedComplexes.map((c, idx) => (
                <motion.div 
                  key={c.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  style={{ 
                    background: 'white', 
                    borderRadius: '16px', 
                    padding: '20px', 
                    display: 'flex', 
                    alignItems: 'center',
                    gap: '20px',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.02)',
                    border: '1px solid #f1f5f9'
                  }}
                >
                  <div style={{ 
                    width: '120px', 
                    height: '90px', 
                    borderRadius: '12px', 
                    background: '#f1f5f9', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    <span style={{ fontSize: '2rem', opacity: 0.2 }}>🏟️</span>
                  </div>
                  
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                      <span style={{ fontSize: '1.2rem' }}>⚽</span>
                      <h4 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, color: '#1e293b' }}>{c.name}</h4>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#64748b', fontSize: '0.9rem' }}>
                      <MapPin size={16} color="var(--secondary)" /> {c.address}
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '15px' }}>
                    <div style={{ fontWeight: 700, color: 'var(--secondary)' }}>Nhiều sân</div>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <Link 
                        to={`/complexes/${c.id}`} 
                        style={{ 
                          padding: '8px 16px', 
                          borderRadius: '8px', 
                          border: '1px solid var(--secondary)', 
                          color: 'var(--secondary)', 
                          fontWeight: 700, 
                          textDecoration: 'none',
                          fontSize: '0.9rem'
                        }}
                      >
                        Chi tiết
                      </Link>
                      <Link 
                        to={`/complexes/${c.id}`} 
                        style={{ 
                          padding: '8px 16px', 
                          borderRadius: '8px', 
                          background: 'var(--secondary)', 
                          color: 'white', 
                          fontWeight: 700, 
                          textDecoration: 'none',
                          fontSize: '0.9rem'
                        }}
                      >
                        Đặt sân
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
              {displayedComplexes.map((c, idx) => (
                <motion.div 
                  key={c.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  style={{ 
                    background: 'white', 
                    borderRadius: '16px', 
                    overflow: 'hidden',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.02)',
                    border: '1px solid #f1f5f9'
                  }}
                >
                  <div style={{ height: '160px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontSize: '3rem', opacity: 0.2 }}>🏟️</span>
                  </div>
                  <div style={{ padding: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                      <span style={{ fontSize: '1.2rem' }}>⚽</span>
                      <h4 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, color: '#1e293b' }}>{c.name}</h4>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '5px', color: '#64748b', fontSize: '0.9rem', marginBottom: '20px' }}>
                      <MapPin size={16} color="var(--secondary)" style={{ flexShrink: 0, marginTop: '2px' }} /> {c.address}
                    </div>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <Link 
                        to={`/complexes/${c.id}`} 
                        style={{ 
                          flex: 1,
                          textAlign: 'center',
                          padding: '8px 16px', 
                          borderRadius: '8px', 
                          border: '1px solid var(--secondary)', 
                          color: 'var(--secondary)', 
                          fontWeight: 700, 
                          textDecoration: 'none',
                          fontSize: '0.9rem'
                        }}
                      >
                        Chi tiết
                      </Link>
                      <Link 
                        to={`/complexes/${c.id}`} 
                        style={{ 
                          flex: 1,
                          textAlign: 'center',
                          padding: '8px 16px', 
                          borderRadius: '8px', 
                          background: 'var(--secondary)', 
                          color: 'white', 
                          fontWeight: 700, 
                          textDecoration: 'none',
                          fontSize: '0.9rem'
                        }}
                      >
                        Đặt sân
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Complexes;
