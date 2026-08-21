import React, { useState } from 'react';
import { X, FileText, FileSpreadsheet, Send } from 'lucide-react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { formatRupiah, formatDate } from '../utils/formatters';

export const ExportModal = ({ isOpen, onClose, transactions, autoReportSettings }) => {
  const [format, setFormat] = useState('pdf');

  if (!isOpen) return null;

  const handleExport = () => {
    if (format === 'pdf') {
      exportPDF();
    } else {
      exportCSV();
    }
    onClose();
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(20);
    doc.text('Laporan Keuangan KDS Finance Hub', 14, 22);
    doc.setFontSize(11);
    doc.text(`Tanggal Cetak: ${formatDate(new Date().toISOString())}`, 14, 30);

    // Summary
    const expenseTxs = transactions.filter(t => t.type === 'expense');
    const incomeTxs = transactions.filter(t => t.type === 'income');
    const totalExpense = expenseTxs.reduce((sum, t) => sum + t.amount, 0);
    const totalIncome = incomeTxs.reduce((sum, t) => sum + t.amount, 0);

    doc.text(`Total Pemasukan: ${formatRupiah(totalIncome)}`, 14, 45);
    doc.text(`Total Pengeluaran: ${formatRupiah(totalExpense)}`, 14, 52);
    doc.text(`Saldo: ${formatRupiah(totalIncome - totalExpense)}`, 14, 59);

    // Table
    const tableData = transactions.map(t => [
      formatDate(t.date),
      t.type === 'expense' ? 'Pengeluaran' : 'Pemasukan',
      t.category,
      formatRupiah(t.amount),
      t.note || '-'
    ]);

    doc.autoTable({
      startY: 70,
      head: [['Tanggal', 'Tipe', 'Kategori', 'Jumlah', 'Catatan']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [0, 50, 138] } // primary color
    });

    doc.save('KDS_FinanceHub_Report.pdf');
  };

  const exportCSV = () => {
    const headers = ['Tanggal', 'Tipe', 'Kategori', 'Jumlah', 'Catatan'];
    const rows = transactions.map(t => [
      t.date.split('T')[0],
      t.type,
      t.category,
      t.amount,
      `"${(t.note || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(e => e.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'KDS_FinanceHub_Report.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: '480px', backgroundColor: 'var(--color-surface-container-lowest)', borderTopLeftRadius: '24px', borderTopRightRadius: '24px', padding: '24px', position: 'relative' }}>
        
        <button onClick={onClose} style={{ position: 'absolute', right: '16px', top: '16px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-on-surface-variant)' }}>
          <X size={24} />
        </button>
        
        <h3 className="headline-md mb-md">Unduh Laporan</h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
          <div 
            onClick={() => setFormat('pdf')}
            style={{ border: format === 'pdf' ? '2px solid var(--color-primary)' : '1px solid var(--color-outline-variant)', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer', backgroundColor: format === 'pdf' ? 'var(--color-surface-container)' : 'white' }}
          >
            <FileText size={32} color={format === 'pdf' ? 'var(--color-primary)' : 'var(--color-on-surface-variant)'} />
            <span style={{ fontWeight: 600, color: format === 'pdf' ? 'var(--color-primary)' : 'var(--color-on-surface)' }}>PDF</span>
          </div>
          <div 
            onClick={() => setFormat('excel')}
            style={{ border: format === 'excel' ? '2px solid var(--color-primary)' : '1px solid var(--color-outline-variant)', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer', backgroundColor: format === 'excel' ? 'var(--color-surface-container)' : 'white' }}
          >
            <FileSpreadsheet size={32} color={format === 'excel' ? 'var(--color-primary)' : 'var(--color-on-surface-variant)'} />
            <span style={{ fontWeight: 600, color: format === 'excel' ? 'var(--color-primary)' : 'var(--color-on-surface)' }}>Excel (CSV)</span>
          </div>
        </div>

        {autoReportSettings?.enabled && (
          <div style={{ backgroundColor: 'var(--color-secondary-container)', padding: '12px', borderRadius: '12px', marginBottom: '24px', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
            <Send size={20} color="var(--color-on-secondary-container)" style={{ marginTop: '2px' }} />
            <div>
              <p className="body-sm" style={{ fontWeight: 600, color: 'var(--color-on-secondary-container)' }}>Pengiriman Otomatis Aktif</p>
              <p style={{ fontSize: '12px', color: 'var(--color-on-secondary-container)', marginTop: '4px' }}>
                Laporan ini juga akan dikirim ke {autoReportSettings.emails[0]} setiap {autoReportSettings.schedule === 'akhir_bulan' ? 'akhir bulan' : 'awal bulan'}.
              </p>
            </div>
          </div>
        )}

        <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleExport}>
          Unduh Sekarang
        </button>
      </div>
    </div>
  );
};
