import React, { createContext, useContext, useState, useEffect } from 'react';

const FinanceContext = createContext();

const initialDummyData = {
  transactions: [
    { id: '1', type: 'expense', category: 'Makanan', amount: 50000, date: new Date().toISOString(), note: 'Makan siang' },
    { id: '2', type: 'income', category: 'Gaji', amount: 15000000, date: new Date(new Date().setDate(1)).toISOString(), note: 'Gaji bulanan' },
    { id: '3', type: 'expense', category: 'Transport', amount: 100000, date: new Date(new Date().setDate(new Date().getDate() - 1)).toISOString(), note: 'Isi Bensin' },
    { id: '4', type: 'expense', category: 'Tagihan', amount: 350000, date: new Date(new Date().setDate(new Date().getDate() - 2)).toISOString(), note: 'Listrik' },
  ],
  budgets: {
    total: 10000000,
    groups: [
      { id: 'needs', name: 'Kebutuhan Pokok', allocation: 50 },
      { id: 'wants', name: 'Keinginan', allocation: 30 },
      { id: 'savings', name: 'Tabungan', allocation: 20 },
    ]
  },
  bills: [
    { id: '1', name: 'Listrik PLN', category: 'Listrik', amount: 350000, dueDate: new Date(new Date().setDate(20)).toISOString(), status: 'menunggu' },
    { id: '2', name: 'Internet', category: 'Internet', amount: 450000, dueDate: new Date(new Date().setDate(new Date().getDate() + 2)).toISOString(), status: 'belum_dibayar' },
    { id: '3', name: 'Air PDAM', category: 'Air', amount: 120000, dueDate: new Date(new Date().setDate(15)).toISOString(), status: 'lunas' },
  ],
  loans: [
    { id: '1', name: 'KPR', category: 'Properti', totalAmount: 500000000, remainingAmount: 450000000, monthlyInstallment: 4000000, totalTenor: 120, remainingTenor: 108, progress: 10 },
    { id: '2', name: 'Kredit Motor', category: 'Kendaraan', totalAmount: 20000000, remainingAmount: 15000000, monthlyInstallment: 1000000, totalTenor: 20, remainingTenor: 15, progress: 25 },
  ],
  autoReportSettings: {
    enabled: false,
    emails: ['budi@financehub.local'],
    schedule: 'akhir_bulan',
    format: 'pdf',
    segments: ['summary', 'expenses', 'budget']
  }
};

export const FinanceProvider = ({ children }) => {
  const [activeProfile, setActiveProfile] = useState(() => {
    return localStorage.getItem('financehub_active_profile') || 'Default';
  });

  const [profiles, setProfiles] = useState(() => {
    const savedProfiles = localStorage.getItem('financehub_profiles');
    return savedProfiles ? JSON.parse(savedProfiles) : ['Default', 'Pasangan', 'Anak'];
  });

  const [data, setData] = useState(() => {
    const saved = localStorage.getItem(`financehub_data_${activeProfile}`);
    if (saved) {
      return JSON.parse(saved);
    }
    return initialDummyData;
  });

  // Save active profile and profile list
  useEffect(() => {
    localStorage.setItem('financehub_active_profile', activeProfile);
    localStorage.setItem('financehub_profiles', JSON.stringify(profiles));
  }, [activeProfile, profiles]);

  // Save data whenever it changes
  useEffect(() => {
    localStorage.setItem(`financehub_data_${activeProfile}`, JSON.stringify(data));
  }, [data, activeProfile]);

  const switchProfile = (profileName) => {
    if (!profiles.includes(profileName)) {
      setProfiles([...profiles, profileName]);
    }
    setActiveProfile(profileName);
    
    // Load data for the new profile
    const saved = localStorage.getItem(`financehub_data_${profileName}`);
    if (saved) {
      setData(JSON.parse(saved));
    } else {
      setData(initialDummyData);
    }
  };

  const addTransaction = (transaction) => {
    setData(prev => ({
      ...prev,
      transactions: [{ ...transaction, id: Date.now().toString() }, ...prev.transactions]
    }));
  };

  const addBill = (bill) => {
    setData(prev => ({
      ...prev,
      bills: [{ ...bill, id: Date.now().toString(), status: 'belum_dibayar' }, ...prev.bills]
    }));
  };

  const addDebt = (debt) => {
    setData(prev => ({
      ...prev,
      loans: [{ ...debt, id: Date.now().toString(), progress: 0 }, ...prev.loans]
    }));
  };

  const editDebt = (id, updatedDebt) => {
    setData(prev => ({
      ...prev,
      loans: prev.loans.map(loan => loan.id === id ? { ...loan, ...updatedDebt } : loan)
    }));
  };

  const deleteTransaction = (id) => {
    setData(prev => ({
      ...prev,
      transactions: prev.transactions.filter(t => t.id !== id)
    }));
  };

  const deleteBill = (id) => {
    setData(prev => ({
      ...prev,
      bills: prev.bills.filter(b => b.id !== id)
    }));
  };

  const deleteDebt = (id) => {
    setData(prev => ({
      ...prev,
      loans: prev.loans.filter(l => l.id !== id)
    }));
  };

  const payDebt = (id) => {
    setData(prev => ({
      ...prev,
      loans: prev.loans.map(loan => {
        if (loan.id === id) {
          const newRemaining = Math.max(0, loan.remainingAmount - loan.monthlyInstallment);
          const newRemainingTenor = Math.max(0, loan.remainingTenor - 1);
          const totalPaid = loan.totalAmount - newRemaining;
          const newProgress = Math.min(100, (totalPaid / loan.totalAmount) * 100);
          return { ...loan, remainingAmount: newRemaining, remainingTenor: newRemainingTenor, progress: newProgress };
        }
        return loan;
      })
    }));
  };

  const updateBudgetTotal = (newTotal) => {
    setData(prev => ({
      ...prev,
      budgets: { ...prev.budgets, total: newTotal }
    }));
  };

  const markBillPaid = (billId) => {
    setData(prev => ({
      ...prev,
      bills: prev.bills.map(b => b.id === billId ? { ...b, status: 'lunas' } : b)
    }));
    // Optional: Auto-create a transaction here for consistency
  };

  // Calculate totals
  const totalIncome = data.transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = data.transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const currentBalance = totalIncome - totalExpense;

  const updateAutoReportSettings = (settings) => {
    setData(prev => ({
      ...prev,
      autoReportSettings: settings
    }));
  };

  const value = {
    ...data,
    activeProfile,
    profiles,
    switchProfile,
    addTransaction,
    addBill,
    addDebt,
    deleteTransaction,
    deleteBill,
    editDebt,
    deleteDebt,
    payDebt,
    updateBudgetTotal,
    markBillPaid,
    updateAutoReportSettings,
    totalIncome,
    totalExpense,
    currentBalance,
  };

  return (
    <FinanceContext.Provider value={value}>
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => useContext(FinanceContext);
