import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { formatRupiah, formatDate } from '../utils/formatters';
import { Coffee, Car, Home, ShoppingBag, MoreHorizontal, Filter, Search, Plus, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const getIcon = (category) => {
  switch (category) {
    case 'Makanan': return <Coffee size={20} />;
    case 'Transport': return <Car size={20} />;
    case 'Tagihan': return <Home size={20} />;
    case 'Belanja': return <ShoppingBag size={20} />;
    default: return <MoreHorizontal size={20} />;
  }
};

export const Transactions = () => {
  const navigate = useNavigate();
  const { transactions, deleteTransaction } = useFinance();
  const [filterType, setFilterType] = useState('all'); // all, income, expense
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTransactions = transactions.filter(tx => {
    const matchType = filterType === 'all' || tx.type === filterType;
    const matchSearch = (tx.note || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
                        tx.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchType && matchSearch;
  });

  return (
    <div style={{ paddingBottom: '100px' }}>
      <header className="app-header" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '16px' }}>
        <div className="flex justify-between items-center">
          <h2 className="headline-md">Riwayat Transaksi</h2>
          <button style={{ background: 'var(--color-surface-container)', border: 'none', padding: '8px', borderRadius: '50%', color: 'var(--color-primary)' }}>
            <Filter size={20} />
          </button>
        </div>
        
        {/* Search Bar */}
        <div style={{ position: 'relative' }}>
          <Search size={18} color="var(--color-on-surface-variant)" style={{ position: 'absolute', left: '12px', top: '14px' }} />
          <input 
            type="text" 
            className="input-field" 
            placeholder="Cari transaksi..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '40px', borderRadius: '16px' }}
          />
        </div>
      </header>

      <div className="p-md flex-col gap-md">
        {/* Filter Pills */}
        <div className="flex gap-sm" style={{ overflowX: 'auto', paddingBottom: '4px' }}>
          <button 
            className={`btn ${filterType === 'all' ? 'btn-primary' : 'btn-outline'}`}
            style={{ padding: '8px 16px', fontSize: '14px', borderRadius: '20px' }}
            onClick={() => setFilterType('all')}
          >
            Semua
          </button>
          <button 
            className={`btn ${filterType === 'expense' ? 'btn-primary' : 'btn-outline'}`}
            style={{ padding: '8px 16px', fontSize: '14px', borderRadius: '20px' }}
            onClick={() => setFilterType('expense')}
          >
            Pengeluaran
          </button>
          <button 
            className={`btn ${filterType === 'income' ? 'btn-primary' : 'btn-outline'}`}
            style={{ padding: '8px 16px', fontSize: '14px', borderRadius: '20px' }}
            onClick={() => setFilterType('income')}
          >
            Pemasukan
          </button>
        </div>

        {/* Transaction List */}
        <div className="flex-col gap-sm mt-sm">
          {filteredTransactions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--color-on-surface-variant)' }}>
              <p>Tidak ada transaksi yang cocok.</p>
            </div>
          ) : (
            filteredTransactions.map(tx => (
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
                  <p className="body-sm" style={{ fontSize: '12px', marginTop: '2px' }}>{tx.category} • {formatDate(tx.date)}</p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                  <div className="numeric-display" style={{ fontSize: '16px', color: tx.type === 'income' ? 'var(--color-secondary)' : 'var(--color-on-surface)' }}>
                    {tx.type === 'income' ? '+' : '-'}{formatRupiah(tx.amount)}
                  </div>
                  <button onClick={() => deleteTransaction(tx.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-error)', opacity: 0.7, padding: '4px' }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* FAB */}
      <button className="fab" onClick={() => navigate('/add-transaction')}>
        <Plus size={28} />
      </button>
    </div>
  );
};
