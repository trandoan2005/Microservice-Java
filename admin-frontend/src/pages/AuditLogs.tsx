import React, { useState, useEffect } from 'react';
import { Search, Filter, ShieldAlert, Clock, User, Download, RefreshCw, Loader2 } from 'lucide-react';
import api from '../utils/api';

interface AuditLog {
  id: number;
  staffName: string;
  action: string;
  details: string;
  timestamp: string;
  ipAddress?: string;
  status: 'SUCCESS' | 'WARNING' | 'DANGER';
}

const AuditLogs: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/logs');
      const formattedLogs = res.data.map((log: any) => ({
        id: log.id,
        staffName: log.actor || 'Hệ thống',
        action: log.action,
        details: log.details,
        timestamp: log.timestamp,
        status: log.action.includes('CANCEL') || log.action.includes('ERROR') ? 'WARNING' : 'SUCCESS'
      }));
      setLogs(formattedLogs);
    } catch (error) {
      console.error('Error fetching logs', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'DANGER': return { bg: 'rgba(239, 68, 68, 0.1)', color: 'var(--color-danger)' };
      case 'WARNING': return { bg: 'rgba(245, 158, 11, 0.1)', color: 'var(--color-warning)' };
      default: return { bg: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-success)' };
    }
  };

  const filteredLogs = logs.filter(log => 
    (log.staffName.toLowerCase().includes(searchTerm.toLowerCase()) || 
     log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
     log.details.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="animate-fadeIn">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 900, letterSpacing: '-1px', marginBottom: '8px' }}>
            Giám Sát Hệ Thống <span style={{ color: 'var(--color-primary)' }}>(Audit Logs)</span>
          </h1>
          <p style={{ color: 'var(--color-text-muted)' }}>Ghi nhận mọi hoạt động của nhân sự theo thời gian thực</p>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button onClick={fetchLogs} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} /> Cập nhật
          </button>
          <button className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Download size={18} /> Xuất Báo Cáo
          </button>
        </div>
      </div>

      <div className="card">
        {/* Filters */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
          <div className="search-box" style={{ flex: 1, minWidth: '300px', display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '0 1rem' }}>
            <Search size={20} color="var(--color-text-muted)" />
            <input 
              type="text" 
              placeholder="Tìm kiếm nhân viên, hành động..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ background: 'transparent', border: 'none', color: 'white', padding: '12px', width: '100%', outline: 'none' }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '0 1rem' }}>
            <Filter size={20} color="var(--color-text-muted)" style={{ marginRight: '8px' }} />
            <input 
              type="date" 
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              style={{ background: 'transparent', border: 'none', color: 'white', outline: 'none', colorScheme: 'dark' }}
            />
          </div>
        </div>

        {/* Logs Table */}
        <div className="table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th>THỜI GIAN</th>
                <th>NHÂN SỰ</th>
                <th>HÀNH ĐỘNG</th>
                <th>CHI TIẾT (LÝ DO)</th>
                <th>MỨC ĐỘ</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '3rem' }}>
                    <Loader2 className="animate-spin" size={30} style={{ margin: '0 auto', color: 'var(--color-primary)' }} />
                  </td>
                </tr>
              ) : filteredLogs.length > 0 ? (
                filteredLogs.map(log => {
                  const statusStyle = getStatusColor(log.status);
                  const logDate = new Date(log.timestamp);
                  return (
                    <tr key={log.id} className="animate-slideUp">
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                          <Clock size={16} /> 
                          {logDate.toLocaleTimeString('vi-VN')} - {logDate.toLocaleDateString('vi-VN')}
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
                          <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <User size={16} />
                          </div>
                          {log.staffName}
                        </div>
                      </td>
                      <td style={{ fontWeight: 800 }}>{log.action}</td>
                      <td style={{ color: 'var(--color-text-muted)', maxWidth: '300px' }}>{log.details}</td>
                      <td>
                        <span className="badge" style={{ background: statusStyle.bg, color: statusStyle.color }}>
                          {log.status === 'DANGER' && <ShieldAlert size={14} style={{ marginRight: '4px' }}/>}
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
                    Không tìm thấy nhật ký hoạt động nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AuditLogs;
