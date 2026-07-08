import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Trophy, Target, Waves, Zap, Loader2, MapPin, ArrowLeft, Disc, Dumbbell, ChevronRight, Navigation } from 'lucide-react';
import api from '../utils/api';
import MapComponent from '../components/MapComponent';

interface Field {
   id: number;
   name: string;
   fieldTypeName: string;
   basePrice: number;
   status: string;
}

const ComplexDetails: React.FC = () => {
   const { id } = useParams();
   const [fields, setFields] = useState<Field[]>([]);
   const [facility, setFacility] = useState<any>(null);
   const [loading, setLoading] = useState(true);

   useEffect(() => {
      const fetchData = async () => {
         try {
            const [fRes, facRes] = await Promise.all([
               api.get('/fields'),
               api.get(`/facilities`)
            ]);
            const allFields = fRes.data || [];
            const currentFac = facRes.data.find((f: any) => f.id === Number(id));
            setFacility(currentFac);
            setFields(allFields.filter((f: any) => f.facilityName === currentFac?.name));
         } catch (err) {
            console.error(err);
         } finally {
            setLoading(false);
         }
      };
      fetchData();
   }, [id]);

   const getSportIcon = (typeName: string) => {
      const name = typeName.toLowerCase();
      if (name.includes('football')) return <Trophy className="text-emerald-500" />;
      if (name.includes('pickleball')) return <Target className="text-orange-500" />;
      if (name.includes('aquatic')) return <Waves className="text-sky-500" />;
      if (name.includes('tennis')) return <Zap className="text-yellow-500" />;
      if (name.includes('billiard') || name.includes('bia')) return <Disc className="text-rose-500" />;
      if (name.includes('badminton') || name.includes('cầu lông')) return <Dumbbell className="text-indigo-500" />;
      return <Zap className="text-primary" />;
   };

   const formatPrice = (price: number) => {
      return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
   };

   const openDirections = () => {
      if (facility?.latitude && facility?.longitude) {
         window.open(`https://www.google.com/maps/dir/?api=1&destination=${facility.latitude},${facility.longitude}`, '_blank');
      }
   };

   const [reviewText, setReviewText] = useState('');
   const [reviewError, setReviewError] = useState<string | null>(null);

   const submitReview = async () => {
      if (!reviewText.trim()) return;
      try {
         // This will fail when review-service is killed
         await api.post('/reviews', { facilityId: id, content: reviewText });
      } catch (err: any) {
         setReviewError('Dịch vụ Đánh giá hiện đang gián đoạn (Mất kết nối Review-Service). Bạn vẫn có thể Đặt sân và Thanh toán bình thường!');
      }
   };

   // ... rest of the component
   if (loading) return <div style={{ padding: '100px', textAlign: 'center', height: '100vh' }}><Loader2 className="animate-spin text-primary" size={50} /></div>;

   return (
      <div style={{ background: '#f8fafc', minHeight: '100vh', paddingBottom: '60px' }}>
         {/* Large Banner Image */}
         <div style={{ 
            width: '100%', 
            height: '400px', 
            background: 'url("https://images.unsplash.com/photo-1579952363873-27f3bade9f55?q=80&w=2070&auto=format&fit=crop") center/cover no-repeat',
            position: 'relative'
         }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,0.1), rgba(0,0,0,0.8))' }}></div>
            
            <div className="container" style={{ position: 'relative', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', paddingBottom: '40px' }}>
               <Link to="/complexes" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'rgba(255,255,255,0.8)', fontWeight: 800, marginBottom: '2rem', textDecoration: 'none', width: 'fit-content' }}>
                  <ArrowLeft size={18} /> QUAY LẠI
               </Link>
               
               <span style={{ background: 'var(--secondary)', color: 'white', padding: '6px 12px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', width: 'fit-content', marginBottom: '15px' }}>
                  HẠNG {facility?.tier || 'TIÊU CHUẨN'}
               </span>
               <h1 style={{ fontSize: '3.5rem', fontWeight: 900, color: 'white', margin: '0 0 10px 0' }}>{facility?.name}</h1>
               <p style={{ color: 'rgba(255,255,255,0.9)', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.1rem' }}>
                  <MapPin size={20} color="var(--secondary)" /> {facility?.address}
               </p>
            </div>
         </div>

         <div className="container" style={{ marginTop: '-30px', position: 'relative', zIndex: 10, display: 'flex', gap: '30px', alignItems: 'flex-start' }}>
            
            {/* Left Content: Fields list */}
            <div style={{ flex: 1 }}>
               <div style={{ background: 'white', padding: '30px', borderRadius: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', marginBottom: '30px' }}>
                  <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '10px' }}>Danh sách sân</h2>
                  <p style={{ color: '#64748b', marginBottom: '30px' }}>Lựa chọn sân chơi và tiến hành đặt lịch ngay.</p>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                     {fields.map(field => (
                        <div key={field.id} style={{ background: '#f8fafc', padding: '25px', borderRadius: '20px', border: '1px solid #e2e8f0', transition: 'all 0.2s', cursor: 'pointer' }} onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--secondary)'} onMouseLeave={e => e.currentTarget.style.borderColor = '#e2e8f0'}>
                           <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                              <div style={{ background: 'white', padding: '12px', borderRadius: '15px', boxShadow: '0 2px 10px rgba(0,0,0,0.02)' }}>{getSportIcon(field.fieldTypeName)}</div>
                              <div style={{ textAlign: 'right' }}>
                                 <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#64748b' }}>Giá thuê từ</div>
                                 <div style={{ fontSize: '1.1rem', fontWeight: 900, color: 'var(--secondary)' }}>{formatPrice(field.basePrice)}/h</div>
                              </div>
                           </div>

                           <h4 style={{ fontSize: '1.25rem', fontWeight: 900, marginBottom: '1.5rem', color: '#1e293b' }}>{field.name}</h4>

                           <div style={{ display: 'flex', gap: '10px', marginBottom: '1.5rem' }}>
                              <div style={{ flex: 1, padding: '10px', background: '#ecfdf5', borderRadius: '12px', textAlign: 'center' }}>
                                 <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--secondary)' }}>TRẠNG THÁI</div>
                                 <div style={{ fontSize: '0.875rem', fontWeight: 800, color: '#047857' }}>Sẵn Sàng</div>
                              </div>
                              <div style={{ flex: 1, padding: '10px', background: '#eff6ff', borderRadius: '12px', textAlign: 'center' }}>
                                 <div style={{ fontSize: '0.65rem', fontWeight: 800, color: '#3b82f6' }}>LOẠI SÂN</div>
                                 <div style={{ fontSize: '0.875rem', fontWeight: 800, color: '#1d4ed8' }}>Tiêu chuẩn</div>
                              </div>
                           </div>

                           <Link to={`/booking/${field.id}`} style={{ 
                              display: 'flex', 
                              alignItems: 'center', 
                              justifyContent: 'center', 
                              gap: '8px', 
                              width: '100%', 
                              padding: '12px', 
                              background: 'var(--secondary)', 
                              color: 'white', 
                              borderRadius: '12px', 
                              textDecoration: 'none', 
                              fontWeight: 700 
                           }}>
                              ĐẶT SÂN <ChevronRight size={18} />
                           </Link>
                        </div>
                     ))}
                  </div>
               </div>

               {/* Đánh giá và Phản hồi */}
               <div style={{ background: 'white', padding: '30px', borderRadius: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', marginBottom: '30px' }}>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '20px' }}>Đánh giá cơ sở này</h2>
                  
                  {reviewError && (
                     <div style={{ padding: '15px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', color: '#ef4444', marginBottom: '20px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Zap size={20} /> {reviewError}
                     </div>
                  )}

                  <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
                     {[1, 2, 3, 4, 5].map(star => (
                        <svg key={star} xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="#facc15" stroke="#facc15" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                           <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                        </svg>
                     ))}
                  </div>
                  <textarea 
                     value={reviewText}
                     onChange={(e) => setReviewText(e.target.value)}
                     placeholder="Chia sẻ trải nghiệm của bạn về chất lượng mặt sân, thái độ nhân viên..."
                     style={{ width: '100%', minHeight: '100px', padding: '15px', borderRadius: '12px', border: '1px solid var(--border)', background: '#f8fafc', outline: 'none', fontFamily: 'inherit', resize: 'vertical', marginBottom: '15px' }}
                  ></textarea>
                  <button onClick={submitReview} style={{ padding: '12px 24px', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 700, cursor: 'pointer', opacity: reviewError ? 0.5 : 1 }}>
                     Gửi Đánh Giá
                  </button>
               </div>
            </div>

            {/* Right Sidebar: Info & Map */}
            <div style={{ width: '380px', flexShrink: 0 }}>
               <div style={{ background: 'white', padding: '30px', borderRadius: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', marginBottom: '20px' }}>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                     Thông tin chung
                  </h3>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '30px' }}>
                     <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '15px', borderBottom: '1px solid #f1f5f9' }}>
                        <span style={{ color: '#64748b', fontWeight: 600 }}>Giờ mở cửa</span>
                        <span style={{ fontWeight: 700, color: '#1e293b' }}>{facility?.openTime} - {facility?.closeTime}</span>
                     </div>
                     <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '15px', borderBottom: '1px solid #f1f5f9' }}>
                        <span style={{ color: '#64748b', fontWeight: 600 }}>Liên hệ</span>
                        <span style={{ fontWeight: 700, color: 'var(--secondary)' }}>{facility?.phoneContact}</span>
                     </div>
                  </div>

                  <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '15px' }}>Bản đồ vị trí</h3>
                  
                  {/* Map Component Container */}
                  <div style={{ height: '250px', borderRadius: '16px', overflow: 'hidden', marginBottom: '15px', border: '1px solid #e2e8f0' }}>
                     {facility && (
                        <MapComponent 
                           facilities={[facility]} 
                           userLocation={null} // Can pass user location if available, but for now we just show the facility
                        />
                     )}
                  </div>

                  <button 
                     onClick={openDirections}
                     style={{ 
                        width: '100%', 
                        padding: '14px', 
                        background: '#3b82f6', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: '12px', 
                        fontWeight: 700, 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        gap: '8px',
                        cursor: 'pointer',
                        transition: 'background 0.2s'
                     }}
                     onMouseEnter={e => e.currentTarget.style.background = '#2563eb'}
                     onMouseLeave={e => e.currentTarget.style.background = '#3b82f6'}
                  >
                     <Navigation size={18} /> Nhận chỉ đường
                  </button>
               </div>
            </div>

         </div>
      </div>
   );
};

export default ComplexDetails;
