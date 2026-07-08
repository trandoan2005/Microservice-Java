import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import SportFields from './pages/SportFields';
import Facilities from './pages/Facilities';
import FieldTypes from './pages/FieldTypes';
import Amenities from './pages/Amenities';
import Bookings from './pages/Bookings';
import Scheduler from './pages/Scheduler';
import Users from './pages/Users';
import Staff from './pages/Staff';
import Reviews from './pages/Reviews';
import ChatSupport from './pages/ChatSupport';
import AuditLogs from './pages/AuditLogs';
import PricingConfig from './pages/PricingConfig';
import { ThemeProvider } from './theme';

// Protected Route HOC
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

function App() {
  return (
    <ThemeProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route 
            path="/" 
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="sport-fields" element={<SportFields />} />
            <Route path="facilities" element={<Facilities />} />
            <Route path="field-types" element={<FieldTypes />} />
            <Route path="amenities" element={<Amenities />} />
            <Route path="bookings" element={<Bookings />} />
            <Route path="scheduler" element={<Scheduler />} />
            <Route path="users" element={<Users />} />
            <Route path="staff" element={<Staff />} />
            <Route path="reviews" element={<Reviews />} />
            <Route path="chat-support" element={<ChatSupport />} />
            <Route path="audit-logs" element={<AuditLogs />} />
            <Route path="pricing-config" element={<PricingConfig />} />
          </Route>
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
