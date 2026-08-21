import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { formatRupiah } from '../utils/formatters';
import { PieChart, Home, Heart, PiggyBank, Edit3, X } from 'lucide-react';

const getGroupIcon = (id) => {
  switch (id) {
    case 'needs': return <Home size={24} />;
    case 'wants': return <Heart size={24} />;
    case 'savings': return <PiggyBank size={24} />;
    default: return <PieChart size={24} />;
  }
};

export const Budget = () => {
  const { budgets, transactions, updateBudgetTotal } = useFinance();
  const [showEditModal, setShowEditModal] = useState(false);
  const [newTotal, setNewTotal] = useState(budgets.total.toString());

  const handleSaveBudget = () => {
    const total = parseInt(newTotal, 10);
    if (!isNaN(total) && total > 0) {
      updateBudgetTotal(total);
      setShowEditModal(false);
    }
  };

  // Calculate actual spending for each group based on mapped categories (Dummy logic for MVP)
  const getGroupSpending = (groupId) => {
    // In a real app, categories would belong to groups. We mock it here.
    const expenseTxs = transactions.filter(t => t.type === 'expense');
    if (groupId === 'needs') return expenseTxs.filter(t => t.category === 'Tagihan' || t.category === 'Transport').reduce((a, b) => a + b.amount, 0);
    if (groupId === 'wants') return expenseTxs.filter(t => t.category === 'Makanan' || t.category === 'Belanja').reduce((a, b) => a + b.amount, 0);
    return 0; // Savings usually not an expense, but transfer
  };

  return (
    <div style={{ paddingBottom: '100px' }}>
      <header className="app-header">
        <h2 className="headline-md">Alokasi Anggaran</h2>
        <PieChart size={24} className="text-primary" />
      </header>

      <div className="p-md flex-col gap-md">
        <div style={{ backgroundColor: 'var(--color-surface-container-low)', padding: '16px', borderRadius: '12px', border: '1px solid var(--color-surface-container)' }}>
          <p className="body-sm" style={{ marginBottom: '8px' }}>Aturan 50/30/20 membagi pendapatan Anda ke Kebutuhan, Keinginan, dan Tabungan untuk keuangan yang seimbang.</p>
        </div>

        <section className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p className="label-caps">Total Anggaran (Bulan Ini)</p>
            <h2 className="numeric-display" style={{ fontSize: '24px', marginTop: '4px' }}>{formatRupiah(budgets.total)}</h2>
          </div>
          <button onClick={() => setShowEditModal(true)} style={{ width: '40px', height: '40px', borderRadius: '8px', border: '1px solid var(--color-outline-variant)', backgroundColor: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            <Edit3 size={20} color="var(--color-primary)" />
          </button>
        </section>

        <h3 className="headline-md mt-md" style={{ fontSize: '18px' }}>Alokasi Kelompok</h3>

        <div className="flex-col gap-md">
          {budgets.groups.map(group => {
            const spent = getGroupSpending(group.id);
            const allocated = (budgets.total * group.allocation) / 100;
            const percent = Math.min((spent / allocated) * 100, 100);
            
            return (
              <div key={group.id} className="card" style={{ position: 'relative', overflow: 'hidden' }}>
                <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'var(--color-surface-container-low)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {getGroupIcon(group.id)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div className="flex justify-between items-center">
                      <h4 className="headline-md" style={{ fontSize: '16px' }}>{group.name}</h4>
                      <span style={{ backgroundColor: 'var(--color-primary-container)', color: 'var(--color-on-primary-container)', padding: '2px 8px', borderRadius: '16px', fontSize: '12px', fontWeight: 600 }}>
                        {group.allocation}%
                      </span>
                    </div>
                    <div className="flex justify-between items-end mt-sm mb-xs">
                      <p className="numeric-display" style={{ fontSize: '18px' }}>{formatRupiah(spent)}</p>
                      <p className="body-sm">dari {formatRupiah(allocated)}</p>
                    </div>
                    
                    <div className="progress-container mt-sm">
                      <div 
                        className={`progress-fill ${percent > 90 ? 'danger' : percent > 75 ? 'warning' : ''}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    
                    <div className="flex justify-between mt-xs">
                      <p className="body-sm" style={{ fontSize: '12px', color: percent > 90 ? 'var(--color-error)' : 'var(--color-secondary)' }}>
                        {percent > 100 ? 'Melebihi batas' : `Sisa ${formatRupiah(allocated - spent)}`}
                      </p>
                      <p className="body-sm" style={{ fontSize: '12px' }}>{Math.round(percent)}%</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {/* Edit Budget Modal */}
      {showEditModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div style={{ width: '100%', maxWidth: '400px', backgroundColor: 'var(--color-surface)', borderRadius: '16px', padding: '24px', position: 'relative' }}>
            <button onClick={() => setShowEditModal(false)} style={{ position: 'absolute', right: '16px', top: '16px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-on-surface-variant)' }}>
              <X size={24} />
            </button>
            <h3 className="headline-md mb-md">Ubah Anggaran</h3>
            <div className="flex-col gap-sm mb-lg">
              <label className="input-label">Total Anggaran (Rp)</label>
              <input 
                type="number" 
                className="input-field" 
                value={newTotal}
                onChange={(e) => setNewTotal(e.target.value)}
              />
            </div>
            <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleSaveBudget}>
              Simpan
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
