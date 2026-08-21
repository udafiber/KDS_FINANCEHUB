import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFinance } from '../context/FinanceContext';
import { formatRupiah, formatDate } from '../utils/formatters';
import { CreditCard, CheckCircle, AlertCircle, Plus, ChevronRight, Zap, Wifi, Droplets, Briefcase, X, Trash2 } from 'lucide-react';

const getBillIcon = (category) => {
  switch (category) {
    case 'Listrik': return <Zap size={20} />;
    case 'Internet': return <Wifi size={20} />;
    case 'Air': return <Droplets size={20} />;
    default: return <Briefcase size={20} />;
  }
};

export const Bills = () => {
  const navigate = useNavigate();
  const { bills, markBillPaid, addBill, deleteBill } = useFinance();
  
  const [activeTab, setActiveTab] = useState('unpaid');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newBill, setNewBill] = useState({ name: '', amount: '', category: 'Listrik', dueDate: '' });
  
  const handleAddBill = () => {
    if (newBill.name && newBill.amount && newBill.dueDate) {
      addBill({
        ...newBill,
        amount: parseInt(newBill.amount, 10),
        dueDate: new Date(newBill.dueDate).toISOString()
      });
      setShowAddModal(false);
      setNewBill({ name: '', amount: '', category: 'Listrik', dueDate: '' });
    }
  };
  
  const unpaidBills = bills.filter(b => b.status !== 'lunas');
  const paidBills = bills.filter(b => b.status === 'lunas');
  
  const displayedBills = activeTab === 'unpaid' ? unpaidBills : paidBills;
  
  const totalUnpaid = unpaidBills.reduce((acc, b) => acc + b.amount, 0);
  const totalPaid = paidBills.reduce((acc, b) => acc + b.amount, 0);

  return (
    <div style={{ paddingBottom: '100px' }}>
      <header className="app-header">
        <h2 className="headline-md">Tagihan & Cicilan</h2>
        <button onClick={() => setShowAddModal(true)} style={{ background: 'none', border: 'none', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
          <Plus size={20} /> Tambah
        </button>
      </header>

      <div className="p-md flex-col gap-md">
        {/* Link to Debt */}
        <div 
          className="card flex justify-between items-center" 
          style={{ padding: '12px 16px', backgroundColor: 'var(--color-primary-container)', color: 'white', cursor: 'pointer', border: 'none' }}
          onClick={() => navigate('/debt')}
        >
          <div className="flex items-center gap-sm">
            <CreditCard size={20} />
            <span style={{ fontWeight: 600 }}>Kelola Hutang & Cicilan</span>
          </div>
          <ChevronRight size={20} />
        </div>

        {/* Summary Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div className="card" style={{ padding: '12px', borderTop: '4px solid var(--color-error)' }}>
            <div className="flex items-center gap-xs mb-xs">
              <AlertCircle size={14} color="var(--color-error)" />
              <span className="label-caps" style={{ color: 'var(--color-error)' }}>Belum Dibayar</span>
            </div>
            <p className="numeric-display" style={{ fontSize: '18px' }}>{formatRupiah(totalUnpaid)}</p>
            <p className="body-sm" style={{ fontSize: '12px' }}>{unpaidBills.length} Tagihan</p>
          </div>
          <div className="card" style={{ padding: '12px', borderTop: '4px solid var(--color-secondary)' }}>
            <div className="flex items-center gap-xs mb-xs">
              <CheckCircle size={14} color="var(--color-secondary)" />
              <span className="label-caps" style={{ color: 'var(--color-secondary)' }}>Sudah Dibayar</span>
            </div>
            <p className="numeric-display" style={{ fontSize: '18px' }}>{formatRupiah(totalPaid)}</p>
            <p className="body-sm" style={{ fontSize: '12px' }}>{paidBills.length} Tagihan</p>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--color-surface-container)', marginTop: '8px' }}>
          <button 
            style={{ flex: 1, padding: '12px', background: 'none', border: 'none', borderBottom: activeTab === 'unpaid' ? '2px solid var(--color-primary)' : '2px solid transparent', color: activeTab === 'unpaid' ? 'var(--color-primary)' : 'var(--color-on-surface-variant)', fontWeight: 600, cursor: 'pointer' }}
            onClick={() => setActiveTab('unpaid')}
          >
            Belum Dibayar
          </button>
          <button 
            style={{ flex: 1, padding: '12px', background: 'none', border: 'none', borderBottom: activeTab === 'paid' ? '2px solid var(--color-primary)' : '2px solid transparent', color: activeTab === 'paid' ? 'var(--color-primary)' : 'var(--color-on-surface-variant)', fontWeight: 600, cursor: 'pointer' }}
            onClick={() => setActiveTab('paid')}
          >
            Riwayat Lunas
          </button>
        </div>

        {/* Bill List */}
        <div className="flex-col gap-sm">
          {displayedBills.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--color-on-surface-variant)' }}>
              <p>Tidak ada tagihan di kategori ini.</p>
            </div>
          ) : (
            displayedBills.map(bill => {
              const isOverdue = bill.status === 'belum_dibayar' && new Date(bill.dueDate) < new Date();
              
              return (
                <div key={bill.id} className="card" style={{ display: 'flex', alignItems: 'center', padding: '16px' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: 'var(--color-surface-container-low)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {getBillIcon(bill.category)}
                  </div>
                  <div style={{ flex: 1, marginLeft: '12px' }}>
                    <div className="flex justify-between items-start">
                      <h4 style={{ fontWeight: 600, fontSize: '14px' }}>{bill.name}</h4>
                      <p className="numeric-display" style={{ fontSize: '14px' }}>{formatRupiah(bill.amount)}</p>
                    </div>
                    <div className="flex justify-between items-center mt-xs">
                      <p style={{ fontSize: '12px', color: isOverdue ? 'var(--color-error)' : 'var(--color-on-surface-variant)' }}>
                        Jatuh tempo: {formatDate(bill.dueDate)}
                      </p>
                      <div className="flex items-center gap-sm">
                        {bill.status !== 'lunas' && (
                          <button 
                            style={{ padding: '4px 12px', borderRadius: '16px', border: '1px solid var(--color-primary)', backgroundColor: 'transparent', color: 'var(--color-primary)', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                            onClick={() => markBillPaid(bill.id)}
                          >
                            Bayar
                          </button>
                        )}
                        {bill.status === 'lunas' && (
                          <span style={{ backgroundColor: 'var(--color-secondary-container)', color: 'var(--color-on-secondary-container)', padding: '2px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 600 }}>
                            LUNAS
                          </span>
                        )}
                        <button onClick={() => deleteBill(bill.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-error)', opacity: 0.7, padding: '4px' }}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Add Bill Modal */}
      {showAddModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
          <div style={{ width: '100%', maxWidth: '480px', backgroundColor: 'var(--color-surface)', borderTopLeftRadius: '24px', borderTopRightRadius: '24px', padding: '24px', position: 'relative', boxShadow: 'var(--shadow-level-3)' }}>
            <button onClick={() => setShowAddModal(false)} style={{ position: 'absolute', right: '16px', top: '16px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-on-surface-variant)' }}>
              <X size={24} />
            </button>
            <h3 className="headline-md mb-md">Tambah Tagihan Baru</h3>
            
            <div className="flex-col gap-sm mb-lg">
              <div>
                <label className="input-label">Nama Tagihan</label>
                <input type="text" className="input-field" placeholder="Contoh: BPJS Kesehatan" value={newBill.name} onChange={(e) => setNewBill({...newBill, name: e.target.value})} />
              </div>
              <div>
                <label className="input-label">Jumlah (Rp)</label>
                <input type="number" className="input-field" value={newBill.amount} onChange={(e) => setNewBill({...newBill, amount: e.target.value})} />
              </div>
              <div>
                <label className="input-label">Kategori</label>
                <select className="input-field" value={newBill.category} onChange={(e) => setNewBill({...newBill, category: e.target.value})}>
                  <option value="Listrik">Listrik</option>
                  <option value="Internet">Internet</option>
                  <option value="Air">Air</option>
                  <option value="Asuransi">Asuransi / Lainnya</option>
                </select>
              </div>
              <div>
                <label className="input-label">Tanggal Jatuh Tempo</label>
                <input type="date" className="input-field" value={newBill.dueDate} onChange={(e) => setNewBill({...newBill, dueDate: e.target.value})} />
              </div>
            </div>

            <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleAddBill}>
              Simpan Tagihan
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
