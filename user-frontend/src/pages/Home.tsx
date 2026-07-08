import React from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Target, Waves, Zap, ChevronRight, Star, Disc, Dumbbell } from 'lucide-react';
import { motion } from 'framer-motion';

const Home: React.FC = () => {
  const categories = [
    { name: 'Bóng Đá', icon: <Trophy size={32} className="text-emerald-500" />, count: '+25 Sân', color: '#ecfdf5' },
    { name: 'Pickleball', icon: <Target size={32} className="text-orange-500" />, count: '+12 Sân', color: '#fff7ed' },
    { name: 'Hồ Bơi', icon: <Waves size={32} className="text-sky-500" />, count: '05 Hồ', color: '#f0f9ff' },
    { name: 'Bi-a', icon: <Disc size={32} className="text-rose-500" />, count: '10 Bàn', color: '#fff1f2' },
    { name: 'Tennis', icon: <Zap size={32} className="text-yellow-500" />, count: '08 Sân', color: '#fefce8' },
    { name: 'Cầu Lông', icon: <Dumbbell size={32} className="text-indigo-500" />, count: '+15 Sân', color: '#f5f3ff' },
  ];

  return (
    <div className="animate-up">
      {/* Hero Section */}
      <section style={{ 
        padding: '100px 0', 
        background: 'radial-gradient(circle at top right, #dbeafe, #f8fafc)',
        overflow: 'hidden',
        position: 'relative'
      }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '4rem', alignItems: 'center' }}>
          <motion.div initial={{ x: -50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.8 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: 'white', borderRadius: '100px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', marginBottom: '2rem' }}>
              <Star size={16} fill="#f59e0b" color="#f59e0b" />
              <span style={{ fontSize: '0.875rem', fontWeight: 800, color: 'var(--text-main)' }}>HỆ THỐNG ĐẶT SÂN #1 TP. THỦ ĐỨC</span>
            </div>
            <h1 style={{ fontSize: '4.5rem', fontWeight: 900, lineHeight: 1.1, marginBottom: '2rem', letterSpacing: '-2px' }}>
              Đam mê <span style={{ color: 'var(--primary)' }}>Toả sáng</span><br />
              Chuyên nghiệp <span style={{ color: 'var(--secondary)' }}>Từng giây</span>.
            </h1>
            <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)', marginBottom: '3rem', maxWidth: '550px' }}>
              Tìm kiếm và đặt sân thể thao nhanh chóng tại các tổ hợp cao cấp như AeroCourt Elite, Oceanic Blue hay The Cue & Ball Center.
            </p>
            <div style={{ display: 'flex', gap: '1.5rem' }}>
              <Link to="/complexes" className="btn btn-primary" style={{ padding: '1.2rem 2.5rem', fontSize: '1.1rem' }}>
                ĐẶT SÂN NGAY <ChevronRight size={20} />
              </Link>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ display: 'flex', marginLeft: '10px' }}>
                   {[1,2,3,4].map(i => <div key={i} style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#e2e8f0', border: '3px solid white', marginLeft: '-15px' }}></div>)}
                </div>
                <div>
                   <div style={{ fontWeight: 800 }}>+5.0k Người chơi</div>
                   <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Mạng lưới vận động viên lớn nhất</div>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }} 
            animate={{ scale: 1, opacity: 1 }} 
            transition={{ duration: 1 }}
            style={{ position: 'relative' }}
          >
             <div style={{ width: '100%', height: '500px', borderRadius: '40px', background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))', boxShadow: '0 40px 80px -20px rgba(37, 99, 235, 0.4)', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', inset: 0, opacity: 0.2, background: 'url("https://www.transparenttextures.com/patterns/cubes.png")' }}></div>
                <div style={{ position: 'absolute', bottom: '40px', left: '40px', right: '40px', background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', padding: '24px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.2)', color: 'white' }}>
                   <div style={{ fontSize: '0.75rem', fontWeight: 800, marginBottom: '8px', opacity: 0.8, textTransform: 'uppercase' }}>Dịch vụ mới</div>
                   <h3 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Chuyên mục Bi-a (Billiard)</h3>
                   <p style={{ fontSize: '0.875rem', opacity: 0.7 }}>Bàn chuẩn quốc tế tại The Cue & Ball Center</p>
                </div>
             </div>
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section style={{ padding: '80px 0' }}>
         <div className="container">
            <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
               <h2 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '1rem' }}>Sẵn Sàng Cho Mọi Cuộc Chơi</h2>
               <p style={{ color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto' }}>Hơn 60 sân bãi và không gian thể thao đa dạng đang chờ đón bạn.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem' }}>
               {categories.map((cat) => (
                  <motion.div 
                    key={cat.name} 
                    whileHover={{ y: -10, boxShadow: '0 20px 40px rgba(0,0,0,0.05)' }}
                    style={{ background: 'white', padding: '30px', borderRadius: '32px', textAlign: 'center', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '20px' }}
                  >
                     <div style={{ background: cat.color, width: '64px', height: '64px', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {cat.icon}
                     </div>
                     <div style={{ textAlign: 'left' }}>
                        <h4 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{cat.name}</h4>
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 600 }}>{cat.count}</p>
                     </div>
                  </motion.div>
               ))}
            </div>
         </div>
      </section>
    </div>
  );
};

export default Home;
