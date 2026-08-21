import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { formatRupiah } from '../utils/formatters';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Download, ChevronDown, Coffee, Car, Home, ShoppingBag, MoreHorizontal, Settings } from 'lucide-react';
import { ExportModal } from '../components/ExportModal';
import { useNavigate } from 'react-router-dom';

const COLORS = ['#00328a', '#1b6d24', '#f59e0b', '#ba1a1a', '#737685'];

const getIcon = (category) => {
  switch (category) {
    case 'Makanan': return <Coffee size={20} />;
    case 'Transport': return <Car size={20} />;
    case 'Tagihan': return <Home size={20} />;
    case 'Belanja': return <ShoppingBag size={20} />;
    default: return <MoreHorizontal size={20} />;
  }
};

export const Reports = () => {
  const navigate = useNavigate();
  const { transactions, autoReportSettings } = useFinance();
  const [period] = useState('Agustus 2026'); // Mock period
  const [showExport, setShowExport] = useState(false);
  
  const expenseTxs = transactions.filter(t => t.type === 'expense');
  const totalExpense = expenseTxs.reduce((sum, t) => sum + t.amount, 0);
  
  // Aggregate by category
  const categoryMap = expenseTxs.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {});
  
  const chartData = Object.keys(categoryMap).map((key) => ({
    name: key,
    value: categoryMap[key],
    count: expenseTxs.filter(t => t.category === key).length
  })).sort((a, b) => b.value - a.value);

  return (
    <div style={{ paddingBottom: '100px' }}>
      <header className="app-header">
        <h2 className="headline-md">Laporan Keuangan</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: 'var(--color-surface-container)', padding: '6px 12px', borderRadius: '16px' }}>
            <span className="body-sm" style={{ fontWeight: 600 }}>{period}</span>
            <ChevronDown size={16} />
          </div>
          <button onClick={() => navigate('/settings/reports')} style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
            <Settings size={20} />
          </button>
        </div>
      </header>

      <div className="p-md flex-col gap-md">
        {/* Total Expense Summary */}
        <section className="card" style={{ backgroundColor: 'var(--color-primary-container)', color: 'white', border: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p className="label-caps" style={{ color: 'rgba(255,255,255,0.8)' }}>Total Pengeluaran</p>
            <h2 className="numeric-display" style={{ fontSize: '24px', marginTop: '4px' }}>{formatRupiah(totalExpense)}</h2>
          </div>
          <button 
            style={{ width: '40px', height: '40px', borderRadius: '8px', backgroundColor: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            onClick={() => setShowExport(true)}
          >
            <Download size={20} />
          </button>
        </section>

        {/* Donut Chart */}
        <section className="card">
          <h3 className="headline-md mb-md" style={{ fontSize: '16px' }}>Distribusi Pengeluaran</h3>
          
          <div style={{ width: '100%', height: '220px', position: 'relative' }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatRupiah(value)} />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Center Label */}
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
              <p className="body-sm" style={{ fontSize: '11px' }}>Total</p>
              <p className="numeric-display" style={{ fontSize: '14px' }}>{chartData.length} Kat.</p>
            </div>
          </div>
        </section>

        {/* Top Categories */}
        <h3 className="headline-md mt-sm" style={{ fontSize: '16px' }}>Kategori Teratas</h3>
        
        <div className="flex-col gap-sm">
          {chartData.map((item, index) => {
            const percent = ((item.value / totalExpense) * 100).toFixed(1);
            return (
              <div key={item.name} className="card" style={{ display: 'flex', alignItems: 'center', padding: '12px 16px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: COLORS[index % COLORS.length] + '20', color: COLORS[index % COLORS.length], display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {getIcon(item.name)}
                </div>
                <div style={{ flex: 1, marginLeft: '12px' }}>
                  <div className="flex justify-between items-start">
                    <h4 style={{ fontWeight: 600, fontSize: '14px' }}>{item.name}</h4>
                    <p className="numeric-display" style={{ fontSize: '14px' }}>{formatRupiah(item.value)}</p>
                  </div>
                  <div className="flex justify-between items-center mt-xs">
                    <p className="body-sm" style={{ fontSize: '12px' }}>{item.count} Transaksi</p>
                    <p className="body-sm" style={{ fontSize: '12px', fontWeight: 600 }}>{percent}%</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      
      <ExportModal 
        isOpen={showExport} 
        onClose={() => setShowExport(false)} 
        transactions={transactions}
        autoReportSettings={autoReportSettings}
      />
    </div>
  );
};
