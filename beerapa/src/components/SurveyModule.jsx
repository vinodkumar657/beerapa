import React, { useState } from 'react';
import { FileText, ArrowLeft, ArrowRight, ShieldAlert, Award, BookOpen, CheckCircle, RefreshCw, X } from 'lucide-react';
import { surveyData } from '../data/surveyData';

export default function SurveyModule({ onClose, language = 'en', onSurveySubmitted }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [reportCard, setReportCard] = useState(null); // null or generated card data
  const [validationError, setValidationError] = useState('');

  const currentSection = surveyData[currentStep];

  const handleInputChange = (questionId, value) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));
    setValidationError('');
  };

  const handleNext = () => {
    // Validate required fields
    const requiredQuestions = currentSection.questions.filter(q => q.required);
    for (const q of requiredQuestions) {
      if (answers[q.id] === undefined || answers[q.id] === '') {
        setValidationError(
          language === 'en' 
            ? 'Please answer all questions before proceeding.' 
            : 'దయచేసి ముందుకు వెళ్లే ముందు అన్ని ప్రశ్నలకు సమాధానం ఇవ్వండి.'
        );
        return;
      }
    }

    setValidationError('');

    if (currentStep + 1 < surveyData.length) {
      setCurrentStep(prev => prev + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    setValidationError('');
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSubmit = () => {
    // Calculate Score
    let score = 0;
    let maxScore = 150; // 10 scored questions (15 pts max each)
    let risks = [];
    let strengths = [];
    let weaknesses = [];

    // Evaluate answers
    surveyData.forEach(section => {
      section.questions.forEach(q => {
        const answerVal = answers[q.id];
        if (q.options) {
          const selectedOpt = q.options.find(opt => opt.value === answerVal);
          if (selectedOpt && selectedOpt.points !== undefined) {
            score += selectedOpt.points;

            // Gather strengths / weaknesses
            if (selectedOpt.points >= 12) {
              strengths.push(q.text);
            } else if (selectedOpt.points <= 5) {
              weaknesses.push(q.text);
            }
          }
        }
      });
    });

    const percentage = Math.round((score / maxScore) * 100);

    // Determine Literacy Level
    let level = 'Digital Beginner';
    let levelTe = 'డిజిటల్ బిగినర్ (ప్రారంభ స్థాయి)';
    if (percentage > 30 && percentage <= 60) {
      level = 'Digital Learner';
      levelTe = 'డిజిటల్ లెర్నర్ (నేర్చుకునే స్థాయి)';
    } else if (percentage > 60 && percentage <= 85) {
      level = 'Digital User';
      levelTe = 'డిజిటల్ యూజర్ (వినియోగ స్థాయి)';
    } else if (percentage > 85) {
      level = 'Digital Citizen';
      levelTe = 'డిజిటల్ సిటిజెన్ (పౌర స్థాయి)';
    }

    // Risk alerts evaluation
    if (answers['shareOtp'] !== 'never') {
      risks.push({
        type: 'danger',
        text: 'OTP Vulnerability: Sharing OTPs makes you a target for financial bank fraud.',
        textTe: 'OTP ప్రమాదం: బ్యాంకు వివరాలు లేదా OTPలు ఇతరులకు చెప్తే మీ ఖాతా నుండి డబ్బులు దొంగిలిస్తారు.'
      });
    }
    if (answers['fakeLinkClick'] !== 'delete') {
      risks.push({
        type: 'warning',
        text: 'Phishing Vulnerability: Clicking prize links exposes you to viruses or credential theft.',
        textTe: 'ఫేక్ లింకుల ప్రమాదం: బహుమతులు వచ్చాయనే లింకులను నొక్కడం ద్వారా మీ ఫోన్ హ్యాక్ కావచ్చు.'
      });
    }
    if (answers['upiPinSafety'] !== 'only_sending') {
      risks.push({
        type: 'warning',
        text: 'UPI PIN Safety: Believing a PIN is needed to receive money makes you vulnerable to request-money scams.',
        textTe: 'UPI పిన్ అపోహ: డబ్బులు అందుకోవడానికి పిన్ అవసరం అనుకోవడం వల్ల మోసపోయే అవకాశం ఉంది.'
      });
    }

    // Formulate Recommendations
    let recs = [];
    if (percentage <= 45) {
      recs.push(language === 'en' 
        ? 'Complete the guided walkthroughs on this website and practice mobile basic controls.' 
        : 'ఈ వెబ్‌సైట్‌లోని గైడ్‌లను పూర్తిగా చదవండి మరియు ప్రాథమిక మొబైల్ వాడకాన్ని ప్రాక్టీస్ చేయండి.');
    }
    if (answers['upiUsage'] === 'no' || answers['upiPinSafety'] !== 'only_sending') {
      recs.push(language === 'en' 
        ? 'Launch the interactive UPI Simulator on the dashboard to safely practice scanning QR codes and paying.' 
        : 'క్యూఆర్ కోడ్ స్కాన్ చేయడం ఎలాగో నేర్చుకోవడానికి డ్యాష్‌బోర్డ్‌లోని UPI సిమ్యులేటర్‌ను ఉపయోగించండి.');
    }
    if (answers['shareOtp'] !== 'never' || answers['fakeLinkClick'] !== 'delete') {
      recs.push(language === 'en' 
        ? 'Play the Cyber Safety Game on the dashboard to learn the difference between scam messages and safe alerts.' 
        : 'మోసపూరిత సమాచారాన్ని గుర్తించడానికి డ్యాష్‌బోర్డ్‌లోని సైబర్ భద్రతా ఆటను ఆడండి.');
    }
    if (answers['digilockerAware'] !== 'active') {
      recs.push(language === 'en' 
        ? 'Read the DigiLocker guide inside the Senior Citizen / Student dashboard to secure your certificates.' 
        : 'మీ ఆధార్, సర్టిఫికెట్లను సురక్షితంగా ఉంచుకోవడానికి డిజిలాకర్ గైడ్‌ను చదవండి.');
    }

    const newReport = {
      name: answers['fullName'] || 'Anonymous User',
      age: answers['age'],
      persona: answers['persona'],
      score: percentage,
      level,
      levelTe,
      risks,
      recs,
      strengths: strengths.slice(0, 3),
      weaknesses: weaknesses.slice(0, 3)
    };

    setReportCard(newReport);

    // Save to localStorage
    const savedSurveys = JSON.parse(localStorage.getItem('empower_surveys') || '[]');
    const submission = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      ...newReport,
      answers // raw choices
    };
    savedSurveys.push(submission);
    localStorage.setItem('empower_surveys', JSON.stringify(savedSurveys));

    // Notify parent callback to unlock progress/dashboard features
    if (onSurveySubmitted) {
      onSurveySubmitted(submission);
    }
  };

  const restartSurvey = () => {
    setAnswers({});
    setCurrentStep(0);
    setReportCard(null);
    setValidationError('');
  };

  return (
    <div className="simulator-overlay">
      <div className="glass-card" style={{ maxWidth: reportCard ? '650px' : '550px', width: '100%', padding: '28px', maxHeight: '90vh', overflowY: 'auto', position: 'relative' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--card-border)', paddingBottom: '15px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileText color="var(--primary-color)" size={24} />
            <h3 style={{ fontSize: '20px', fontWeight: '800' }}>
              {reportCard 
                ? (language === 'en' ? 'Digital Literacy Report Card' : 'డిజిటల్ అక్షరాస్యత రిపోర్ట్ కార్డ్')
                : (language === 'en' ? 'Digital Literacy Survey' : 'డిజిటల్ అక్షరాస్యత సర్వే')}
            </h3>
          </div>
          <button 
            onClick={onClose}
            className="action-btn-circle"
            title={language === 'en' ? 'Close Portal' : 'సర్వేను మూసివేయి'}
          >
            <X size={20} />
          </button>
        </div>

        {!reportCard ? (
          <div>
            {/* Step indicators */}
            <div className="survey-step-indicator">
              {surveyData.map((section, idx) => (
                <div 
                  key={idx}
                  className={`survey-dot-indicator ${idx === currentStep ? 'active' : idx < currentStep ? 'completed' : ''}`}
                />
              ))}
            </div>

            <div style={{ marginBottom: '10px', fontSize: '12px', fontWeight: '700', color: 'var(--primary-color)', textTransform: 'uppercase' }}>
              {language === 'en' ? `Section ${currentStep + 1} of ${surveyData.length}` : `విభాగం ${currentStep + 1} / ${surveyData.length}`}
            </div>
            <h3 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '20px' }}>
              {language === 'en' ? currentSection.title : currentSection.titleTe}
            </h3>

            {/* Questions container */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '30px' }}>
              {currentSection.questions.map((q) => (
                <div key={q.id} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-color)' }}>
                    {language === 'en' ? q.text : q.textTe}
                  </label>

                  {/* Input Type: Text */}
                  {q.type === 'text' && (
                    <input 
                      type="text"
                      value={answers[q.id] || ''}
                      onChange={(e) => handleInputChange(q.id, e.target.value)}
                      placeholder={q.placeholder}
                      style={{
                        width: '100%',
                        borderRadius: '8px',
                        border: '1.5px solid var(--card-border)',
                        padding: '10px 14px',
                        fontSize: '14px',
                        backgroundColor: 'var(--background-color)',
                        color: 'var(--text-color)'
                      }}
                    />
                  )}

                  {/* Input Type: Select */}
                  {q.type === 'select' && (
                    <select
                      value={answers[q.id] || ''}
                      onChange={(e) => handleInputChange(q.id, e.target.value)}
                      style={{
                        width: '100%',
                        borderRadius: '8px',
                        border: '1.5px solid var(--card-border)',
                        padding: '10px 14px',
                        fontSize: '14px',
                        backgroundColor: 'var(--background-color)',
                        color: 'var(--text-color)'
                      }}
                    >
                      <option value="">-- {language === 'en' ? 'Select Option' : 'ఎంపికను ఎంచుకోండి'} --</option>
                      {q.options.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {language === 'en' ? opt.label : opt.labelTe}
                        </option>
                      ))}
                    </select>
                  )}

                  {/* Input Type: Radio */}
                  {q.type === 'radio' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {q.options.map((opt) => (
                        <label 
                          key={opt.value}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            padding: '12px 14px',
                            border: '1.5px solid ' + (answers[q.id] === opt.value ? 'var(--primary-color)' : 'var(--card-border)'),
                            borderRadius: '8px',
                            backgroundColor: answers[q.id] === opt.value ? 'rgba(30, 58, 138, 0.03)' : 'transparent',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: answers[q.id] === opt.value ? '600' : '400'
                          }}
                        >
                          <input 
                            type="radio" 
                            name={q.id}
                            value={opt.value}
                            checked={answers[q.id] === opt.value}
                            onChange={() => handleInputChange(q.id, opt.value)}
                            style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                          />
                          <span>{language === 'en' ? opt.label : opt.labelTe}</span>
                        </label>
                      ))}
                    </div>
                  )}

                  {/* Input Type: Slider */}
                  {q.type === 'slider' && (
                    <div className="survey-slider-container">
                      <input 
                        type="range"
                        min={q.min}
                        max={q.max}
                        value={answers[q.id] || q.defaultValue}
                        onChange={(e) => handleInputChange(q.id, parseInt(e.target.value))}
                        className="survey-slider"
                      />
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px', fontWeight: '700', fontSize: '14px' }}>
                        <span>1 ({language === 'en' ? 'Very Scared' : 'చాలా భయం'})</span>
                        <span style={{ color: 'var(--primary-color)', fontSize: '18px' }}>
                          {answers[q.id] || q.defaultValue}
                        </span>
                        <span>10 ({language === 'en' ? 'Expert' : 'పూర్తి నమ్మకం'})</span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {validationError && (
              <div style={{ color: '#DC2626', fontSize: '13px', fontWeight: '600', marginBottom: '15px' }}>
                ⚠️ {validationError}
              </div>
            )}

            {/* Stepper buttons */}
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '15px' }}>
              <button 
                className="btn-outline" 
                onClick={handleBack} 
                disabled={currentStep === 0}
                style={{ opacity: currentStep === 0 ? 0.4 : 1, display: 'flex', alignItems: 'center', gap: '6px', borderRadius: '8px' }}
              >
                <ArrowLeft size={16} />
                <span>{language === 'en' ? 'Back' : 'వెనుకకు'}</span>
              </button>
              
              <button 
                className="btn-primary" 
                onClick={handleNext}
                style={{ display: 'flex', alignItems: 'center', gap: '6px', borderRadius: '8px' }}
              >
                <span>
                  {currentStep + 1 === surveyData.length 
                    ? (language === 'en' ? 'Submit Survey' : 'సర్వే సమర్పించండి')
                    : (language === 'en' ? 'Next' : 'ముందుకు')}
                </span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        ) : (
          /* Report Card Screen */
          <div className="report-card-wrap">
            <div className="score-badge">
              <span style={{ fontSize: '32px', fontWeight: '800' }}>{reportCard.score}%</span>
              <span style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: '-3px' }}>Score</span>
            </div>

            <h3 style={{ fontSize: '22px', fontWeight: '800', textAlign: 'center', marginBottom: '2px' }}>
              {reportCard.name}
            </h3>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)', textAlign: 'center', fontWeight: '600', textTransform: 'uppercase' }}>
              ⭐ {language === 'en' ? reportCard.level : reportCard.levelTe}
            </p>

            <div style={{ borderTop: '1px solid var(--card-border)', marginTop: '20px', paddingTop: '20px' }} />

            {/* Risks Section */}
            {reportCard.risks.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
                <h4 style={{ fontSize: '14px', fontWeight: '700', color: '#DC2626', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ShieldAlert size={16} />
                  {language === 'en' ? 'Attention - High Risk Areas:' : 'జాగ్రత్త - ప్రమాదకర విషయాలు:'}
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {reportCard.risks.map((risk, i) => (
                    <div 
                      key={i} 
                      style={{ 
                        padding: '10px 12px', 
                        backgroundColor: 'rgba(220,38,38,0.04)', 
                        borderLeft: '4px solid #DC2626', 
                        fontSize: '12px', 
                        color: 'var(--text-color)', 
                        lineHeight: '1.4' 
                      }}
                    >
                      {language === 'en' ? risk.text : risk.textTe}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Strengths & Weaknesses */}
            <div className="grid-cols-2" style={{ gap: '15px', marginBottom: '24px' }}>
              <div style={{ padding: '12px', backgroundColor: 'rgba(16, 185, 129, 0.04)', borderRadius: '8px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                <h4 style={{ fontSize: '13px', fontWeight: '700', color: 'var(--secondary-color)', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '8px' }}>
                  <Award size={14} />
                  {language === 'en' ? 'Strengths:' : 'బలాలు:'}
                </h4>
                <ul style={{ paddingLeft: '14px', fontSize: '11px', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {reportCard.strengths.length > 0 ? (
                    reportCard.strengths.map((str, i) => <li key={i}>{str}</li>)
                  ) : (
                    <li>{language === 'en' ? 'Take learning paths to build strengths.' : 'నైపుణ్యాలను పెంపొందించుకోండి.'}</li>
                  )}
                </ul>
              </div>

              <div style={{ padding: '12px', backgroundColor: 'rgba(245, 158, 11, 0.04)', borderRadius: '8px', border: '1px solid rgba(245, 158, 11, 0.2)' }}>
                <h4 style={{ fontSize: '13px', fontWeight: '700', color: 'var(--accent-color)', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '8px' }}>
                  <BookOpen size={14} />
                  {language === 'en' ? 'Needs Focus:' : 'మెరుగుపడాల్సినవి:'}
                </h4>
                <ul style={{ paddingLeft: '14px', fontSize: '11px', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {reportCard.weaknesses.length > 0 ? (
                    reportCard.weaknesses.map((weak, i) => <li key={i}>{weak}</li>)
                  ) : (
                    <li>{language === 'en' ? 'Excellent! No major weak areas found.' : 'చాలా బాగుంది! బలహీనతలు ఏమీ లేవు.'}</li>
                  )}
                </ul>
              </div>
            </div>

            {/* Recommendations & Learning Path */}
            <div style={{ padding: '16px', backgroundColor: 'rgba(30, 58, 138, 0.03)', border: '1px solid var(--card-border)', borderRadius: '12px', marginBottom: '24px' }}>
              <h4 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                <CheckCircle size={15} />
                {language === 'en' ? 'Recommended Next Steps:' : 'సూచించిన తదుపరి దశలు:'}
              </h4>
              <ul style={{ paddingLeft: '18px', fontSize: '12px', color: 'var(--text-color)', display: 'flex', flexDirection: 'column', gap: '8px', lineHeight: '1.4' }}>
                {reportCard.recs.map((rec, i) => (
                  <li key={i}>{rec}</li>
                ))}
              </ul>
            </div>

            <div style={{ display: 'flex', gap: '15px' }}>
              <button 
                className="btn-outline" 
                onClick={restartSurvey} 
                style={{ flex: 1, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                <RefreshCw size={16} />
                <span>{language === 'en' ? 'Take Again' : 'మళ్లీ సర్వే చేయి'}</span>
              </button>
              
              <button 
                className="btn-secondary" 
                onClick={onClose}
                style={{ flex: 1, borderRadius: '8px' }}
              >
                {language === 'en' ? 'Close & View Dashboard' : 'డ్యాష్‌బోర్డ్ చూడండి'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
