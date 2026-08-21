import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Bell, Search, TrendingUp, TrendingDown, Coffee, Car, Home, ShoppingBag, MoreHorizontal, ArrowRight, Lightbulb, ChevronDown, UserPlus, X } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatRupiah, formatDate } from '../utils/formatters';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import './Dashboard.css';

// Mock chart data for MVP
const chartData = [
  { name: 'Mar', in: 12000000, out: 10000000 },
  { name: 'Apr', in: 13000000, out: 11000000 },
  { name: 'May', in: 12500000, out: 12000000 },
  { name: 'Jun', in: 15000000, out: 9000000 },
  { name: 'Jul', in: 14000000, out: 13000000 },
  { name: 'Aug', in: 15000000, out: 8000000 },
];

const getIcon = (category) => {
  switch (category) {
    case 'Makanan': return <Coffee size={20} />;
    case 'Transport': return <Car size={20} />;
    case 'Tagihan': return <Home size={20} />;
    case 'Belanja': return <ShoppingBag size={20} />;
    default: return <MoreHorizontal size={20} />;
  }
};

export const Dashboard = () => {
  const navigate = useNavigate();
  const { currentBalance, totalIncome, totalExpense, transactions, budgets, activeProfile, profiles, switchProfile } = useFinance();
  const [showProfileSwitcher, setShowProfileSwitcher] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');

  const handleAddProfile = () => {
    if (newProfileName.trim()) {
      switchProfile(newProfileName.trim());
      setNewProfileName('');
      setShowProfileSwitcher(false);
    }
  };

  // Calculate budget progress
  const topCategories = budgets.groups.slice(0, 2);

  return (
    <div className="dashboard-page">
      {/* Header */}
      <header className="app-header">
        <div className="flex items-center gap-sm" onClick={() => setShowProfileSwitcher(true)} style={{ cursor: 'pointer' }}>
          <div className="avatar">{activeProfile.charAt(0).toUpperCase()}</div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <h2 className="headline-md" style={{ fontSize: '16px' }}>Hi, {activeProfile}</h2>
              <ChevronDown size={14} />
            </div>
            <p className="body-sm">Selamat pagi!</p>
          </div>
        </div>
        <div className="flex items-center gap-md">
          <Search size={20} className="text-secondary" />
          <div className="icon-badge" onClick={() => navigate('/insights')} style={{ cursor: 'pointer' }}>
            <Lightbulb size={20} className="text-secondary" />
            <span className="badge"></span>
          </div>
        </div>
      </header>

      <div className="p-md flex-col gap-md">
        {/* Balance Card */}
        <section className="card balance-card">
          <p className="label-caps" style={{ color: 'rgba(255,255,255,0.8)' }}>Total Saldo</p>
          <h1 className="numeric-display" style={{ color: 'white', marginTop: '4px' }}>
            {formatRupiah(currentBalance)}
          </h1>
          
          <div className="balance-stats mt-md">
            <div className="stat-item">
              <div className="flex items-center gap-xs">
                <TrendingUp size={16} color="#a0f399" />
                <span className="body-sm" style={{ color: '#a0f399' }}>Pemasukan</span>
              </div>
              <p className="numeric-display" style={{ fontSize: '16px', color: 'white' }}>{formatRupiah(totalIncome)}</p>
            </div>
            <div className="stat-item">
              <div className="flex items-center gap-xs">
                <TrendingDown size={16} color="#ffdad6" />
                <span className="body-sm" style={{ color: '#ffdad6' }}>Pengeluaran</span>
              </div>
              <p className="numeric-display" style={{ fontSize: '16px', color: 'white' }}>{formatRupiah(totalExpense)}</p>
            </div>
          </div>
        </section>

        {/* Chart Section */}
        <section className="card">
          <div className="flex justify-between items-center mb-md">
            <h3 className="headline-md" style={{ fontSize: '16px' }}>Arus Kas</h3>
            <span className="body-sm" style={{ color: 'var(--color-primary)' }}>6 Bulan</span>
          </div>
          <div style={{ width: '100%', height: 160 }}>
            <ResponsiveContainer>
              <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--color-on-surface-variant)' }} />
                <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => `${val / 1000000}M`} tick={{ fontSize: 12, fill: 'var(--color-on-surface-variant)' }} />
                <Tooltip formatter={(value) => formatRupiah(value)} />
                <Bar dataKey="in" fill="var(--color-secondary)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="out" fill="var(--color-primary-container)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Budget Mini */}
        <section className="card">
          <div className="flex justify-between items-center mb-md">
            <h3 className="headline-md" style={{ fontSize: '16px' }}>Anggaran Bulan Ini</h3>
            <span className="body-sm" style={{ color: 'var(--color-primary)' }} onClick={() => navigate('/budget')}>Lihat</span>
          </div>
          
          <div className="flex-col gap-md">
            {topCategories.map(group => {
              // Dummy progress calculation
              const spent = group.id === 'needs' ? 3500000 : 1200000;
              const allocated = (budgets.total * group.allocation) / 100;
              const percent = Math.min((spent / allocated) * 100, 100);
              
              return (
                <div key={group.id}>
                  <div className="flex justify-between items-center mb-sm">
                    <span className="body-sm font-semibold">{group.name}</span>
                    <span className="body-sm">{formatRupiah(spent)} / {formatRupiah(allocated)}</span>
                  </div>
                  <div className="progress-container">
                    <div 
                      className={`progress-fill ${percent > 90 ? 'danger' : percent > 75 ? 'warning' : ''}`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recent Transactions */}
        <section className="card">
          <div className="flex justify-between items-center mb-md">
            <h3 className="headline-md" style={{ fontSize: '16px' }}>Transaksi Terbaru</h3>
            <span className="body-sm" style={{ color: 'var(--color-primary)' }} onClick={() => navigate('/transactions')}>Semua</span>
          </div>
          
          <div className="flex-col gap-sm">
            {transactions.slice(0, 4).map(tx => (
              <div key={tx.id} className="card" style={{ display: 'flex', alignItems: 'center', padding: '16px' }}>
                <div style={{ 
                  width: '44px', height: '44px', borderRadius: '14px', 
                  backgroundColor: tx.type === 'income' ? 'var(--color-secondary-container)' : 'var(--color-primary-container)', 
                  color: tx.type === 'income' ? 'var(--color-secondary)' : 'var(--color-primary)', 
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 
                }}>
                  {getIcon(tx.category)}
                </div>
                <div style={{ flex: 1, marginLeft: '12px' }}>
                  <p className="body-sm" style={{ fontWeight: 600, color: 'var(--color-on-surface)' }}>{tx.note || tx.category}</p>
                  <p className="body-sm" style={{ fontSize: '12px', marginTop: '2px' }}>{formatDate(tx.date)}</p>
                </div>
                <div className="numeric-display" style={{ fontSize: '14px', color: tx.type === 'income' ? 'var(--color-secondary)' : 'var(--color-on-surface)' }}>
                  {tx.type === 'income' ? '+' : '-'}{formatRupiah(tx.amount)}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* FAB */}
      <button className="fab" onClick={() => navigate('/add-transaction')}>
        <Plus size={28} />
      </button>

      {/* Profile Switcher Modal */}
      {showProfileSwitcher && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
          <div style={{ width: '100%', maxWidth: '480px', backgroundColor: 'var(--color-surface-container-lowest)', borderTopLeftRadius: '24px', borderTopRightRadius: '24px', padding: '24px', position: 'relative' }}>
            <button onClick={() => setShowProfileSwitcher(false)} style={{ position: 'absolute', right: '16px', top: '16px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-on-surface-variant)' }}>
              <X size={24} />
            </button>
            <h3 className="headline-md mb-md">Ganti Profil (Lokal)</h3>
            
            <div className="flex-col gap-sm mb-md">
              {profiles.map(prof => (
                <div 
                  key={prof} 
                  onClick={() => { switchProfile(prof); setShowProfileSwitcher(false); }}
                  style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: '12px', cursor: 'pointer', backgroundColor: activeProfile === prof ? 'var(--color-primary-container)' : 'var(--color-surface-container)' }}
                >
                  <div className="avatar" style={{ backgroundColor: activeProfile === prof ? 'var(--color-primary)' : 'var(--color-secondary)' }}>{prof.charAt(0).toUpperCase()}</div>
                  <span style={{ fontWeight: 600, color: activeProfile === prof ? 'var(--color-on-primary-container)' : 'var(--color-on-surface)' }}>{prof}</span>
                </div>
              ))}
            </div>

            <div style={{ borderTop: '1px solid var(--color-outline-variant)', paddingTop: '16px', display: 'flex', gap: '8px' }}>
              <input 
                type="text" 
                className="input-field" 
                placeholder="Nama Pengguna Baru" 
                value={newProfileName}
                onChange={(e) => setNewProfileName(e.target.value)}
                style={{ flex: 1, marginBottom: 0 }}
              />
              <button className="btn btn-primary" onClick={handleAddProfile} disabled={!newProfileName.trim()}>
                <UserPlus size={20} />
              </button>
            </div>
            <p className="body-sm mt-sm" style={{ fontSize: '11px', textAlign: 'center' }}>Setiap profil menyimpan datanya secara terpisah di perangkat ini.</p>
          </div>
        </div>
      )}
    </div>
  );
};
