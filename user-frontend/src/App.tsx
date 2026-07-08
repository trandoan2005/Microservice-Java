import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Complexes from './pages/Complexes';
import ComplexDetails from './pages/ComplexDetails';
import Booking from './pages/Booking';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import About from './pages/About';
import MapPage from './pages/MapPage';
import News from './pages/News';
import Contact from './pages/Contact';
import ChatWidget from './components/ChatWidget';
import Payment from './pages/Payment';

function App() {
  return (
    <Router>
      <div className="app-wrapper">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/complexes" element={<Complexes />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/news" element={<News />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/complexes/:id" element={<ComplexDetails />} />
          <Route path="/booking/:fieldId" element={<Booking />} />
          <Route path="/payment/:bookingId" element={<Payment />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/about" element={<About />} />
        </Routes>
        
        <ChatWidget />
        
        <footer style={{ padding: '80px 0', background: 'var(--text-main)', color: 'white', marginTop: '100px' }}>
           <div className="container" style={{ textAlign: 'center' }}>
              <h2 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '1rem' }}>METABALL PRO</h2>
              <p style={{ opacity: 0.6, maxWidth: '500px', margin: '0 auto 2rem' }}>
                 Hệ thống quản lý và đặt sân thể thao hàng đầu khu vực. Đam mê của bạn, sứ mệnh của chúng tôi.
              </p>
              <div style={{ fontSize: '0.875rem', opacity: 0.4 }}>
                 © 2026 MetaBall Pro Global. All rights reserved.
              </div>
           </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
