import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFinance } from '../context/FinanceContext';
import { ArrowLeft, Coffee, Car, Home, ShoppingBag, MoreHorizontal, Camera, Check } from 'lucide-react';
import { ScanReceipt } from '../components/ScanReceipt';

const categories = [
  { id: 'Makanan', icon: Coffee },
  { id: 'Transport', icon: Car },
  { id: 'Tagihan', icon: Home },
  { id: 'Belanja', icon: ShoppingBag },
  { id: 'Lainnya', icon: MoreHorizontal },
];

export const AddTransaction = () => {
  const navigate = useNavigate();
  const { addTransaction } = useFinance();
  
  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  const [isFromScan, setIsFromScan] = useState(false);

  const handleSave = () => {
    if (!amount || Number(amount) <= 0 || !category) return;
    
    addTransaction({
      type,
      amount: Number(amount),
      category,
      date: new Date(date).toISOString(),
      note,
      source: isFromScan ? 'scan' : 'manual'
    });
    navigate(-1);
  };

  const handleScanComplete = (result) => {
    if (result.amount > 0) setAmount(result.amount.toString());
    if (result.category) setCategory(result.category);
    if (result.note) setNote(result.note);
    setIsFromScan(true);
    setShowScanner(false);
  };

  if (showScanner) {
    return <ScanReceipt onScanComplete={handleScanComplete} onCancel={() => setShowScanner(false)} />;
  }

  return (
    <div style={{ paddingBottom: '100px', backgroundColor: 'var(--color-surface-container-lowest)', minHeight: '100vh' }}>
      {/* Header */}
      <header className="app-header">
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
          <ArrowLeft size={24} color="var(--color-on-surface)" />
        </button>
        <h2 className="headline-md" style={{ fontSize: '16px' }}>Catat Transaksi</h2>
        <div style={{ width: 24 }}></div> {/* Spacer */}
      </header>

      <div className="p-md flex-col gap-lg mt-md">
        {/* Toggle Type */}
        <div style={{ display: 'flex', backgroundColor: 'var(--color-surface-container-low)', borderRadius: '8px', padding: '4px' }}>
          <button 
            style={{ flex: 1, padding: '8px', borderRadius: '4px', border: 'none', fontWeight: 600, 
                     backgroundColor: type === 'expense' ? 'white' : 'transparent',
                     color: type === 'expense' ? 'var(--color-error)' : 'var(--color-on-surface-variant)',
                     boxShadow: type === 'expense' ? 'var(--shadow-level-1)' : 'none', cursor: 'pointer' }}
            onClick={() => setType('expense')}
          >
            PENGELUARAN
          </button>
          <button 
            style={{ flex: 1, padding: '8px', borderRadius: '4px', border: 'none', fontWeight: 600, 
                     backgroundColor: type === 'income' ? 'white' : 'transparent',
                     color: type === 'income' ? 'var(--color-secondary)' : 'var(--color-on-surface-variant)',
                     boxShadow: type === 'income' ? 'var(--shadow-level-1)' : 'none', cursor: 'pointer' }}
            onClick={() => setType('income')}
          >
            PEMASUKAN
          </button>
        </div>

        {/* Amount */}
        <div>
          <label className="input-label">Jumlah (Rp)</label>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: '16px', top: '12px', fontWeight: 600, fontSize: '20px' }}>Rp</span>
            <input 
              type="number" 
              className="input-field numeric-display" 
              style={{ paddingLeft: '48px', fontSize: '24px', fontWeight: 700 }}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
            />
            {type === 'expense' && (
              <button 
                style={{ position: 'absolute', right: '12px', top: '8px', background: 'var(--color-surface-container)', border: 'none', borderRadius: '8px', padding: '8px', color: 'var(--color-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                onClick={() => setShowScanner(true)}
              >
                <Camera size={16} /> Scan
              </button>
            )}
          </div>
        </div>

        {/* Categories */}
        <div>
          <label className="input-label">Kategori</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
            {categories.map(c => {
              const Icon = c.icon;
              const isSelected = category === c.id;
              return (
                <div 
                  key={c.id} 
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
                  onClick={() => setCategory(c.id)}
                >
                  <div style={{ 
                    width: '56px', height: '56px', borderRadius: '16px', 
                    backgroundColor: isSelected ? 'var(--color-primary-container)' : 'var(--color-surface-container-low)',
                    color: isSelected ? 'var(--color-on-primary-container)' : 'var(--color-primary)',
                    display: 'flex', justifyContent: 'center', alignItems: 'center',
                    transition: 'all 0.2s ease',
                    border: isSelected ? '2px solid var(--color-primary)' : '2px solid transparent'
                  }}>
                    <Icon size={24} />
                  </div>
                  <span className="body-sm" style={{ fontSize: '11px', fontWeight: isSelected ? 600 : 400 }}>{c.id}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Date */}
        <div>
          <label className="input-label">Tanggal</label>
          <div style={{ position: 'relative' }}>
            <input 
              type="date" 
              className="input-field" 
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            {isFromScan && <Check size={16} color="var(--color-secondary)" style={{ position: 'absolute', right: '16px', top: '14px' }} />}
          </div>
        </div>

        {/* Note */}
        <div>
          <label className="input-label">Catatan (Opsional)</label>
          <textarea 
            className="input-field" 
            rows={3} 
            placeholder="Tulis rincian transaksi..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
      </div>

      {/* Sticky Bottom Actions */}
      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, padding: '16px', backgroundColor: 'var(--color-surface-container-lowest)', borderTop: '1px solid var(--color-surface-container)', display: 'flex', gap: '16px', zIndex: 30, maxWidth: '480px', margin: '0 auto' }}>
        <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => navigate(-1)}>Batal</button>
        <button 
          className="btn btn-primary" 
          style={{ flex: 2, opacity: (!amount || !category) ? 0.5 : 1, cursor: (!amount || !category) ? 'not-allowed' : 'pointer' }} 
          onClick={handleSave}
          disabled={!amount || !category}
        >
          Simpan
        </button>
      </div>
    </div>
  );
};
