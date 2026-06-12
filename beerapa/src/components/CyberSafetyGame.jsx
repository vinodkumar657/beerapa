import React, { useState } from 'react';
import { ShieldAlert, ShieldCheck, ArrowRight, RefreshCw, X, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { cyberSafetyGameData } from '../data/learningData';

export default function CyberSafetyGame({ onClose, language = 'en', onAwardBadge }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState(null); // null, 'safe', 'scam'
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  const currentScenario = cyberSafetyGameData[currentIndex];

  const handleAnswer = (answer) => {
    if (showExplanation) return; // prevent multiple clicks
    
    setUserAnswer(answer);
    const correct = (answer === 'scam' && currentScenario.isScam) || (answer === 'safe' && !currentScenario.isScam);
    if (correct) {
      setScore(prev => prev + 1);
    }
    setShowExplanation(true);
  };

  const handleNext = () => {
    setUserAnswer(null);
    setShowExplanation(false);
    
    if (currentIndex + 1 < cyberSafetyGameData.length) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setGameOver(true);
      // If score is high, award Cyber Safety Champion badge
      if (score >= 4 || (score === 3 && currentIndex === 4)) {
        if (onAwardBadge) onAwardBadge('Cyber Safety Champion');
      }
    }
  };

  const restartGame = () => {
    setCurrentIndex(0);
    setUserAnswer(null);
    setShowExplanation(false);
    setScore(0);
    setGameOver(false);
  };

  return (
    <div className="simulator-overlay">
      <div className="glass-card" style={{ maxWidth: '500px', width: '100%', padding: '24px', position: 'relative', overflow: 'hidden' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--card-border)', paddingBottom: '15px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldAlert color="var(--primary-color)" size={24} />
            <h3 style={{ fontSize: '20px', fontWeight: '800' }}>
              {language === 'en' ? 'Cyber Safety Game' : 'సైబర్ భద్రత ఆట'}
            </h3>
          </div>
          <button 
            onClick={onClose}
            className="action-btn-circle"
            title={language === 'en' ? 'Close Game' : 'ఆట మూసివేయి'}
          >
            <X size={20} />
          </button>
        </div>

        {!gameOver ? (
          <div>
            {/* Step Counter */}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '15px' }}>
              <span>{language === 'en' ? `Message ${currentIndex + 1} of ${cyberSafetyGameData.length}` : `సందేశం ${currentIndex + 1} / ${cyberSafetyGameData.length}`}</span>
              <span>{language === 'en' ? `Score: ${score}` : `పాయింట్లు: ${score}`}</span>
            </div>

            {/* Progress dots */}
            <div style={{ display: 'flex', gap: '6px', marginBottom: '24px' }}>
              {cyberSafetyGameData.map((_, idx) => (
                <div 
                  key={idx}
                  style={{
                    height: '6px',
                    flex: 1,
                    borderRadius: '3px',
                    backgroundColor: idx === currentIndex ? 'var(--primary-color)' : idx < currentIndex ? 'var(--secondary-color)' : 'var(--card-border)',
                    transition: 'all 0.3s ease'
                  }}
                />
              ))}
            </div>

            {/* Fake Phone Screen for Message */}
            <div className="chat-window" style={{ marginBottom: '24px', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ backgroundColor: '#1E293B', padding: '10px 16px', display: 'flex', alignItems: 'center', gap: '10px', color: 'white' }}>
                <div style={{ width: '30px', height: '30px', borderRadius: '50%', backgroundColor: 'var(--accent-color)', color: '#1F2937', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '12px' }}>
                  💬
                </div>
                <div>
                  <h4 style={{ fontSize: '13px', fontWeight: '700', color: 'white' }}>{currentScenario.sender}</h4>
                  <span style={{ fontSize: '10px', opacity: 0.7 }}>SMS • {language === 'en' ? 'Just now' : 'ఇప్పుడే'}</span>
                </div>
              </div>

              <div className="chat-bubble-container" style={{ minHeight: '140px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <div className="chat-bubble received" style={{ width: '100%' }}>
                  <p style={{ fontSize: '15px', fontWeight: '500', lineHeight: '1.5' }}>
                    {language === 'en' ? currentScenario.message : currentScenario.messageTe}
                  </p>
                </div>
              </div>
            </div>

            {/* Game Options Panel */}
            {!showExplanation ? (
              <div className="game-options-panel" style={{ padding: 0 }}>
                <button 
                  className="btn-secondary btn-game" 
                  onClick={() => handleAnswer('safe')}
                  style={{ borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <ShieldCheck size={20} />
                  <span>{language === 'en' ? 'Safe' : 'సురక్షితం'}</span>
                </button>
                <button 
                  className="btn-accent btn-game" 
                  onClick={() => handleAnswer('scam')}
                  style={{ backgroundColor: '#DC2626', color: 'white', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <AlertTriangle size={20} />
                  <span>{language === 'en' ? 'Scam' : 'మోసం'}</span>
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {/* Result Alert */}
                <div style={{
                  padding: '16px',
                  borderRadius: '12px',
                  backgroundColor: ((userAnswer === 'scam' && currentScenario.isScam) || (userAnswer === 'safe' && !currentScenario.isScam))
                    ? 'rgba(16, 185, 129, 0.1)' 
                    : 'rgba(220, 38, 38, 0.1)',
                  border: '1px solid ' + (((userAnswer === 'scam' && currentScenario.isScam) || (userAnswer === 'safe' && !currentScenario.isScam)) ? 'var(--secondary-color)' : '#DC2626'),
                  display: 'flex',
                  gap: '12px',
                  alignItems: 'flex-start'
                }}>
                  {((userAnswer === 'scam' && currentScenario.isScam) || (userAnswer === 'safe' && !currentScenario.isScam)) ? (
                    <CheckCircle2 color="var(--secondary-color)" size={24} style={{ flexShrink: 0 }} />
                  ) : (
                    <AlertTriangle color="#DC2626" size={24} style={{ flexShrink: 0 }} />
                  )}
                  <div>
                    <h4 style={{
                      fontWeight: '700',
                      fontSize: '15px',
                      color: ((userAnswer === 'scam' && currentScenario.isScam) || (userAnswer === 'safe' && !currentScenario.isScam))
                        ? 'var(--secondary-color)' 
                        : '#DC2626'
                    }}>
                      {((userAnswer === 'scam' && currentScenario.isScam) || (userAnswer === 'safe' && !currentScenario.isScam))
                        ? (language === 'en' ? 'Correct Answer!' : 'సరైన సమాధానం!')
                        : (language === 'en' ? 'Incorrect Choice!' : 'తప్పు సమాధానం!')}
                    </h4>
                    <p style={{ fontSize: '13px', color: 'var(--text-color)', marginTop: '6px', lineHeight: '1.5' }}>
                      {language === 'en' ? currentScenario.explanation : currentScenario.explanationTe}
                    </p>
                  </div>
                </div>

                <button 
                  className="btn-primary" 
                  onClick={handleNext}
                  style={{ width: '100%', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                >
                  <span>{language === 'en' ? 'Next Message' : 'తదుపరి సందేశం'}</span>
                  <ArrowRight size={18} />
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Game Over Screen */
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', color: 'var(--secondary-color)' }}>
              <ShieldCheck size={44} />
            </div>

            <h3 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '8px' }}>
              {language === 'en' ? 'Training Completed!' : 'శిక్షణ పూర్తయింది!'}
            </h3>
            <p style={{ fontSize: '15px', color: 'var(--text-muted)', marginBottom: '24px' }}>
              {language === 'en' 
                ? `You correctly identified ${score} out of ${cyberSafetyGameData.length} messages.` 
                : `మీరు ${cyberSafetyGameData.length} సందేశాలలో ${score} సందేశాలను సరిగ్గా గుర్తించారు.`}
            </p>

            {/* Award check */}
            {score >= 4 ? (
              <div className="glass-card" style={{ padding: '16px', border: '1px solid var(--secondary-color)', backgroundColor: 'rgba(16, 185, 129, 0.05)', marginBottom: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '32px' }}>🏆</span>
                <div>
                  <h4 style={{ fontWeight: '700', fontSize: '16px', color: 'var(--secondary-color)' }}>
                    {language === 'en' ? 'Badge Unlocked!' : 'బ్యాడ్జ్ లభించింది!'}
                  </h4>
                  <p style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-color)', marginTop: '4px' }}>
                    🛡️ {language === 'en' ? 'Cyber Safety Champion' : 'సైబర్ సేఫ్టీ ఛాంపియన్'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="glass-card" style={{ padding: '16px', border: '1px solid var(--accent-color)', backgroundColor: 'rgba(245, 158, 11, 0.05)', marginBottom: '24px' }}>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  {language === 'en' 
                    ? 'Score at least 4 out of 5 to unlock the "Cyber Safety Champion" badge. Try again!' 
                    : 'బ్యాడ్జ్ పొందడానికి 5 లో కనీసం 4 సరైన జవాబులు చెప్పాలి. మళ్లీ ప్రయత్నించండి!'}
                </p>
              </div>
            )}

            <div style={{ display: 'flex', gap: '12px' }}>
              <button className="btn-outline" onClick={restartGame} style={{ flex: 1, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <RefreshCw size={16} />
                <span>{language === 'en' ? 'Play Again' : 'మళ్లీ ఆడండి'}</span>
              </button>
              <button className="btn-secondary" onClick={onClose} style={{ flex: 1, borderRadius: '12px' }}>
                {language === 'en' ? 'Close' : 'ముగించు'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
