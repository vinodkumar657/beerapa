import React, { useState } from 'react';
import { QrCode, Lock, CheckCircle, X, Smartphone, AlertCircle, IndianRupee } from 'lucide-react';

export default function UpiSimulator({ onClose, language = 'en', onComplete }) {
  const [step, setStep] = useState('intro'); // intro, scan, details, pin, loading, success
  const [amount, setAmount] = useState('');
  const [pin, setPin] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Generate success chime using browser Web Audio API
  const playSuccessAudio = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioContext();
      const now = ctx.currentTime;

      // Note 1 (E5)
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(659.25, now);
      gain1.gain.setValueAtTime(0.1, now);
      gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.3);

      // Note 2 (A5)
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(880.00, now + 0.12);
      gain2.gain.setValueAtTime(0.12, now + 0.12);
      gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.12);
      osc2.stop(now + 0.5);
    } catch (e) {
      console.warn('Browser AudioContext blocked or not supported:', e);
    }
  };

  const handleStartScan = () => {
    setStep('scan');
  };

  const handleScanSuccess = () => {
    setStep('details');
  };

  const handleDetailsSubmit = () => {
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) {
      setErrorMessage(language === 'en' ? 'Please enter a valid amount.' : 'దయచేసి సరైన మొత్తాన్ని నమోదు చేయండి.');
      return;
    }
    if (amt > 5000) {
      setErrorMessage(language === 'en' ? 'Limit is ₹5,000 for this educational demo.' : 'ఈ ప్రాక్టీస్ కోసం గరిష్ట పరిమితి ₹5,000 మాత్రమే.');
      return;
    }
    setErrorMessage('');
    setStep('pin');
  };

  const handleKeyClick = (val) => {
    if (pin.length < 4) {
      setPin(prev => prev + val);
    }
  };

  const handleKeyDelete = () => {
    setPin(prev => prev.slice(0, -1));
  };

  const handlePinSubmit = () => {
    if (pin.length !== 4) {
      setErrorMessage(language === 'en' ? 'Please enter a 4-digit PIN.' : 'దయచేసి 4 అంకెల పిన్ నమోదు చేయండి.');
      return;
    }
    setErrorMessage('');
    setStep('loading');
    setTimeout(() => {
      setStep('success');
      playSuccessAudio();
      if (onComplete) onComplete();
    }, 1500);
  };

  const resetSimulator = () => {
    setStep('intro');
    setAmount('');
    setPin('');
    setErrorMessage('');
  };

  return (
    <div className="simulator-overlay">
      <div className="phone-shell">
        <div className="phone-screen">
          {/* Top Bar */}
          <div className="phone-header">
            <span>⚡ DigiPay Simulator</span>
            <span>4G 📶 10:45 AM</span>
          </div>

          {/* Close button */}
          <button 
            onClick={onClose}
            className="action-btn-circle" 
            style={{ 
              position: 'absolute', 
              top: '45px', 
              right: '15px', 
              zIndex: 10, 
              backgroundColor: 'rgba(255, 255, 255, 0.9)',
              color: '#111',
              boxShadow: 'var(--shadow-sm)'
            }}
            title={language === 'en' ? 'Close Simulator' : 'సిమ్యులేటర్ మూసివేయి'}
          >
            <X size={20} />
          </button>

          {/* Intro Step */}
          {step === 'intro' && (
            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between', backgroundColor: '#F8FAFC' }}>
              <div style={{ textAlign: 'center', marginTop: '40px' }}>
                <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: 'rgba(30, 58, 138, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', color: 'var(--primary-color)' }}>
                  <Smartphone size={40} />
                </div>
                <h3 style={{ fontSize: '20px', fontWeight: '800', marginBottom: '10px' }}>
                  {language === 'en' ? 'Practice UPI Payment' : 'UPI చెల్లింపు ప్రాక్టీస్'}
                </h3>
                <p style={{ fontSize: '14px', color: 'var(--text-muted)', lineHeight: '1.6' }}>
                  {language === 'en' 
                    ? 'Learn how to scan a QR code and make safe mobile payments. This is a practice simulation - no real money will be transferred.' 
                    : 'క్యూఆర్ కోడ్‌ను స్కాన్ చేయడం మరియు సురక్షితమైన మొబైల్ పేమెంట్లు చేయడం నేర్చుకోండి. ఇది కేవలం ప్రాక్టీస్ మాత్రమే - మీ బ్యాంక్ నుండి ఎటువంటి డబ్బు కట్ అవ్వదు.'}
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div className="glass-card" style={{ padding: '12px', border: '1px solid var(--accent-color)', display: 'flex', gap: '10px', alignItems: 'flex-start', background: 'rgba(245, 158, 11, 0.05)' }}>
                  <AlertCircle size={20} color="var(--accent-color)" style={{ flexShrink: 0 }} />
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'left', fontWeight: '500' }}>
                    {language === 'en' 
                      ? 'Safety Rule #1: You NEVER need to enter your UPI PIN to receive money. Only enter your PIN while sending money.' 
                      : 'భద్రతా నియమం #1: ఇతరుల నుండి డబ్బులు అందుకోవడానికి మీ UPI పిన్ నమోదు చేయాల్సిన అవసరం లేదు. కేవలం డబ్బు పంపడానికి మాత్రమే పిన్ కొట్టాలి.'}
                  </span>
                </div>

                <button className="btn-primary" onClick={handleStartScan} style={{ width: '100%', borderRadius: '12px' }}>
                  {language === 'en' ? 'Start Learning UPI' : 'UPI నేర్చుకోవడం ప్రారంభించండి'}
                </button>
              </div>
            </div>
          )}

          {/* Scan QR Step */}
          {step === 'scan' && (
            <div className="upi-scan-camera">
              <div style={{ position: 'absolute', top: '50px', textAlign: 'center', padding: '0 20px' }}>
                <p style={{ fontSize: '15px', fontWeight: '600' }}>
                  {language === 'en' ? 'Scan Merchant QR Code' : 'వ్యాపారి క్యూఆర్ కోడ్‌ను స్కాన్ చేయండి'}
                </p>
                <p style={{ fontSize: '12px', opacity: 0.8, marginTop: '4px' }}>
                  {language === 'en' ? 'Align the QR code inside the box' : 'క్యూఆర్ కోడ్‌ను సరిగ్గా బాక్స్‌లో ఉంచండి'}
                </p>
              </div>

              {/* Fake QR Scanner Box */}
              <div className="scanner-frame" onClick={handleScanSuccess} style={{ cursor: 'pointer' }}>
                <div className="scanner-line" />
                <QrCode size={100} opacity={0.3} color="white" />
              </div>

              <div style={{ position: 'absolute', bottom: '60px', width: '100%', padding: '0 30px' }}>
                <button className="btn-accent" onClick={handleScanSuccess} style={{ width: '100%', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <QrCode size={18} />
                  {language === 'en' ? 'Simulate QR Scan (Tap)' : 'స్కాన్ చేసినట్లు భావించు (క్లిక్ చేయి)'}
                </button>
              </div>
            </div>
          )}

          {/* Details Step */}
          {step === 'details' && (
            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between', backgroundColor: '#F8FAFC' }}>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: '700', margin: '20px 0 10px', color: 'var(--text-muted)' }}>
                  {language === 'en' ? 'Paying To:' : 'డబ్బులు అందుకునే వారు:'}
                </h3>
                
                {/* Shop detail card */}
                <div style={{ padding: '16px', backgroundColor: 'white', borderRadius: '12px', border: '1px solid var(--card-border)', display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '24px' }}>
                  <div style={{ width: '45px', height: '45px', borderRadius: '50%', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--secondary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '18px' }}>
                    V
                  </div>
                  <div>
                    <h4 style={{ fontWeight: '700', fontSize: '15px' }}>
                      {language === 'en' ? 'Village Agro Fertilizer Store' : 'గ్రామ వ్యవసాయ ఎరువుల కేంద్రం'}
                    </h4>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>UPI ID: villageagro@oksbi</span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-muted)' }}>
                    {language === 'en' ? 'Enter Amount (Max ₹5,000)' : 'మొత్తం నమోదు చేయండి (గరిష్టంగా ₹5,000)'}
                  </label>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <span style={{ position: 'absolute', left: '12px', fontSize: '20px', fontWeight: '700' }}>₹</span>
                    <input 
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
                      style={{ 
                        width: '100%', 
                        paddingLeft: '30px', 
                        fontSize: '22px', 
                        fontWeight: '700',
                        borderRadius: '12px',
                        border: '2px solid var(--card-border)'
                      }}
                    />
                  </div>
                  {errorMessage && (
                    <span style={{ fontSize: '12px', color: '#DC2626', fontWeight: '600', marginTop: '2px' }}>
                      {errorMessage}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <button className="btn-primary" onClick={handleDetailsSubmit} style={{ width: '100%', borderRadius: '12px' }}>
                  {language === 'en' ? 'Proceed to Pay' : 'చెల్లింపుకు ముందుకు సాగండి'}
                </button>
              </div>
            </div>
          )}

          {/* PIN Step */}
          {step === 'pin' && (
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between', backgroundColor: '#F3F4F6' }}>
              <div style={{ padding: '24px', textAlign: 'center' }}>
                <span style={{ fontSize: '14px', color: '#4B5563', fontWeight: '600' }}>State Bank of India</span>
                <h3 style={{ fontSize: '22px', fontWeight: '800', margin: '10px 0 25px' }}>
                  ₹{parseFloat(amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', alignItems: 'center' }}>
                  <span style={{ fontSize: '13px', color: '#4B5563', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Lock size={14} />
                    {language === 'en' ? 'ENTER 4-DIGIT UPI PIN' : '4 అంకెల UPI పిన్ నమోదు చేయండి'}
                  </span>
                  
                  {/* Pin display dots */}
                  <div style={{ display: 'flex', gap: '15px' }}>
                    {[0, 1, 2, 3].map((idx) => (
                      <div 
                        key={idx}
                        style={{
                          width: '14px',
                          height: '14px',
                          borderRadius: '50%',
                          backgroundColor: pin.length > idx ? '#1E293B' : 'transparent',
                          border: '2px solid #9CA3AF',
                          transition: 'background-color 0.1s ease'
                        }}
                      />
                    ))}
                  </div>
                  {errorMessage && (
                    <span style={{ fontSize: '12px', color: '#DC2626', fontWeight: '600' }}>{errorMessage}</span>
                  )}
                </div>
              </div>

              {/* Pin Keypad */}
              <div>
                <div style={{ padding: '10px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #E5E7EB', backgroundColor: '#E5E7EB', fontSize: '12px', fontWeight: '600', color: '#4B5563' }}>
                  <span>To: villageagro@oksbi</span>
                  <span>🔒 Secure Node</span>
                </div>
                <div className="keypad-grid">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                    <button key={num} className="keypad-key" onClick={() => handleKeyClick(num.toString())}>
                      {num}
                    </button>
                  ))}
                  <button className="keypad-key" onClick={handleKeyDelete}>
                    ⌫
                  </button>
                  <button className="keypad-key" onClick={() => handleKeyClick('0')}>
                    0
                  </button>
                  <button className="keypad-key" onClick={handlePinSubmit} style={{ backgroundColor: 'var(--secondary-color)', color: 'white' }}>
                    ✓
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Loading step */}
          {step === 'loading' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', backgroundColor: 'white' }}>
              <div style={{ width: '50px', height: '50px', border: '4px solid var(--card-border)', borderTopColor: 'var(--primary-color)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
              <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
              <h3 style={{ fontSize: '16px', fontWeight: '700', marginTop: '20px' }}>
                {language === 'en' ? 'Securing Transaction...' : 'లావాదేవీ సురక్షితంగా జరుగుతోంది...'}
              </h3>
            </div>
          )}

          {/* Success Step */}
          {step === 'success' && (
            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between', backgroundColor: '#FFFFFF' }}>
              <div style={{ textAlign: 'center', marginTop: '30px' }}>
                <div className="success-check-ring">
                  <CheckCircle size={45} />
                </div>
                <h3 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--secondary-color)', marginBottom: '5px' }}>
                  {language === 'en' ? 'Payment Successful!' : 'చెల్లింపు విజయవంతమైంది!'}
                </h3>
                <span style={{ fontSize: '24px', fontWeight: '800' }}>
                  ₹{parseFloat(amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>
                  Ref No: TXN{Math.floor(Math.random() * 900000000 + 100000000)}
                </p>
              </div>

              {/* Safety highlights */}
              <div className="glass-card" style={{ padding: '16px', backgroundColor: 'rgba(16, 185, 129, 0.05)', border: '1px solid var(--secondary-color)', display: 'flex', flexDirection: 'column', gap: '8px', textAlign: 'left' }}>
                <h4 style={{ fontSize: '13px', fontWeight: '700', color: 'var(--secondary-color)', textTransform: 'uppercase' }}>
                  💡 {language === 'en' ? 'Safety Lessons Learned:' : 'నేర్చుకున్న భద్రతా పాఠాలు:'}
                </h4>
                <ul style={{ paddingLeft: '18px', fontSize: '11px', color: 'var(--text-color)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <li>
                    {language === 'en' 
                      ? 'You entered your PIN because you were SENDING money.' 
                      : 'మీరు డబ్బు పంపుతున్నారు కాబట్టే మీ పిన్ నమోదు చేశారు.'}
                  </li>
                  <li>
                    {language === 'en'
                      ? 'You verified the store name "Village Agro Store" before typing the PIN.'
                      : 'పిన్ కొట్టే ముందు మీరు దుకాణం పేరును సరిచూసుకున్నారు.'}
                  </li>
                  <li>
                    {language === 'en'
                      ? 'Never click links in SMS to receive a payment.'
                      : 'ఎవరైనా డబ్బులు పంపుతామని మెసేజ్ లలో పంపే లింకులను అస్సలు నమ్మకండి.'}
                  </li>
                </ul>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button className="btn-outline" onClick={resetSimulator} style={{ flex: 1, borderRadius: '12px' }}>
                  {language === 'en' ? 'Try Again' : 'మళ్లీ చేయి'}
                </button>
                <button className="btn-secondary" onClick={onClose} style={{ flex: 1, borderRadius: '12px' }}>
                  {language === 'en' ? 'Complete' : 'ముగించు'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
