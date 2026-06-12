import React from 'react';
import { Award, ShieldAlert, Sparkles, Bookmark, Eye, HelpCircle, CheckCircle, TrendingUp, BarChart2 } from 'lucide-react';

export default function MyOpportunities({ 
  profile, 
  completedItems = [], 
  savedScholarships = [], 
  savedSchemes = [], 
  allScholarships = [], 
  allSchemes = [], 
  onNavigateTab, // callback to navigate tabs in parent
  language = 'en' 
}) {
  
  // 1. Calculate Confidence Score
  // Logic: 
  // - Profile filled: 40% (8 fields filled = 5% each)
  // - Survey completed: 20%
  // - UPI Simulator complete: 20%
  // - Cyber Safety Game complete: 20%
  const calculateConfidence = () => {
    let score = 0;
    
    // Profile fields
    if (profile.fullName) score += 5;
    if (profile.educationLevel) score += 5;
    if (profile.course) score += 5;
    if (profile.category) score += 5;
    if (profile.gender) score += 5;
    if (profile.income) score += 5;
    if (profile.academicPercentage) score += 5;
    if (profile.disability) score += 5;

    // Actions
    if (completedItems.includes('survey')) score += 20;
    if (completedItems.includes('upi_demo')) score += 20;
    if (completedItems.includes('safety_quiz')) score += 20;

    return Math.min(score, 100);
  };

  const confidenceScore = calculateConfidence();

  // 2. Count Eligible Opportunities
  const eligibleScholarships = allScholarships.filter(s => s.isEligible);
  const eligibleSchemes = allSchemes.filter(s => {
    // Simple filter matching persona role
    if (!profile.persona) return true;
    return s.eligibilityRules.roles.includes(profile.persona);
  });

  // 3. Learning Recommendations
  const getLearningRecs = () => {
    const recs = [];
    if (!completedItems.includes('survey')) {
      recs.push({
        text: 'Take the Digital Literacy Survey to evaluate your overall digital strength.',
        textTe: 'మీ డిజిటల్ నైపుణ్యాలను అంచనా వేయడానికి డిజిటల్ సర్వేని పూర్తి చేయండి.',
        actionLabel: 'Start Survey',
        tab: 'survey'
      });
    }
    if (!completedItems.includes('upi_demo')) {
      recs.push({
        text: 'Practice UPI payments in our interactive, risk-free simulator.',
        textTe: 'మా సురక్షితమైన మొబైల్ డెమోలో UPI పేమెంట్లు చేయడం ప్రాక్టీస్ చేయండి.',
        actionLabel: 'Learn UPI',
        tab: 'upi'
      });
    }
    if (!completedItems.includes('safety_quiz')) {
      recs.push({
        text: 'Play the Safe-or-Scam game to earn the Cyber Safety Champion badge.',
        textTe: 'మోసపూరిత మెసేజ్ లను గుర్తించడానికి సైబర్ సేఫ్టీ ఆటను ఆడండి.',
        actionLabel: 'Play Game',
        tab: 'safety'
      });
    }
    if (recs.length === 0) {
      recs.push({
        text: 'Excellent! You have completed all essential digital safety training modules.',
        textTe: 'అభినందనలు! మీరు అన్ని ప్రాథమిక సైబర్ శిక్షణలను విజయవంతంగా పూర్తి చేశారు.',
        actionLabel: 'View Dashboard',
        tab: 'dashboard'
      });
    }
    return recs;
  };

  const learningRecs = getLearningRecs();

  // Render SVG Chart: Opportunities available by category
  // Categories: Students (8), Farmers (5), Women (6), Seniors (4), Entrepreneurs (5)
  const categoryStats = [
    { label: 'Students', count: 8, color: '#3B82F6' },
    { label: 'Farmers', count: 5, color: '#10B981' },
    { label: 'Women', count: 6, color: '#EC4899' },
    { label: 'Seniors', count: 4, color: '#F59E0B' },
    { label: 'Business', count: 5, color: '#8B5CF6' }
  ];

  const renderCategoryBarChart = () => {
    const maxCount = 8;
    return (
      <svg width="100%" height="160" style={{ overflow: 'visible' }}>
        {categoryStats.map((item, idx) => {
          const heightPercent = (item.count / maxCount) * 100;
          const barWidth = 30;
          const spacing = 50;
          const x = 20 + idx * spacing;
          const y = 120 - (heightPercent / 100) * 90;
          const barHeight = (heightPercent / 100) * 90;

          return (
            <g key={idx}>
              {/* Bar */}
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                fill={item.color}
                rx="4"
                style={{ transition: 'all 0.5s ease' }}
              />
              {/* Count label */}
              <text x={x + 15} y={y - 6} fontSize="10" fontWeight="700" textAnchor="middle" fill="var(--text-color)">
                {item.count}
              </text>
              {/* Category label rotated/shortened */}
              <text x={x + 15} y="135" fontSize="9" fontWeight="600" textAnchor="middle" fill="var(--text-muted)">
                {item.label.substring(0, 7)}
              </text>
            </g>
          );
        })}
        {/* Baseline */}
        <line x1="10" y1="120" x2="270" y2="120" stroke="var(--card-border)" strokeWidth="1.5" />
      </svg>
    );
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '30px' }}>
      
      {/* LEFT COLUMN - Opportunity Matches & Saved List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
        
        {/* Match summaries block */}
        <div className="glass-card" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', background: 'linear-gradient(135deg, rgba(30, 58, 138, 0.02) 0%, rgba(16, 185, 129, 0.02) 100%)' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', justifyBetween: 'space-between', height: '100%' }}>
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--primary-color)' }}>
                🎓 {language === 'en' ? 'Scholarship Matches' : 'విద్యా స్కాలర్‌షిప్ మ్యాచ్‌లు'}
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Based on your active student profile, we found:
              </p>
              <div style={{ fontSize: '32px', fontWeight: '800', margin: '15px 0', color: 'var(--primary-color)' }}>
                {eligibleScholarships.length} <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>eligible scholarships</span>
              </div>
            </div>
            <button className="btn-primary" onClick={() => onNavigateTab('scholarships')} style={{ borderRadius: '6px', minHeight: '34px', fontSize: '12px' }}>
              {language === 'en' ? 'Open Scholarship Matcher' : 'స్కాలర్‌షిప్స్ సరిపోల్చుకోండి'}
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', justifyBetween: 'space-between', height: '100%', borderLeft: '1px solid var(--card-border)', paddingLeft: '20px' }}>
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--secondary-color)' }}>
                🏛️ {language === 'en' ? 'Government Schemes' : 'సంక్షేమ పథకాలు'}
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Based on your persona role, we matched:
              </p>
              <div style={{ fontSize: '32px', fontWeight: '800', margin: '15px 0', color: 'var(--secondary-color)' }}>
                {eligibleSchemes.length} <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>eligible schemes</span>
              </div>
            </div>
            <button className="btn-secondary" onClick={() => onNavigateTab('schemes')} style={{ borderRadius: '6px', minHeight: '34px', fontSize: '12px' }}>
              {language === 'en' ? 'Open Scheme Wizard' : 'పథకాల విశ్లేషణ ఓపెన్ చేయి'}
            </button>
          </div>

        </div>

        {/* Saved Opportunities ("Save for Later" lists) */}
        <section className="glass-card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', borderBottom: '1px solid var(--card-border)', paddingBottom: '10px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Bookmark size={20} fill="var(--accent-color)" color="var(--accent-color)" />
            <span>{language === 'en' ? 'Saved Opportunities (Save for Later)' : 'దాచుకున్న అవకాశాలు (పిన్ చేసినవి)'}</span>
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {savedScholarships.length === 0 && savedSchemes.length === 0 ? (
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', textAlign: 'center', padding: '20px 0' }}>
                {language === 'en' ? 'No opportunities bookmarked yet. Tap the bookmark icon on any card to save it here.' : 'మీరు ఎలాంటి పథకాలను పిన్ చేయలేదు. సేవ్ చేయడానికి కార్డ్ పై క్లిక్ చేయండి.'}
              </p>
            ) : (
              <>
                {/* Saved Scholarships */}
                {savedScholarships.map(id => {
                  const item = allScholarships.find(s => s.id === id);
                  if (!item) return null;
                  return (
                    <div key={id} style={{ padding: '12px 16px', backgroundColor: 'white', borderRadius: '8px', border: '1px solid var(--card-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <strong style={{ fontSize: '13px', display: 'block' }}>{item.name}</strong>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>🎓 Scholarship • {item.amount}</span>
                      </div>
                      <button className="btn-outline" onClick={() => onNavigateTab('scholarships')} style={{ minHeight: '30px', fontSize: '11px', borderRadius: '6px' }}>
                        Open Matcher
                      </button>
                    </div>
                  );
                })}

                {/* Saved Schemes */}
                {savedSchemes.map(id => {
                  const item = allSchemes.find(s => s.id === id);
                  if (!item) return null;
                  return (
                    <div key={id} style={{ padding: '12px 16px', backgroundColor: 'white', borderRadius: '8px', border: '1px solid var(--card-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <strong style={{ fontSize: '13px', display: 'block' }}>{item.name}</strong>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>🏛️ Scheme • Category: {item.category}</span>
                      </div>
                      <button className="btn-outline" onClick={() => onNavigateTab('schemes')} style={{ minHeight: '30px', fontSize: '11px', borderRadius: '6px' }}>
                        Open Wizard
                      </button>
                    </div>
                  );
                })}
              </>
            )}
          </div>
        </section>

        {/* Guided Learning path recommendations */}
        <section className="glass-card">
          <h3 style={{ fontSize: '18px', fontWeight: '800', borderBottom: '1px solid var(--card-border)', paddingBottom: '10px', marginBottom: '20px' }}>
            💡 {language === 'en' ? 'Personalized Learning Steps' : 'మీ విజయ పధకం'}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {learningRecs.map((rec, idx) => (
              <div key={idx} style={{ padding: '16px', border: '1px solid var(--card-border)', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '15px', backgroundColor: 'rgba(30,58,138,0.01)' }}>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--accent-color)' }} />
                  <p style={{ fontSize: '13px', fontWeight: '600' }}>
                    {language === 'en' ? rec.text : rec.textTe}
                  </p>
                </div>
                {rec.tab !== 'dashboard' && (
                  <button 
                    className="btn-outline" 
                    onClick={() => onNavigateTab(rec.tab)}
                    style={{ minHeight: '32px', padding: '0 10px', fontSize: '11px', borderRadius: '6px', flexShrink: 0 }}
                  >
                    {rec.actionLabel}
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>

      </div>

      {/* RIGHT COLUMN - Confidence Score & Stats */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
        
        {/* Confidence score card */}
        <section className="glass-card" style={{ textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
          <h3 style={{ fontSize: '15px', fontWeight: '800', borderBottom: '1px solid var(--card-border)', paddingBottom: '10px', marginBottom: '20px' }}>
            📈 {language === 'en' ? 'Digital Readiness Level' : 'డిజిటల్ సిద్ధత ప్రొఫైల్'}
          </h3>

          {/* Semi-circular Gauge mock */}
          <div style={{ position: 'relative', width: '130px', height: '130px', margin: '0 auto 15px' }}>
            <svg width="130" height="130" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" fill="transparent" stroke="var(--card-border)" strokeWidth="8" />
              <circle 
                cx="50" 
                cy="50" 
                r="40" 
                fill="transparent" 
                stroke={confidenceScore > 75 ? 'var(--secondary-color)' : confidenceScore > 40 ? 'var(--primary-color)' : '#DC2626'} 
                strokeWidth="8" 
                strokeDasharray={`${(confidenceScore / 100) * 2 * Math.PI * 40} 251`}
                style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%', transition: 'all 0.5s ease' }}
              />
            </svg>
            <div style={{ position: 'absolute', top: '0', left: '0', right: '0', bottom: '0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '28px', fontWeight: '800' }}>{confidenceScore}%</span>
              <span style={{ fontSize: '9px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '700' }}>Ready</span>
            </div>
          </div>

          <span style={{ fontSize: '13px', fontWeight: '800', color: 'var(--primary-color)', display: 'block', marginBottom: '8px' }}>
            {confidenceScore > 80 ? (language === 'en' ? 'Fully Ready to Apply' : 'స్వయం సిద్ధత కలిగి ఉన్నారు')
             : confidenceScore > 50 ? (language === 'en' ? 'Intermediate User' : 'సాధారణ శిక్షణ పూర్తి చేసారు')
             : (language === 'en' ? 'Needs Basic Study' : 'ఇంకా నేర్చుకోవాలి')}
          </span>
          <p style={{ fontSize: '11px', color: 'var(--text-muted)', lineHeight: '1.4' }}>
            {language === 'en' 
              ? 'Complete tasks (survey, UPI, safety game) to boost your profile rating.' 
              : 'మీ స్కోరు పెంచడానికి డెమోలు మరియు ఆటలను పూర్తి చేయండి.'}
          </p>
        </section>

        {/* Custom SVG category statistics graph */}
        <section className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '15px', fontWeight: '800', borderBottom: '1px solid var(--card-border)', paddingBottom: '10px', marginBottom: '15px' }}>
            📊 {language === 'en' ? 'Opportunities Index' : 'అందుబాటులోని అవకాశాలు'}
          </h3>
          {renderCategoryBarChart()}
        </section>

        {/* Most searched opportunities summary */}
        <section className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: '800', borderBottom: '1px solid var(--card-border)', paddingBottom: '8px' }}>
            🔥 {language === 'en' ? 'Trending Modules' : 'ట్రెండింగ్ పోర్టల్స్'}
          </h3>
          
          <div>
            <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
              {language === 'en' ? 'Top Scholarships' : 'ఎక్కువ మంది చూస్తున్నవి'}
            </span>
            <ul style={{ paddingLeft: '14px', fontSize: '11px', display: 'flex', flexDirection: 'column', gap: '4px', fontWeight: '600' }}>
              <li>1. Pragati Girl Scholarship</li>
              <li>2. PM National Merit NMMS</li>
              <li>3. Post Matric SC/ST Fellowship</li>
            </ul>
          </div>

          <div>
            <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
              {language === 'en' ? 'Top Schemes' : 'ఎక్కువ అప్లై చేస్తున్న పథకాలు'}
            </span>
            <ul style={{ paddingLeft: '14px', fontSize: '11px', display: 'flex', flexDirection: 'column', gap: '4px', fontWeight: '600' }}>
              <li>1. PM Kisan Samman Nidhi</li>
              <li>2. Ayushman Health Golden Card</li>
              <li>3. APY Old-Age Pension</li>
            </ul>
          </div>
        </section>

      </div>

    </div>
  );
}
