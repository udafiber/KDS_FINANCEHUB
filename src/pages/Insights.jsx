import React from 'react';
import { useFinance } from '../context/FinanceContext';
import { formatRupiah } from '../utils/formatters';
import { Lightbulb, TrendingDown, Target, CheckCircle2, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Insights = () => {
  const navigate = useNavigate();
  const { transactions } = useFinance();

  // Rule-based engine mock
  const expenseTxs = transactions.filter(t => t.type === 'expense');
  
  // Calculate total food expense
  const foodExpense = expenseTxs.filter(t => t.category === 'Makanan').reduce((sum, t) => sum + t.amount, 0);
  // Calculate total bills
  const billsExpense = expenseTxs.filter(t => t.category === 'Tagihan').reduce((sum, t) => sum + t.amount, 0);

  const recommendations = [];
  let potentialSavings = 0;

  if (foodExpense > 1000000) {
    recommendations.push({
      id: 1,
      title: 'Kurangi Makan di Luar',
      description: 'Pengeluaran makanan Anda cukup tinggi bulan ini. Coba masak di rumah 3x seminggu.',
      savings: foodExpense * 0.2, // 20% potential savings
      priority: 'Tinggi',
      color: 'var(--color-error)'
    });
    potentialSavings += foodExpense * 0.2;
  }

  if (billsExpense > 500000) {
    recommendations.push({
      id: 2,
      title: 'Audit Langganan & Listrik',
      description: 'Cek kembali penggunaan AC dan matikan perangkat yang tidak digunakan.',
      savings: billsExpense * 0.1, // 10% potential savings
      priority: 'Menengah',
      color: '#f59e0b' // yellow
    });
    potentialSavings += billsExpense * 0.1;
  }

  // Fallback if no specific recommendations
  if (recommendations.length === 0) {
    recommendations.push({
      id: 3,
      title: 'Pertahankan Kebiasaan Anda',
      description: 'Pengeluaran Anda sangat efisien bulan ini!',
      savings: 0,
      priority: 'Rendah',
      color: 'var(--color-secondary)'
    });
  }

  return (
    <div style={{ paddingBottom: '100px', backgroundColor: 'var(--color-surface-container-lowest)', minHeight: '100vh' }}>
      <header className="app-header">
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
          <ArrowLeft size={24} color="var(--color-on-surface)" />
        </button>
        <h2 className="headline-md" style={{ fontSize: '16px' }}>Insight & Rekomendasi</h2>
        <Lightbulb size={24} className="text-primary" />
      </header>

      <div className="p-md flex-col gap-md">
        {/* Hero Savings */}
        <section className="card" style={{ backgroundColor: 'var(--color-secondary)', color: 'white', border: 'none', textAlign: 'center', padding: '24px 16px' }}>
          <TrendingDown size={32} style={{ margin: '0 auto 12px auto', opacity: 0.8 }} />
          <p className="body-sm" style={{ color: 'rgba(255,255,255,0.9)' }}>Potensi Penghematan Bulan Depan</p>
          <h1 className="numeric-display" style={{ fontSize: '32px', margin: '8px 0' }}>{formatRupiah(potentialSavings)}</h1>
          <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)' }}>Berdasarkan analisis pengeluaran Anda</p>
        </section>

        <h3 className="headline-md mt-sm" style={{ fontSize: '16px' }}>Rekomendasi Utama</h3>

        <div className="flex-col gap-sm">
          {recommendations.map(rec => (
            <div key={rec.id} className="card" style={{ borderLeft: `4px solid ${rec.color}` }}>
              <div className="flex justify-between items-start mb-sm">
                <h4 style={{ fontWeight: 600, fontSize: '15px' }}>{rec.title}</h4>
                <span style={{ backgroundColor: rec.color + '20', color: rec.color, padding: '2px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 600 }}>
                  Prioritas {rec.priority}
                </span>
              </div>
              <p className="body-sm" style={{ marginBottom: '12px' }}>{rec.description}</p>
              {rec.savings > 0 && (
                <div style={{ backgroundColor: 'var(--color-surface-container-low)', padding: '8px 12px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="body-sm" style={{ fontSize: '12px' }}>Potensi Hemat:</span>
                  <span className="numeric-display" style={{ fontSize: '14px', color: 'var(--color-secondary)' }}>{formatRupiah(rec.savings)}</span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* 30 Day Challenge */}
        <section className="card mt-sm">
          <div className="flex items-center gap-sm mb-md">
            <Target size={20} color="var(--color-primary)" />
            <h3 className="headline-md" style={{ fontSize: '16px' }}>Tantangan 30 Hari</h3>
          </div>
          <p className="body-sm" style={{ marginBottom: '16px' }}>Puasa belanja online (Non-Esensial) selama 30 hari.</p>
          
          <div className="flex justify-between items-end mb-xs">
            <p className="body-sm" style={{ fontSize: '11px' }}>Hari ke-12 dari 30</p>
            <p className="body-sm" style={{ fontSize: '11px', fontWeight: 600 }}>40%</p>
          </div>
          <div className="progress-container">
            <div className="progress-fill" style={{ width: `40%`, backgroundColor: 'var(--color-primary)' }} />
          </div>
          
          <button className="btn btn-outline" style={{ width: '100%', marginTop: '16px' }}>
            <CheckCircle2 size={16} /> Tandai Berhasil Hari Ini
          </button>
        </section>
      </div>
    </div>
  );
};
