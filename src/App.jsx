import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { FinanceProvider } from './context/FinanceContext';
import { AppLayout } from './components/Layout/AppLayout';
import { Dashboard } from './pages/Dashboard';
import { AddTransaction } from './pages/AddTransaction';
import { Transactions } from './pages/Transactions';
import { Budget } from './pages/Budget';
import { Bills } from './pages/Bills';
import { Debt } from './pages/Debt';
import { Reports } from './pages/Reports';
import { Insights } from './pages/Insights';
import { AutoReportSettings } from './pages/AutoReportSettings';

function App() {
  return (
    <FinanceProvider>
      <BrowserRouter>
        <Routes>
          {/* Routes with Bottom Nav */}
          <Route element={<AppLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/budget" element={<Budget />} />
            <Route path="/bills" element={<Bills />} />
            <Route path="/reports" element={<Reports />} />
          </Route>
          
          {/* Full Screen Routes without Bottom Nav */}
          <Route path="/add-transaction" element={<AddTransaction />} />
          <Route path="/debt" element={<Debt />} />
          <Route path="/insights" element={<Insights />} />
          <Route path="/settings/reports" element={<AutoReportSettings />} />
        </Routes>
      </BrowserRouter>
    </FinanceProvider>
  );
}

export default App;
