import React, { useEffect, useState } from 'react';
import { 
  TrendingUp, Users, Calendar, DollarSign, 
  ArrowUpRight, Activity, Loader2
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import api from '../utils/api';

interface SportDistribution {
  name: string;
  percent: number;
  color: string;
}

interface DashboardData {
  totalRevenue: number;
  totalBookings: number;
  newCustomers: number;
  occupancyRate: number;
  revenueChartData: number[];
  sportDistribution: SportDistribution[];
}

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6'];

const Dashboard: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [timeRange, setTimeRange] = useState('7days');

  const fetchStats = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await api.get('/dashboard/stats');
      setData(res.data);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();

    // WebSocket real-time sync
    let ws: WebSocket | null = null;
    let reconnectTimeout: any = null;
    let isMounted = true;

    const connectWebSocket = () => {
      if (!isMounted) return;

      const baseApiUrl = api.defaults.baseURL || 'http://localhost:8080/api';
      const wsUrl = baseApiUrl.replace(/^http/, 'ws').replace(/\/api\/?$/, '/ws-bookings');

      console.log('Dashboard connecting to WebSocket:', wsUrl);
      ws = new WebSocket(wsUrl);

      ws.onmessage = (event) => {
        if (event.data === 'REFRESH_BOOKINGS') {
          console.log('Dashboard received refresh signal. Reloading...');
          fetchStats(true); // Silent refetch
        }
      };

      ws.onclose = () => {
        if (isMounted) {
          reconnectTimeout = setTimeout(connectWebSocket, 5000);
        }
      };

      ws.onerror = () => ws?.close();
    };

    connectWebSocket();

    return () => {
      isMounted = false;
      if (ws) ws.close();
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
    };
  }, []);

  if (loading && !data) {
    return (
      <div style={{ padding: '100px', textAlign: 'center' }}>
        <Loader2 className="animate-spin text-primary" size={60} style={{ margin: '0 auto' }} />
        <p style={{ marginTop: '1.5rem', fontWeight: 800, color: 'var(--color-text-muted)' }}>
          ĐANG TRUY XUẤT DỮ LIỆU THỐNG KÊ DOANH THU THỰC TẾ...
        </p>
      </div>
    );
  }

  // Get date labels for the last 7 days
  const getDateLabels = () => {
    const labels = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      labels.push(d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }));
    }
    return labels;
  };

  const chartLabels = getDateLabels();
  
  // Format revenue data for Recharts
  const formattedRevenueData = data?.revenueChartData.map((value, index) => ({
    name: chartLabels[index],
    value: value
  })) || [];

  // Format sport distribution for Recharts Pie
  let formattedPieData = data?.sportDistribution.map(item => ({
    name: item.name,
    value: item.percent
  })) || [];

  if (data && data.occupancyRate > 0 && formattedPieData.length > 0) {
    formattedPieData = formattedPieData.map(item => ({
       name: item.name,
       value: parseFloat((item.value * data.occupancyRate / 100).toFixed(2))
    }));
    formattedPieData.push({
       name: 'Sân Trống',
       value: parseFloat((100 - data.occupancyRate).toFixed(2))
    });
  }

  const stats = data ? [
    { label: 'Tổng Doanh Thu', value: `${data.totalRevenue.toLocaleString()} ₫`, trend: '+Real-time', icon: <DollarSign size={24} />, color: '#10b981' },
    { label: 'Lượt Đặt Sân', value: data.totalBookings.toLocaleString(), trend: 'Hoạt động', icon: <Calendar size={24} />, color: '#6366f1' },
    { label: 'Khách Hàng Mới', value: data.newCustomers.toLocaleString(), trend: 'Cộng đồng', icon: <Users size={24} />, color: '#f59e0b' },
    { label: 'Tỉ Lệ Lấp Đầy', value: `${data.occupancyRate}%`, trend: 'Hôm nay', icon: <Activity size={24} />, color: '#ec4899' },
  ] : [];

  return (
    <div className="animate-fadeIn">
      {/* Hero Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '2rem', marginBottom: '4rem' }}>
        {stats.map((s, idx) => (
          <div key={idx} className="card animate-slideUp" style={{ animationDelay: `${idx * 0.1}s`, position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: '-10px', right: '-10px', opacity: 0.05 }}>
               {React.cloneElement(s.icon, { size: 100 })}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
               <div style={{ background: `${s.color}20`, color: s.color, padding: '12px', borderRadius: '15px' }}>
                  {s.icon}
               </div>
               <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#10b981', fontSize: '0.75rem', fontWeight: 800 }}>
                  {s.trend} <ArrowUpRight size={14} />
               </div>
            </div>
            <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--color-text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>{s.label}</div>
            <div style={{ fontSize: '2rem', fontWeight: 900, letterSpacing: '-0.5px' }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
         {/* Revenue Chart Visualizer with Recharts */}
         <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
               <div>
                  <h3 style={{ fontSize: '1.5rem', fontWeight: 900 }}>Phân Tích Doanh Thu</h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>Tự động đồng bộ thực tế (Real-time)</p>
               </div>
               <div style={{ display: 'flex', gap: '10px' }}>
                  <button className={`badge ${timeRange === '7days' ? 'active' : ''}`} onClick={() => setTimeRange('7days')} style={{ background: timeRange === '7days' ? 'var(--color-primary)' : 'rgba(255,255,255,0.05)', color: timeRange === '7days' ? 'white' : 'rgba(255,255,255,0.6)', cursor: 'pointer', border: 'none' }}>7 NGÀY</button>
                  <button className={`badge ${timeRange === '30days' ? 'active' : ''}`} onClick={() => setTimeRange('30days')} style={{ background: timeRange === '30days' ? 'var(--color-primary)' : 'rgba(255,255,255,0.05)', color: timeRange === '30days' ? 'white' : 'rgba(255,255,255,0.6)', cursor: 'pointer', border: 'none' }}>30 NGÀY</button>
               </div>
            </div>
            
            <div style={{ height: '350px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={formattedRevenueData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" tick={{fill: 'rgba(255,255,255,0.5)', fontSize: 12}} axisLine={false} tickLine={false} />
                  <YAxis stroke="rgba(255,255,255,0.5)" tickFormatter={(value) => `${value / 1000}k`} tick={{fill: 'rgba(255,255,255,0.5)', fontSize: 12}} axisLine={false} tickLine={false} />
                  <Tooltip 
                    formatter={(value: any) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)}
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff', fontWeight: 600 }}
                    itemStyle={{ color: '#10b981' }}
                    cursor={{fill: 'rgba(255,255,255,0.05)'}}
                  />
                  <Bar dataKey="value" name="Doanh thu" fill="url(#colorRevenue)" radius={[8, 8, 0, 0]} maxBarSize={50} />
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={1}/>
                      <stop offset="95%" stopColor="var(--color-secondary)" stopOpacity={0.8}/>
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
         </div>

         {/* Distribution Recharts Pie */}
         <div className="card">
            <h3 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '1rem' }}>Tỷ Lệ Lấp Đầy Theo Sân</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginBottom: '2rem' }}>Thống kê phân bổ lượt đặt sân</p>
            
            <div style={{ height: '250px', width: '100%', display: 'flex', justifyContent: 'center' }}>
              {formattedPieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={formattedPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {formattedPieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.name === 'Sân Trống' ? 'rgba(255,255,255,0.05)' : COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: any) => `${value}%`}
                      contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                    />
                    <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '12px', fontWeight: 600, paddingTop: '20px' }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--color-text-muted)' }}>
                  Không có dữ liệu
                </div>
              )}
            </div>
         </div>
      </div>
    </div>
  );
};

export default Dashboard;
