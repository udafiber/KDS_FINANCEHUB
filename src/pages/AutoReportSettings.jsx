import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Plus, Trash2, Check } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';

export const AutoReportSettings = () => {
  const navigate = useNavigate();
  const { autoReportSettings, updateAutoReportSettings } = useFinance();
  
  const [enabled, setEnabled] = useState(autoReportSettings.enabled);
  const [emails, setEmails] = useState(autoReportSettings.emails.length ? autoReportSettings.emails : ['']);
  const [schedule, setSchedule] = useState(autoReportSettings.schedule);
  const [format, setFormat] = useState(autoReportSettings.format);
  const [segments, setSegments] = useState(autoReportSettings.segments);
  const [showSuccess, setShowSuccess] = useState(false);

  const toggleSegment = (id) => {
    if (segments.includes(id)) {
      setSegments(segments.filter(s => s !== id));
    } else {
      setSegments([...segments, id]);
    }
  };

  const handleSave = () => {
    updateAutoReportSettings({
      enabled,
      emails: emails.filter(e => e.trim() !== ''),
      schedule,
      format,
      segments
    });
    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
      navigate(-1);
    }, 2000);
  };

  return (
    <div style={{ paddingBottom: '100px', backgroundColor: 'var(--color-surface-container-lowest)', minHeight: '100vh' }}>
      <header className="app-header">
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
          <ArrowLeft size={24} color="var(--color-on-surface)" />
        </button>
        <h2 className="headline-md" style={{ fontSize: '16px' }}>Laporan Otomatis</h2>
        <div style={{ width: 24 }}></div>
      </header>

      <div className="p-md flex-col gap-lg mt-md">
        {/* Toggle Enable */}
        <div className="card flex justify-between items-center" style={{ padding: '16px' }}>
          <div>
            <h4 style={{ fontWeight: 600 }}>Aktifkan Laporan</h4>
            <p className="body-sm" style={{ fontSize: '12px' }}>Kirim laporan rutin ke email</p>
          </div>
          <label style={{ display: 'inline-flex', alignItems: 'center', cursor: 'pointer' }}>
            <input 
              type="checkbox" 
              checked={enabled} 
              onChange={(e) => setEnabled(e.target.checked)}
              style={{ width: '20px', height: '20px', accentColor: 'var(--color-primary)' }} 
            />
          </label>
        </div>

        {enabled && (
          <>
            {/* Emails */}
            <div>
              <label className="input-label">Tujuan Email</label>
              {emails.map((email, idx) => (
                <div key={idx} className="flex gap-sm mb-sm items-center">
                  <input 
                    type="email" 
                    className="input-field" 
                    value={email}
                    onChange={(e) => {
                      const newEmails = [...emails];
                      newEmails[idx] = e.target.value;
                      setEmails(newEmails);
                    }}
                    placeholder="nama@email.com"
                  />
                  {emails.length > 1 && (
                    <button 
                      onClick={() => setEmails(emails.filter((_, i) => i !== idx))}
                      style={{ background: 'none', border: 'none', color: 'var(--color-error)', cursor: 'pointer' }}
                    >
                      <Trash2 size={20} />
                    </button>
                  )}
                </div>
              ))}
              <button 
                onClick={() => setEmails([...emails, ''])}
                style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontWeight: 600, fontSize: '14px', display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', marginTop: '8px' }}
              >
                <Plus size={16} /> Tambah Email Lain
              </button>
            </div>

            {/* Schedule */}
            <div>
              <label className="input-label">Jadwal Pengiriman</label>
              <div className="flex-col gap-sm">
                <label className="flex items-center gap-sm">
                  <input type="radio" name="schedule" checked={schedule === 'tanggal_1'} onChange={() => setSchedule('tanggal_1')} style={{ accentColor: 'var(--color-primary)' }} />
                  <span className="body-sm">Setiap tanggal 1 (Awal bulan)</span>
                </label>
                <label className="flex items-center gap-sm">
                  <input type="radio" name="schedule" checked={schedule === 'akhir_bulan'} onChange={() => setSchedule('akhir_bulan')} style={{ accentColor: 'var(--color-primary)' }} />
                  <span className="body-sm">Akhir bulan berjalan</span>
                </label>
              </div>
            </div>

            {/* Segments */}
            <div>
              <label className="input-label">Isi Laporan</label>
              <div className="flex-col gap-sm">
                {[
                  { id: 'summary', label: 'Ringkasan Saldo' },
                  { id: 'expenses', label: 'Rincian Pengeluaran' },
                  { id: 'budget', label: 'Status Anggaran (Budget)' },
                  { id: 'bills', label: 'Aktivitas Tagihan' }
                ].map(seg => (
                  <label key={seg.id} className="flex items-center gap-sm">
                    <input 
                      type="checkbox" 
                      checked={segments.includes(seg.id)}
                      onChange={() => toggleSegment(seg.id)}
                      style={{ accentColor: 'var(--color-primary)' }} 
                    />
                    <span className="body-sm">{seg.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Format */}
            <div>
              <label className="input-label">Format File Lampiran</label>
              <div className="flex gap-md">
                <button 
                  style={{ flex: 1, padding: '12px', borderRadius: '8px', border: format === 'pdf' ? '2px solid var(--color-primary)' : '1px solid var(--color-outline-variant)', backgroundColor: format === 'pdf' ? 'var(--color-surface-container)' : 'white', fontWeight: 600, color: format === 'pdf' ? 'var(--color-primary)' : 'var(--color-on-surface)' }}
                  onClick={() => setFormat('pdf')}
                >
                  PDF
                </button>
                <button 
                  style={{ flex: 1, padding: '12px', borderRadius: '8px', border: format === 'excel' ? '2px solid var(--color-primary)' : '1px solid var(--color-outline-variant)', backgroundColor: format === 'excel' ? 'var(--color-surface-container)' : 'white', fontWeight: 600, color: format === 'excel' ? 'var(--color-primary)' : 'var(--color-on-surface)' }}
                  onClick={() => setFormat('excel')}
                >
                  Excel (CSV)
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Sticky Bottom Actions */}
      <div style={{ position: 'fixed', bottom: '0', left: '0', right: '0', padding: '16px', background: 'var(--color-surface)', borderTop: '1px solid var(--color-outline)', zIndex: 10, maxWidth: '480px', margin: '0 auto' }}>
        <button 
          className="btn btn-primary" 
          style={{ width: '100%', opacity: enabled ? 1 : 0.5 }} 
          disabled={!enabled}
          onClick={handleSave}
        >
          Simpan Pengaturan
        </button>
      </div>

      {showSuccess && (
        <div style={{ position: 'fixed', top: '16px', left: '50%', transform: 'translateX(-50%)', backgroundColor: 'var(--color-tertiary)', color: 'white', padding: '12px 24px', borderRadius: '24px', zIndex: 100, boxShadow: 'var(--shadow-level-2)', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Check size={18} />
          <span style={{ fontSize: '14px', fontWeight: 500 }}>Tersimpan!</span>
        </div>
      )}
    </div>
  );
};
