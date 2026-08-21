import React, { useState, useRef } from 'react';
import Tesseract from 'tesseract.js';
import { Camera, X, Check, Loader2 } from 'lucide-react';

export const ScanReceipt = ({ onScanComplete, onCancel }) => {
  const [image, setImage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef(null);

  const handleImageCapture = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(URL.createObjectURL(file));
      processImage(file);
    }
  };

  const processImage = async (file) => {
    setIsProcessing(true);
    try {
      const result = await Tesseract.recognize(file, 'eng', {
        logger: m => console.log(m)
      });
      
      const text = result.data.text;
      
      // Basic heuristic to find amount (look for numbers > 1000)
      const amountRegex = /(?:rp|total)?[^\d]*(\d{1,3}(?:[.,]\d{3})*(?:[.,]\d{2})?)/gi;
      let amounts = [];
      let match;
      while ((match = amountRegex.exec(text)) !== null) {
        const cleanNum = parseFloat(match[1].replace(/[.,]/g, ''));
        if (cleanNum > 1000) amounts.push(cleanNum);
      }
      
      // Assume the largest number is the total amount, or last large number
      const extractedAmount = amounts.length > 0 ? Math.max(...amounts) : 0;
      
      // Predict category based on keywords
      const lowerText = text.toLowerCase();
      let category = 'Lainnya';
      if (lowerText.includes('resto') || lowerText.includes('cafe') || lowerText.includes('makan')) category = 'Makanan';
      else if (lowerText.includes('mart') || lowerText.includes('super') || lowerText.includes('toko')) category = 'Belanja';
      else if (lowerText.includes('spbu') || lowerText.includes('parkir') || lowerText.includes('gojek')) category = 'Transport';

      setTimeout(() => {
        setIsProcessing(false);
        onScanComplete({
          amount: extractedAmount,
          category,
          note: 'Hasil scan struk'
        });
      }, 1000);
      
    } catch (error) {
      console.error(error);
      setIsProcessing(false);
      alert('Gagal membaca struk. Silakan isi manual.');
      onCancel();
    }
  };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#000', zIndex: 50, display: 'flex', flexDirection: 'column' }}>
      <header style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button onClick={onCancel} style={{ background: 'none', border: 'none', color: 'white' }}><X size={24} /></button>
        <h3 style={{ color: 'white', margin: 0, fontSize: '16px', fontWeight: 600 }}>Scan Struk</h3>
        <div style={{ width: 24 }}></div>
      </header>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
        {!image ? (
          <>
            <div style={{ width: '280px', height: '400px', border: '2px dashed rgba(255,255,255,0.5)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <p style={{ color: 'white', textAlign: 'center', padding: '20px' }}>Sejajarkan struk di dalam bingkai ini</p>
            </div>
            
            <button 
              onClick={() => fileInputRef.current?.click()}
              style={{ position: 'absolute', bottom: '40px', width: '72px', height: '72px', borderRadius: '50%', backgroundColor: 'white', border: '4px solid var(--color-primary-container)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <Camera size={32} color="var(--color-primary)" />
            </button>
            <input 
              ref={fileInputRef}
              type="file" 
              accept="image/*" 
              capture="environment" 
              style={{ display: 'none' }} 
              onChange={handleImageCapture}
            />
          </>
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
            <img src={image} alt="Receipt" style={{ maxWidth: '100%', maxHeight: '100%', borderRadius: '8px', objectFit: 'contain' }} />
            
            {isProcessing && (
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <Loader2 size={48} color="white" className="spin-animation" style={{ animation: 'spin 2s linear infinite' }} />
                <p style={{ color: 'white', marginTop: '16px', fontWeight: 600 }}>Membaca Struk...</p>
                <style>
                  {`@keyframes spin { 100% { transform: rotate(360deg); } }`}
                </style>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
