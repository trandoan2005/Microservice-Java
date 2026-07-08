import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../utils/api';
import { Search, MapPin, Loader2, Navigation, X } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Facility {
  id: number;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
}

const SPORT_TYPES = [
  { id: 'all', label: 'Tất cả' },
  { id: 'pickleball', label: 'Pickleball' },
  { id: 'football', label: 'Bóng đá' },
  { id: 'badminton', label: 'Cầu lông' },
  { id: 'tennis', label: 'Quần vợt (Tennis)' },
  { id: 'basketball', label: 'Bóng rổ' },
];

const ChangeView: React.FC<{ center: [number, number]; zoom?: number }> = ({ center, zoom = 13 }) => {
  const map = useMap();
  useEffect(() => {
      if (center) {
          map.setView(center, zoom);
      }
  }, [center, map, zoom]);
  return null;
};

const MapPage: React.FC = () => {
  const [complexes, setComplexes] = useState<Facility[]>([]);
  const [fields, setFields] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSport, setSelectedSport] = useState('all');
  const [activeFacilityId, setActiveFacilityId] = useState<number | null>(null);
  
  const mapCenter: [number, number] = [10.762622, 106.660172]; // Default to HCM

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
    
    if (selectedSport !== 'all') {
      const sportObj = SPORT_TYPES.find(s => s.id === selectedSport);
      if (sportObj) {
        const hasSport = fields.some(f => 
          f.facilityName === c.name && 
          f.fieldTypeName && f.fieldTypeName.toLowerCase().includes(sportObj.label.toLowerCase())
        );
        if (!hasSport) return false;
      }
    }
    return true;
  });

  const createFacilityIcon = (isActive: boolean) => {
    return L.divIcon({
        html: `
            <div style="
                display: flex; 
                align-items: center; 
                justify-content: center; 
                width: ${isActive ? '40px' : '32px'}; 
                height: ${isActive ? '40px' : '32px'}; 
                background: ${isActive ? 'var(--secondary)' : 'white'}; 
                color: ${isActive ? 'white' : 'var(--secondary)'};
                border-radius: 50%; 
                border: 2px solid var(--secondary); 
                box-shadow: 0 4px 10px rgba(0,0,0,0.2);
                transition: all 0.2s;
                font-weight: bold;
                font-size: ${isActive ? '18px' : '14px'};
            ">
                ${isActive ? '📍' : '🏟️'}
            </div>
        `,
        className: 'facility-map-marker',
        iconSize: isActive ? [40, 40] : [32, 32],
        iconAnchor: isActive ? [20, 20] : [16, 16]
    });
  };

  return (
    <div style={{ position: 'relative', height: 'calc(100vh - 70px)', width: '100%', overflow: 'hidden', background: '#e2e8f0' }}>
      
      {/* Map Background */}
      <MapContainer
          center={mapCenter}
          zoom={12}
          style={{ height: '100%', width: '100%', zIndex: 1 }}
          zoomControl={false}
      >
          <ZoomControl position="bottomright" />
          <TileLayer
              attribution='&copy; OpenStreetMap contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {displayedComplexes.map(facility => (
              facility.latitude && facility.longitude && (
                  <Marker 
                      key={facility.id} 
                      position={[facility.latitude, facility.longitude]} 
                      icon={createFacilityIcon(activeFacilityId === facility.id)}
                      eventHandlers={{
                        click: () => setActiveFacilityId(facility.id)
                      }}
                  >
                  </Marker>
              )
          ))}
      </MapContainer>

      {/* Floating Header (Search & Filters) */}
      <div style={{ position: 'absolute', top: '20px', left: '0', right: '0', zIndex: 10, display: 'flex', justifyContent: 'center', pointerEvents: 'none' }}>
        <div style={{ background: 'white', padding: '10px 20px', borderRadius: '100px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', display: 'flex', alignItems: 'center', gap: '15px', pointerEvents: 'auto', flexWrap: 'wrap', justifyContent: 'center', maxWidth: '90%' }}>
           <div style={{ display: 'flex', alignItems: 'center', background: '#f1f5f9', padding: '8px 15px', borderRadius: '100px', minWidth: '250px' }}>
              <Search size={16} color="#64748b" />
              <input 
                type="text" 
                placeholder="Tìm cơ sở theo tên, quận, thành phố..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                style={{ border: 'none', background: 'transparent', outline: 'none', paddingLeft: '10px', fontSize: '0.9rem', width: '100%' }}
              />
              {searchTerm && <X size={16} color="#64748b" style={{ cursor: 'pointer' }} onClick={() => setSearchTerm('')} />}
           </div>
           
           <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
             {SPORT_TYPES.map(type => {
               const isActive = selectedSport === type.id;
               return (
                 <button
                   key={type.id}
                   onClick={() => setSelectedSport(type.id)}
                   style={{
                     padding: '8px 16px',
                     borderRadius: '100px',
                     border: isActive ? '1px solid var(--secondary)' : '1px solid #e2e8f0',
                     background: isActive ? 'var(--secondary)' : 'white',
                     color: isActive ? 'white' : '#475569',
                     fontWeight: isActive ? 700 : 500,
                     fontSize: '0.85rem',
                     cursor: 'pointer',
                     whiteSpace: 'nowrap',
                     boxShadow: isActive ? '0 2px 8px rgba(16, 185, 129, 0.3)' : 'none'
                   }}
                 >
                   {type.label}
                 </button>
               )
             })}
           </div>
        </div>
      </div>

      {/* Floating Sidebar (List of Facilities) */}
      <div style={{ 
        position: 'absolute', 
        top: '20px', 
        left: '20px', 
        bottom: '20px', 
        width: '350px', 
        background: 'white', 
        borderRadius: '24px', 
        boxShadow: '0 10px 30px rgba(0,0,0,0.1)', 
        zIndex: 10,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}>
        {/* Sidebar Header */}
        <div style={{ padding: '20px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
            <span style={{ fontSize: '1.5rem' }}>🏟️</span> {displayedComplexes.length} cơ sở
          </h3>
        </div>

        {/* Sidebar Content (Scrollable) */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '15px' }}>
          {loading ? (
             <div style={{ padding: '50px', textAlign: 'center' }}><Loader2 className="animate-spin text-primary" size={40} /></div>
          ) : displayedComplexes.length === 0 ? (
             <div style={{ padding: '50px 20px', textAlign: 'center', color: '#64748b' }}>
                <span style={{ fontSize: '3rem', opacity: 0.3, display: 'block', marginBottom: '15px' }}>🔍</span>
                Không tìm thấy sân nào phù hợp với bộ lọc hiện tại.
             </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {displayedComplexes.map(facility => {
                const isActive = activeFacilityId === facility.id;
                // Count fields for this facility based on active filters
                const facilityFields = fields.filter(f => f.facilityName === facility.name);
                let matchedFields = facilityFields;
                
                if (selectedSport !== 'all') {
                  const sportObj = SPORT_TYPES.find(s => s.id === selectedSport);
                  if (sportObj) {
                    matchedFields = facilityFields.filter(f => f.fieldTypeName && f.fieldTypeName.toLowerCase().includes(sportObj.label.toLowerCase()));
                  }
                }
                
                return (
                  <div 
                    key={facility.id}
                    onClick={() => setActiveFacilityId(facility.id)}
                    style={{ 
                      padding: '15px', 
                      borderRadius: '16px', 
                      border: isActive ? '2px solid var(--secondary)' : '1px solid #e2e8f0',
                      background: isActive ? '#ecfdf5' : 'white',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      display: 'flex',
                      gap: '15px'
                    }}
                  >
                    <div style={{ width: '80px', height: '80px', borderRadius: '12px', background: '#f1f5f9', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <span style={{ fontSize: '2rem', opacity: 0.3 }}>🏟️</span>
                    </div>
                    
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div>
                        <h4 style={{ margin: '0 0 5px 0', fontSize: '1rem', fontWeight: 800, color: '#1e293b' }}>{facility.name}</h4>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '4px', fontSize: '0.8rem', color: '#64748b', marginBottom: '8px' }}>
                          <MapPin size={14} color="var(--secondary)" style={{ flexShrink: 0, marginTop: '2px' }} />
                          <span style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{facility.address}</span>
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ background: '#d1fae5', color: '#047857', padding: '4px 8px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700 }}>
                          {matchedFields.length} sân
                        </span>
                        
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <Link 
                            to={`/complexes/${facility.id}`} 
                            style={{ 
                              padding: '6px 12px', 
                              background: 'var(--secondary)', 
                              color: 'white', 
                              borderRadius: '6px', 
                              fontSize: '0.8rem', 
                              fontWeight: 700,
                              textDecoration: 'none'
                            }}
                          >
                            Đặt sân
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MapPage;
