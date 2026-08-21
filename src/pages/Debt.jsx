import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFinance } from '../context/FinanceContext';
import { formatRupiah } from '../utils/formatters';
import { ArrowLeft, Home, Car, AlertTriangle, Plus, X, Trash2, Edit2, CheckCircle2 } from 'lucide-react';

const getDebtIcon = (category) => {
  let bgColor, color, IconComp;
  switch (category) {
    case 'Properti': 
      bgColor = 'linear-gradient(135deg, #e8def8 0%, #d0bcff 100%)'; color = '#381E72'; IconComp = Home; 
      break;
    case 'Kendaraan': 
      bgColor = 'linear-gradient(135deg, #fdf8cb 0%, #e6c800 100%)'; color = '#5e5400'; IconComp = Car; 
      break;
    default: 
      bgColor = 'linear-gradient(135deg, #ffdad6 0%, #ffb4ab 100%)'; color = '#93000a'; IconComp = AlertTriangle; 
      break;
  }
  return (
    <div className="animate-icon-pulse" style={{ width: '40px', height: '40px', borderRadius: '10px', background: bgColor, color: color, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>
      <IconComp size={20} />
    </div>
  );
};

export const Debt = () => {
  const navigate = useNavigate();
  const { loans, totalIncome, addDebt, editDebt, deleteDebt, payDebt } = useFinance();
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [newDebt, setNewDebt] = useState({ name: '', remainingAmount: '', monthlyInstallment: '', totalTenor: '', remainingTenor: '', category: 'Properti' });

  const openAddModal = () => {
    setEditingId(null);
    setNewDebt({ name: '', remainingAmount: '', monthlyInstallment: '', totalTenor: '', remainingTenor: '', category: 'Properti' });
    setShowAddModal(true);
  };

  const openEditModal = (loan) => {
    setEditingId(loan.id);
    setNewDebt({ 
      name: loan.name, 
      remainingAmount: loan.remainingAmount, 
      monthlyInstallment: loan.monthlyInstallment, 
      totalTenor: loan.totalTenor || '', 
      remainingTenor: loan.remainingTenor || '', 
      category: loan.category 
    });
    setShowAddModal(true);
  };

  const handleAddDebt = () => {
    if (newDebt.name && newDebt.remainingAmount && newDebt.monthlyInstallment) {
      const payload = {
        ...newDebt,
        totalAmount: parseInt(newDebt.remainingAmount, 10), // Simplification: assume remaining is total when added if not specified
        remainingAmount: parseInt(newDebt.remainingAmount, 10),
        monthlyInstallment: parseInt(newDebt.monthlyInstallment, 10),
        totalTenor: parseInt(newDebt.totalTenor || 0, 10),
        remainingTenor: parseInt(newDebt.remainingTenor || 0, 10),
      };

      if (editingId) {
        editDebt(editingId, payload);
      } else {
        addDebt(payload);
      }
      
      setShowAddModal(false);
      setEditingId(null);
      setNewDebt({ name: '', remainingAmount: '', monthlyInstallment: '', totalTenor: '', remainingTenor: '', category: 'Properti' });
    }
  };
  
  const totalDebt = loans.reduce((acc, l) => acc + l.remainingAmount, 0);
  const totalMonthly = loans.reduce((acc, l) => acc + l.monthlyInstallment, 0);
  
  // Calculate Debt-to-Income ratio
  const dtiRatio = totalIncome > 0 ? (totalMonthly / totalIncome) * 100 : 0;
  const isHighDti = dtiRatio > 30;

  return (
    <div style={{ paddingBottom: '100px', backgroundColor: 'var(--color-surface-container-lowest)', minHeight: '100vh' }}>
      <header className="app-header">
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
          <ArrowLeft size={24} color="var(--color-on-surface)" />
        </button>
        <h2 className="headline-md" style={{ fontSize: '16px' }}>Hutang & Cicilan</h2>
        <button onClick={openAddModal} style={{ background: 'none', border: 'none', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
          <Plus size={20} />
        </button>
      </header>

      <div className="p-md flex-col gap-md mt-md">
        {/* Total Debt Summary */}
        <section className="card" style={{ backgroundColor: 'var(--color-primary)', color: 'white', border: 'none' }}>
          <p className="label-caps" style={{ color: 'rgba(255,255,255,0.8)' }}>Total Sisa Hutang</p>
          <h1 className="numeric-display" style={{ marginTop: '4px' }}>{formatRupiah(totalDebt)}</h1>
          
          <div style={{ marginTop: '16px', padding: '12px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}>
            <p className="body-sm" style={{ color: 'rgba(255,255,255,0.8)', marginBottom: '4px' }}>Total Cicilan Bulanan</p>
            <p className="numeric-display" style={{ fontSize: '18px' }}>{formatRupiah(totalMonthly)}</p>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px' }}>
              {isHighDti && <AlertTriangle size={14} color="#ffdad6" />}
              <p style={{ fontSize: '12px', color: isHighDti ? '#ffdad6' : '#a0f399' }}>
                Memakan {Math.round(dtiRatio)}% dari pendapatan bulanan
              </p>
            </div>
          </div>
        </section>

        <h3 className="headline-md mt-sm" style={{ fontSize: '16px' }}>Pinjaman Aktif</h3>

        <div className="flex-col gap-sm">
          {loans.map(loan => (
            <div key={loan.id} className="card">
              <div className="flex justify-between items-start mb-sm">
                <div className="flex items-center gap-sm">
                  {getDebtIcon(loan.category)}
                  <div>
                    <h4 style={{ fontWeight: 600, fontSize: '14px' }}>{loan.name}</h4>
                    <span style={{ backgroundColor: 'var(--color-surface-container)', color: 'var(--color-on-surface-variant)', padding: '2px 8px', borderRadius: '12px', fontSize: '10px', fontWeight: 600, display: 'inline-block', marginTop: '4px' }}>
                      {loan.category.toUpperCase()}
                    </span>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button onClick={() => openEditModal(loan)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-primary)', opacity: 0.8, padding: '4px' }}>
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => deleteDebt(loan.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-error)', opacity: 0.7, padding: '4px' }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
                <div>
                  <p className="body-sm" style={{ fontSize: '11px' }}>Sisa Pinjaman</p>
                  <p className="numeric-display" style={{ fontSize: '14px' }}>{formatRupiah(loan.remainingAmount)}</p>
                </div>
                <div>
                  <p className="body-sm" style={{ fontSize: '11px' }}>Cicilan/Bulan</p>
                  <p className="numeric-display" style={{ fontSize: '14px' }}>{formatRupiah(loan.monthlyInstallment)}</p>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', padding: '8px', backgroundColor: 'var(--color-surface-container-low)', borderRadius: '8px' }}>
                <div>
                  <p className="body-sm" style={{ fontSize: '11px' }}>Sisa Tenor</p>
                  <p style={{ fontSize: '13px', fontWeight: 600 }}>{loan.remainingTenor || 0} / {loan.totalTenor || 0} bln</p>
                </div>
                <button 
                  onClick={() => payDebt(loan.id)}
                  disabled={loan.remainingAmount <= 0}
                  className="flex items-center gap-xs"
                  style={{ 
                    padding: '6px 12px', 
                    borderRadius: '16px', 
                    border: '1px solid var(--color-primary)', 
                    backgroundColor: loan.remainingAmount <= 0 ? 'var(--color-surface-container)' : 'transparent', 
                    color: loan.remainingAmount <= 0 ? 'var(--color-on-surface-variant)' : 'var(--color-primary)', 
                    fontSize: '12px', 
                    fontWeight: 600, 
                    cursor: loan.remainingAmount <= 0 ? 'not-allowed' : 'pointer' 
                  }}
                >
                  <CheckCircle2 size={14} />
                  Bayar
                </button>
              </div>

              <div>
                <div className="flex justify-between items-center mb-xs">
                  <p className="body-sm" style={{ fontSize: '11px' }}>Progres Pembayaran</p>
                  <p className="body-sm" style={{ fontSize: '11px', fontWeight: 600 }}>{Math.round(loan.progress)}%</p>
                </div>
                <div className="progress-container">
                  <div className="progress-fill" style={{ width: `${loan.progress}%`, backgroundColor: 'var(--color-primary)' }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Debt Modal */}
      {showAddModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
          <div style={{ width: '100%', maxWidth: '480px', backgroundColor: 'var(--color-surface)', borderTopLeftRadius: '24px', borderTopRightRadius: '24px', padding: '24px', position: 'relative', boxShadow: 'var(--shadow-level-3)' }}>
            <button onClick={() => setShowAddModal(false)} style={{ position: 'absolute', right: '16px', top: '16px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-on-surface-variant)' }}>
              <X size={24} />
            </button>
            <h3 className="headline-md mb-md">{editingId ? 'Edit Cicilan' : 'Tambah Cicilan Baru'}</h3>
            
            <div className="flex-col gap-sm mb-lg">
              <div>
                <label className="input-label">Nama Cicilan</label>
                <input type="text" className="input-field" placeholder="Contoh: KPR Rumah" value={newDebt.name} onChange={(e) => setNewDebt({...newDebt, name: e.target.value})} />
              </div>
              <div>
                <label className="input-label">Sisa Hutang (Rp)</label>
                <input type="number" className="input-field" value={newDebt.remainingAmount} onChange={(e) => setNewDebt({...newDebt, remainingAmount: e.target.value})} />
              </div>
              <div>
                <label className="input-label">Cicilan per Bulan (Rp)</label>
                <input type="number" className="input-field" value={newDebt.monthlyInstallment} onChange={(e) => setNewDebt({...newDebt, monthlyInstallment: e.target.value})} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div>
                  <label className="input-label">Total Lama (Bulan)</label>
                  <input type="number" className="input-field" value={newDebt.totalTenor} onChange={(e) => setNewDebt({...newDebt, totalTenor: e.target.value})} />
                </div>
                <div>
                  <label className="input-label">Sisa Lama (Bulan)</label>
                  <input type="number" className="input-field" value={newDebt.remainingTenor} onChange={(e) => setNewDebt({...newDebt, remainingTenor: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="input-label">Kategori</label>
                <select className="input-field" value={newDebt.category} onChange={(e) => setNewDebt({...newDebt, category: e.target.value})}>
                  <option value="Properti">Properti (KPR)</option>
                  <option value="Kendaraan">Kendaraan (KKB)</option>
                  <option value="Personal">Personal Loan</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>
            </div>

            <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleAddDebt}>
              Simpan Cicilan
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
