import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Bookings from './pages/Bookings';
import Customers from './pages/Customers';
import ShiftHandover from './pages/ShiftHandover';
import Invoices from './pages/Invoices';
import Scheduler from './pages/Scheduler';
import ChatSupport from './pages/ChatSupport';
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
            {/* Redirect / to /bookings for Staff */}
            <Route index element={<Navigate to="/bookings" replace />} />
            <Route path="bookings" element={<Bookings />} />
            <Route path="customers" element={<Customers />} />
            <Route path="shift" element={<ShiftHandover />} />
            <Route path="invoices" element={<Invoices />} />
            <Route path="scheduler" element={<Scheduler />} />
            <Route path="chat-support" element={<ChatSupport />} />
          </Route>
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
