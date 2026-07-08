import React, { useState } from 'react';
import { DollarSign, Clock, Settings, Save, AlertCircle } from 'lucide-react';

interface PricingRule {
  id: string;
  fieldTypeId: number;
  fieldTypeName: string;
  startTime: string;
  endTime: string;
  basePrice: number;
  goldenHourPrice: number;
  isGoldenHourEnabled: boolean;
}

const initialRules: PricingRule[] = [
  { id: '1', fieldTypeId: 1, fieldTypeName: 'Sân 5 (Cỏ nhân tạo)', startTime: '16:00', endTime: '22:00', basePrice: 200000, goldenHourPrice: 350000, isGoldenHourEnabled: true },
  { id: '2', fieldTypeId: 2, fieldTypeName: 'Sân 7 (Chuẩn FIFA)', startTime: '16:00', endTime: '22:00', basePrice: 400000, goldenHourPrice: 650000, isGoldenHourEnabled: true },
  { id: '3', fieldTypeId: 3, fieldTypeName: 'Sân Futsal', startTime: '17:00', endTime: '21:00', basePrice: 300000, goldenHourPrice: 500000, isGoldenHourEnabled: false },
];

const PricingConfig: React.FC = () => {
  const [rules, setRules] = useState<PricingRule[]>(initialRules);
  const [saving, setSaving] = useState(false);

  const handlePriceChange = (id: string, field: 'basePrice' | 'goldenHourPrice', value: string) => {
    const numValue = parseInt(value.replace(/[^0-9]/g, ''), 10) || 0;
    setRules(rules.map(r => r.id === id ? { ...r, [field]: numValue } : r));
  };

  const handleToggleGoldenHour = (id: string) => {
    setRules(rules.map(r => r.id === id ? { ...r, isGoldenHourEnabled: !r.isGoldenHourEnabled } : r));
  };

  const handleTimeChange = (id: string, field: 'startTime' | 'endTime', value: string) => {
    setRules(rules.map(r => r.id === id ? { ...r, [field]: value } : r));
  };

  const handleSave = () => {
    setSaving(true);
    // Mock API call to save pricing config
    setTimeout(() => {
      setSaving(false);
      alert('Đã lưu cấu hình bảng giá thành công!');
    }, 1000);
  };

  return (
    <div className="animate-fadeIn">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 900, letterSpacing: '-1px', marginBottom: '8px' }}>
            Cấu Hình Bảng Giá <span style={{ color: 'var(--color-primary)' }}>(Pricing)</span>
          </h1>
          <p style={{ color: 'var(--color-text-muted)' }}>Quản lý giá thuê sân linh hoạt theo từng khung giờ</p>
        </div>
        
        <button onClick={handleSave} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }} disabled={saving}>
          {saving ? <AlertCircle className="animate-spin" size={18} /> : <Save size={18} />}
          Lưu Cấu Hình
        </button>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
          <div style={{ background: 'rgba(245, 158, 11, 0.1)', color: 'var(--color-warning)', padding: '12px', borderRadius: '15px' }}>
            <AlertCircle size={24} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.5rem', color: 'var(--color-warning)' }}>Giải thích Giờ Vàng (Golden Hours)</h3>
            <p style={{ color: 'var(--color-text-muted)', lineHeight: 1.6 }}>
              Giờ vàng là khoảng thời gian cao điểm trong ngày (thường từ chiều tối) có nhu cầu đặt sân rất lớn.
              Việc kích hoạt Giờ Vàng sẽ tự động áp dụng <strong>Giá Giờ Vàng</strong> thay cho <strong>Giá Thường</strong> 
              nếu khách hàng chọn khung giờ nằm trong khoảng thời gian cấu hình.
            </p>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {rules.map(rule => (
          <div key={rule.id} className="card animate-slideUp" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Settings color="var(--color-primary)" />
                <h3 style={{ fontSize: '1.5rem', fontWeight: 900 }}>{rule.fieldTypeName}</h3>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '0.875rem', fontWeight: 800, color: rule.isGoldenHourEnabled ? 'var(--color-success)' : 'var(--color-text-muted)' }}>
                  KÍCH HOẠT GIỜ VÀNG
                </span>
                <label className="switch">
                  <input type="checkbox" checked={rule.isGoldenHourEnabled} onChange={() => handleToggleGoldenHour(rule.id)} />
                  <span className="slider round"></span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8">
              {/* Cấu hình giá thường */}
              <div>
                <h4 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <DollarSign size={20} color="var(--color-text-muted)" /> Giá Tiêu Chuẩn
                </h4>
                
                <div className="form-group box-input">
                  <label>Giá thuê (VNĐ/Giờ)</label>
                  <input 
                    type="text" 
                    value={rule.basePrice.toLocaleString('vi-VN')}
                    onChange={(e) => handlePriceChange(rule.id, 'basePrice', e.target.value)}
                    style={{ fontSize: '1.25rem', fontWeight: 800 }}
                  />
                </div>
              </div>

              {/* Cấu hình giờ vàng */}
              <div style={{ opacity: rule.isGoldenHourEnabled ? 1 : 0.4, transition: 'opacity 0.3s', pointerEvents: rule.isGoldenHourEnabled ? 'auto' : 'none' }}>
                <h4 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-warning)' }}>
                  <Clock size={20} /> Cấu Hình Giờ Vàng (Golden Hours)
                </h4>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                  <div className="form-group box-input">
                    <label>Bắt đầu lúc</label>
                    <input 
                      type="time" 
                      value={rule.startTime}
                      onChange={(e) => handleTimeChange(rule.id, 'startTime', e.target.value)}
                      style={{ colorScheme: 'dark' }}
                    />
                  </div>
                  <div className="form-group box-input">
                    <label>Kết thúc lúc</label>
                    <input 
                      type="time" 
                      value={rule.endTime}
                      onChange={(e) => handleTimeChange(rule.id, 'endTime', e.target.value)}
                      style={{ colorScheme: 'dark' }}
                    />
                  </div>
                </div>

                <div className="form-group box-input" style={{ borderColor: 'var(--color-warning)' }}>
                  <label style={{ color: 'var(--color-warning)' }}>Giá Giờ Vàng (VNĐ/Giờ)</label>
                  <input 
                    type="text" 
                    value={rule.goldenHourPrice.toLocaleString('vi-VN')}
                    onChange={(e) => handlePriceChange(rule.id, 'goldenHourPrice', e.target.value)}
                    style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--color-warning)' }}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};

export default PricingConfig;
