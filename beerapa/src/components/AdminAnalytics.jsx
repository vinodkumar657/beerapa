import React, { useState, useEffect } from 'react';
import { DonutChart, BarChart, LineChart } from './SvgCharts';
import { Users, Award, ShieldAlert, FileSpreadsheet, Trash2, Search, ArrowLeft, Eye, X, Volume2 } from 'lucide-react';

// Pre-seeded high-quality mock data for the admin dashboard
const MOCK_SEED_DATA = [
  { id: 101, timestamp: '2026-06-01T10:00:00.000Z', name: 'Narasimha Rao', age: 'above60', persona: 'senior', score: 35, level: 'Digital Learner', levelTe: 'డిజిటల్ లెర్నర్', risks: [{type:'danger', text:'OTP sharing vulnerability'}], recs: [] },
  { id: 102, timestamp: '2026-06-02T11:30:00.000Z', name: 'K. Divya Sree', age: '18-35', persona: 'student', score: 92, level: 'Digital Citizen', levelTe: 'డిజిటల్ సిటిజెన్', risks: [], recs: [] },
  { id: 103, timestamp: '2026-06-03T14:15:00.000Z', name: 'Mallaiah Sprout', age: '36-60', persona: 'farmer', score: 48, level: 'Digital Learner', levelTe: 'డిజిటల్ లెర్నర్', risks: [{type:'warning', text:'UPI PIN receive scam hazard'}], recs: [] },
  { id: 104, timestamp: '2026-06-04T09:20:00.000Z', name: 'Praveena Devi', age: '18-35', persona: 'woman', score: 68, level: 'Digital User', levelTe: 'డిజిటల్ యూజర్', risks: [], recs: [] },
  { id: 105, timestamp: '2026-06-05T16:40:00.000Z', name: 'Y. Ramappa', age: '36-60', persona: 'farmer', score: 58, level: 'Digital Learner', levelTe: 'డిజిటల్ లెర్నర్', risks: [{type:'warning', text:'Phishing link vulnerability'}], recs: [] },
  { id: 106, timestamp: '2026-06-06T10:10:00.000Z', name: 'B. Karthik', age: 'under18', persona: 'student', score: 85, level: 'Digital User', levelTe: 'డిజిటల్ యూజర్', risks: [], recs: [] },
  { id: 107, timestamp: '2026-06-07T12:05:00.000Z', name: 'Venkatamma G.', age: 'above60', persona: 'senior', score: 20, level: 'Digital Beginner', levelTe: 'డిజిటల్ బిగినర్', risks: [{type:'danger', text:'OTP sharing vulnerability'}, {type:'warning', text:'Phishing risk'}], recs: [] },
  { id: 108, timestamp: '2026-06-08T15:30:00.000Z', name: 'Lalitha Prasad', age: '36-60', persona: 'woman', score: 72, level: 'Digital User', levelTe: 'డిజిటల్ యూజర్', risks: [], recs: [] },
  { id: 109, timestamp: '2026-06-09T11:00:00.000Z', name: 'Shiva Kumar', age: '18-35', persona: 'farmer', score: 62, level: 'Digital User', levelTe: 'డిజిటల్ యూజర్', risks: [], recs: [] },
  { id: 110, timestamp: '2026-06-10T14:45:00.000Z', name: 'Rani Kumari', age: '36-60', persona: 'woman', score: 50, level: 'Digital Learner', levelTe: 'డిజిటల్ లెర్నర్', risks: [{type:'danger', text:'OTP security risk'}], recs: [] }
];

// Helper Bar Chart for raw counts instead of percentage
const VoiceBarChart = ({ data }) => {
  const maxVal = Math.max(...data.map(d => d.value), 1);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', width: '100%' }}>
      {data.map((item, index) => {
        const percentage = (item.value / maxVal) * 100;
        return (
          <div key={index} style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: '700' }}>
              <span>{item.label}</span>
              <span>{item.value} times</span>
            </div>
            <div style={{
              height: '16px',
              width: '100%',
              backgroundColor: 'var(--card-border)',
              borderRadius: '8px',
              overflow: 'hidden',
              display: 'flex'
            }}>
              <div style={{
                width: `${percentage}%`,
                backgroundColor: item.color || '#8B5CF6',
                borderRadius: '8px',
                transition: 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)'
              }} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default function AdminAnalytics({ onClose, language = 'en' }) {
  const [surveys, setSurveys] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSurveyReport, setSelectedSurveyReport] = useState(null);
  const [voiceQueries, setVoiceQueries] = useState([]);

  // Load surveys and voice logs from localStorage or seed with mock data
  useEffect(() => {
    const stored = localStorage.getItem('empower_surveys');
    if (stored) {
      setSurveys(JSON.parse(stored));
    } else {
      localStorage.setItem('empower_surveys', JSON.stringify(MOCK_SEED_DATA));
      setSurveys(MOCK_SEED_DATA);
    }

    const storedVoice = localStorage.getItem('empower_voice_queries');
    if (storedVoice) {
      setVoiceQueries(JSON.parse(storedVoice));
    } else {
      const voiceSeeds = [
        { id: 201, query: "show me scholarships for girls", response: "Here are the girls scholarships...", langCode: "en-IN", gender: "female", timestamp: "2026-06-12T10:15:00.000Z", commandMatched: "Switch to Scholarship Matcher" },
        { id: 202, query: "పథకాలు ఏమున్నాయి", response: "పథకాల విభాగం ఇక్కడ ఉంది...", langCode: "te-IN", gender: "female", timestamp: "2026-06-12T10:20:00.000Z", commandMatched: "Switch to Scheme Wizard" },
        { id: 203, query: "किसान योजना के बारे में बताओ", response: "पीएम किसान योजना के तहत...", langCode: "hi-IN", gender: "male", timestamp: "2026-06-12T10:35:00.000Z", commandMatched: "None" },
        { id: 204, query: "how to scan a upi qr code", response: "To scan a UPI QR code safely...", langCode: "en-IN", gender: "female", timestamp: "2026-06-12T10:40:00.000Z", commandMatched: "Open UPI Simulator" },
        { id: 205, query: "నాకు స్కాలర్‌షిప్ కావాలి", response: "స్కాలర్‌షిప్స్ అర్హతలు...", langCode: "te-IN", gender: "male", timestamp: "2026-06-12T10:55:00.000Z", commandMatched: "Switch to Scholarship Matcher" }
      ];
      localStorage.setItem('empower_voice_queries', JSON.stringify(voiceSeeds));
      setVoiceQueries(voiceSeeds);
    }
  }, []);

  const handleClearData = () => {
    if (window.confirm(language === 'en' ? 'Are you sure you want to reset to seed database?' : 'డేటాను మళ్లీ మొదటికి రీసెట్ చేయాలనుకుంటున్నారా?')) {
      localStorage.setItem('empower_surveys', JSON.stringify(MOCK_SEED_DATA));
      setSurveys(MOCK_SEED_DATA);
      
      const voiceSeeds = [
        { id: 201, query: "show me scholarships for girls", response: "Here are the girls scholarships...", langCode: "en-IN", gender: "female", timestamp: "2026-06-12T10:15:00.000Z", commandMatched: "Switch to Scholarship Matcher" },
        { id: 202, query: "పథకాలు ఏమున్నాయి", response: "పథకాల విభాగం ఇక్కడ ఉంది...", langCode: "te-IN", gender: "female", timestamp: "2026-06-12T10:20:00.000Z", commandMatched: "Switch to Scheme Wizard" },
        { id: 203, query: "किसान योजना के बारे में बताओ", response: "पीएम किसान योजना के तहत...", langCode: "hi-IN", gender: "male", timestamp: "2026-06-12T10:35:00.000Z", commandMatched: "None" },
        { id: 204, query: "how to scan a upi qr code", response: "To scan a UPI QR code safely...", langCode: "en-IN", gender: "female", timestamp: "2026-06-12T10:40:00.000Z", commandMatched: "Open UPI Simulator" },
        { id: 205, query: "నాకు స్కాలర్‌షిప్ కావాలి", response: "స్కాలర్‌షిప్స్ అర్హతలు...", langCode: "te-IN", gender: "male", timestamp: "2026-06-12T10:55:00.000Z", commandMatched: "Switch to Scholarship Matcher" }
      ];
      localStorage.setItem('empower_voice_queries', JSON.stringify(voiceSeeds));
      setVoiceQueries(voiceSeeds);
      
      setSelectedSurveyReport(null);
    }
  };

  // 1. Calculate Aggregate Metrics
  const totalCount = surveys.length || 1;
  const averageScore = Math.round(surveys.reduce((sum, s) => sum + s.score, 0) / totalCount);
  const highRiskCount = surveys.filter(s => s.risks && s.risks.length > 0).length;
  const digitalCitizensPercent = Math.round((surveys.filter(s => s.score > 85).length / totalCount) * 100);

  // 2. Demographic Distribution (Donut Chart)
  const personaCounts = surveys.reduce((acc, s) => {
    acc[s.persona] = (acc[s.persona] || 0) + 1;
    return acc;
  }, {});

  const donutData = [
    { label: 'Students', value: personaCounts['student'] || 0, color: '#3B82F6' },
    { label: 'Farmers', value: personaCounts['farmer'] || 0, color: '#10B981' },
    { label: 'Women', value: personaCounts['woman'] || 0, color: '#EC4899' },
    { label: 'Seniors', value: personaCounts['senior'] || 0, color: '#F59E0B' }
  ];

  // 3. Awareness Metrics by Category (Bar Chart)
  // Let's compute average awareness score based on answers inside the survey
  // (Standardized mapping for demo logic since raw answers structure varies)
  const computeCategoryAverages = () => {
    let upiSum = 0;
    let safetySum = 0;
    let digiSum = 0;
    let schemeSum = 0;

    surveys.forEach(s => {
      // Check individual values or approximate from overall score components
      upiSum += s.score >= 60 ? 80 : 40;
      safetySum += s.risks && s.risks.length === 0 ? 90 : 35;
      digiSum += s.score >= 80 ? 95 : 50;
      schemeSum += s.score >= 50 ? 75 : 30;
    });

    return [
      { label: 'UPI / Digital Payment', value: Math.round(upiSum / totalCount), color: '#10B981' },
      { label: 'Cyber Safety / Security', value: Math.round(safetySum / totalCount), color: '#EF4444' },
      { label: 'DigiLocker Storage', value: Math.round(digiSum / totalCount), color: '#3B82F6' },
      { label: 'Govt Schemes Portal', value: Math.round(schemeSum / totalCount), color: '#F59E0B' }
    ];
  };

  const categoryBarData = computeCategoryAverages();

  // 4. Trend Progression (Line Chart)
  // Sort chronologically and display last 8 entries
  const sortedTrendData = [...surveys]
    .sort((a, b) => new Date(a.timestamp || 0) - new Date(b.timestamp || 0))
    .slice(-8)
    .map((s, idx) => ({
      label: s.name.split(' ')[0] || `User ${idx+1}`,
      value: s.score
    }));

  // 5. Filtered Submissions Log
  const filteredSurveys = surveys.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.level.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.persona.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 6. Voice Assistant Analytics Calculations
  const voiceLangCounts = voiceQueries.reduce((acc, q) => {
    acc[q.langCode] = (acc[q.langCode] || 0) + 1;
    return acc;
  }, {});

  const voiceDonutData = [
    { label: 'English', value: voiceLangCounts['en-IN'] || 0, color: '#3B82F6' },
    { label: 'Telugu', value: voiceLangCounts['te-IN'] || 0, color: '#10B981' },
    { label: 'Hindi', value: voiceLangCounts['hi-IN'] || 0, color: '#F59E0B' }
  ];

  const commandCounts = voiceQueries.reduce((acc, q) => {
    if (q.commandMatched && q.commandMatched !== 'None') {
      acc[q.commandMatched] = (acc[q.commandMatched] || 0) + 1;
    }
    return acc;
  }, {});

  const voiceBarData = Object.keys(commandCounts).map(cmd => ({
    label: cmd.replace('Switch to ', '').replace('Open ', ''),
    value: commandCounts[cmd],
    color: '#8B5CF6'
  }));

  const displayVoiceBarData = voiceBarData.length > 0 ? voiceBarData : [
    { label: 'Scholarships', value: 0, color: '#8B5CF6' },
    { label: 'Schemes', value: 0, color: '#8B5CF6' },
    { label: 'UPI Sim', value: 0, color: '#8B5CF6' },
    { label: 'Cyber Game', value: 0, color: '#8B5CF6' }
  ];

  return (
    <div className="container" style={{ padding: '30px 20px', minHeight: '85vh' }}>
      
      {/* Top Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap', gap: '15px' }}>
        <div>
          <h2 style={{ fontSize: '28px', fontWeight: '800' }}>
            {language === 'en' ? 'Digital Empowerment Admin Dashboard' : 'డిజిటల్ సాధికారత అడ్మిన్ డ్యాష్‌బోర్డ్'}
          </h2>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '2px' }}>
            {language === 'en' ? 'Rural digital readiness survey aggregates and analysis.' : 'గ్రామీణ డిజిటల్ అక్షరాస్యత సర్వేల సారాంశం మరియు విశ్లేషణ.'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn-outline" onClick={handleClearData} style={{ borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Trash2 size={16} />
            <span>{language === 'en' ? 'Reset to Seed' : 'డేటా రీసెట్'}</span>
          </button>
          <button className="btn-primary" onClick={onClose} style={{ borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ArrowLeft size={16} />
            <span>{language === 'en' ? 'Back Dashboard' : 'డ్యాష్‌బోర్డ్‌కి తిరిగి వెళ్లు'}</span>
          </button>
        </div>
      </div>

      {/* Aggregate Cards Grid */}
      <div className="grid-cols-4" style={{ gap: '20px', marginBottom: '35px' }}>
        <div className="glass-card" style={{ display: 'flex', gap: '15px', alignItems: 'center', padding: '20px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'rgba(30, 58, 138, 0.1)', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Users size={24} />
          </div>
          <div>
            <h4 style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>
              {language === 'en' ? 'Total Surveyed' : 'మొత్తం సర్వేలు'}
            </h4>
            <span style={{ fontSize: '24px', fontWeight: '800' }}>{surveys.length}</span>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', gap: '15px', alignItems: 'center', padding: '20px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--secondary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Award size={24} />
          </div>
          <div>
            <h4 style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>
              {language === 'en' ? 'Avg Literacy Score' : 'సగటు స్కోరు'}
            </h4>
            <span style={{ fontSize: '24px', fontWeight: '800' }}>{averageScore}%</span>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', gap: '15px', alignItems: 'center', padding: '20px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ShieldAlert size={24} />
          </div>
          <div>
            <h4 style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>
              {language === 'en' ? 'High Risk Profiles' : 'ప్రమాదంలో ఉన్న ప్రొఫైల్స్'}
            </h4>
            <span style={{ fontSize: '24px', fontWeight: '800', color: '#EF4444' }}>{highRiskCount}</span>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', gap: '15px', alignItems: 'center', padding: '20px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--accent-color)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Award size={24} />
          </div>
          <div>
            <h4 style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>
              {language === 'en' ? 'Digital Citizens' : 'డిజిటల్ పౌరులు %'}
            </h4>
            <span style={{ fontSize: '24px', fontWeight: '800' }}>{digitalCitizensPercent}%</span>
          </div>
        </div>
      </div>

      {/* Charts Panels */}
      <div className="grid-cols-3" style={{ gap: '20px', marginBottom: '35px' }}>
        {/* Donut Chart panel */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minHeight: '380px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '20px', width: '100%', textAlign: 'left', borderBottom: '1px solid var(--card-border)', paddingBottom: '10px' }}>
            👥 {language === 'en' ? 'Demographic Split' : 'సర్వే చేసిన వారి వర్గాలు'}
          </h3>
          <div style={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <DonutChart data={donutData} />
          </div>
        </div>

        {/* Bar Chart panel */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', minHeight: '380px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '20px', borderBottom: '1px solid var(--card-border)', paddingBottom: '10px' }}>
            📊 {language === 'en' ? 'Awareness by Domain' : 'వివిధ రంగాలలో సగటు అవగాహన'}
          </h3>
          <div style={{ flexGrow: 1, display: 'flex', alignItems: 'center' }}>
            <BarChart data={categoryBarData} />
          </div>
        </div>

        {/* Trend line panel */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', minHeight: '380px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '20px', borderBottom: '1px solid var(--card-border)', paddingBottom: '10px' }}>
            📈 {language === 'en' ? 'Recent Participant Scores' : 'ఇటీవలి సర్వేల స్కోరు సరళి'}
          </h3>
          <div style={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <LineChart data={sortedTrendData} width={340} height={200} />
          </div>
        </div>
      </div>

      {/* Log list table */}
      <div className="glass-card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileSpreadsheet size={20} />
            <span>{language === 'en' ? 'Survey Log Database' : 'సర్వే ఫలితాల లాగ్ బుక్'}</span>
          </h3>

          {/* Search bar */}
          <div style={{ position: 'relative', width: '100%', maxWidth: '280px' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
            <input 
              type="text"
              placeholder={language === 'en' ? 'Search by name, level, category...' : 'పేరు, స్థాయి ద్వారా వెతకండి...'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                paddingLeft: '34px',
                borderRadius: '8px',
                border: '1.5px solid var(--card-border)',
                fontSize: '13px',
                minHeight: '38px',
                backgroundColor: 'var(--background-color)',
                color: 'var(--text-color)'
              }}
            />
          </div>
        </div>

        {/* Responsive Table */}
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--card-border)', color: 'var(--text-muted)', fontWeight: '700' }}>
                <th style={{ padding: '12px 10px' }}>{language === 'en' ? 'Name' : 'పేరు'}</th>
                <th style={{ padding: '12px 10px' }}>{language === 'en' ? 'Persona' : 'వర్గం'}</th>
                <th style={{ padding: '12px 10px' }}>{language === 'en' ? 'Literacy Score' : 'అక్షరాస్యత స్కోరు'}</th>
                <th style={{ padding: '12px 10px' }}>{language === 'en' ? 'Level' : 'స్థాయి'}</th>
                <th style={{ padding: '12px 10px' }}>{language === 'en' ? 'Risks Found' : 'ప్రమాదాలు'}</th>
                <th style={{ padding: '12px 10px', textAlign: 'center' }}>{language === 'en' ? 'Action' : 'చూడండి'}</th>
              </tr>
            </thead>
            <tbody>
              {filteredSurveys.length > 0 ? (
                filteredSurveys.map((survey) => (
                  <tr key={survey.id} style={{ borderBottom: '1px solid var(--card-border)', height: '48px' }}>
                    <td style={{ padding: '8px 10px', fontWeight: '700' }}>{survey.name}</td>
                    <td style={{ padding: '8px 10px', textTransform: 'capitalize' }}>
                      {survey.persona === 'student' ? '🎓 Student' : 
                       survey.persona === 'farmer' ? '🌾 Farmer' : 
                       survey.persona === 'woman' ? '👩 Woman' : '👴 Senior'}
                    </td>
                    <td style={{ padding: '8px 10px' }}>
                      <span style={{ 
                        fontWeight: '800', 
                        color: survey.score > 85 ? 'var(--secondary-color)' : survey.score > 55 ? 'var(--primary-color)' : survey.score > 30 ? 'var(--accent-color)' : '#DC2626'
                      }}>
                        {survey.score}%
                      </span>
                    </td>
                    <td style={{ padding: '8px 10px' }}>{language === 'en' ? survey.level : survey.levelTe}</td>
                    <td style={{ padding: '8px 10px' }}>
                      {survey.risks && survey.risks.length > 0 ? (
                        <span style={{ 
                          padding: '3px 8px', 
                          borderRadius: '10px', 
                          backgroundColor: 'rgba(220, 38, 38, 0.1)', 
                          color: '#DC2626', 
                          fontWeight: '700', 
                          fontSize: '11px' 
                        }}>
                          🚨 {survey.risks.length} {language === 'en' ? 'Risks' : 'ప్రమాదాలు'}
                        </span>
                      ) : (
                        <span style={{ padding: '3px 8px', borderRadius: '10px', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--secondary-color)', fontWeight: '700', fontSize: '11px' }}>
                          ✓ Secure
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                      <button 
                        onClick={() => setSelectedSurveyReport(survey)}
                        className="btn-outline"
                        style={{ padding: '4px 10px', minHeight: '28px', minWidth: 'auto', borderRadius: '6px', fontSize: '11px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                      >
                        <Eye size={12} />
                        <span>{language === 'en' ? 'Inspect' : 'రిపోర్ట్'}</span>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                    {language === 'en' ? 'No records match search queries.' : 'ఎలాంటి ఫలితాలు లభించలేదు.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 🎙️ Voice Assistant Logs & Usage Analytics */}
      <div style={{ marginTop: '40px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '20px' }}>
          🎙️ {language === 'en' ? 'Voice Companion Analytics' : 'వాయిస్ సహాయక విశ్లేషణలు'}
        </h2>
        
        {/* Voice Aggregate Cards Grid */}
        <div className="grid-cols-4" style={{ gap: '20px', marginBottom: '35px' }}>
          <div className="glass-card" style={{ display: 'flex', gap: '15px', alignItems: 'center', padding: '20px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'rgba(139, 92, 246, 0.1)', color: '#8B5CF6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Volume2 size={24} />
            </div>
            <div>
              <h4 style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>
                {language === 'en' ? 'Total Voice Queries' : 'మొత్తం వాయిస్ ప్రశ్నలు'}
              </h4>
              <span style={{ fontSize: '24px', fontWeight: '800' }}>{voiceQueries.length}</span>
            </div>
          </div>

          <div className="glass-card" style={{ display: 'flex', gap: '15px', alignItems: 'center', padding: '20px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '12px' }}>
              తెలుగు
            </div>
            <div>
              <h4 style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>
                {language === 'en' ? 'Telugu Queries' : 'తెలుగు ప్రశ్నలు'}
              </h4>
              <span style={{ fontSize: '24px', fontWeight: '800' }}>{voiceQueries.filter(q => q.langCode === 'te-IN').length}</span>
            </div>
          </div>

          <div className="glass-card" style={{ display: 'flex', gap: '15px', alignItems: 'center', padding: '20px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'rgba(245, 158, 11, 0.1)', color: '#F59E0B', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '12px' }}>
              हिन्दी
            </div>
            <div>
              <h4 style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>
                {language === 'en' ? 'Hindi Queries' : 'హిंदी ప్రశ్నలు'}
              </h4>
              <span style={{ fontSize: '24px', fontWeight: '800' }}>{voiceQueries.filter(q => q.langCode === 'hi-IN').length}</span>
            </div>
          </div>

          <div className="glass-card" style={{ display: 'flex', gap: '15px', alignItems: 'center', padding: '20px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'rgba(59, 130, 246, 0.1)', color: '#3B82F6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '12px' }}>
              ENG
            </div>
            <div>
              <h4 style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>
                {language === 'en' ? 'English Queries' : 'ఇంగ్లీష్ ప్రశ్నలు'}
              </h4>
              <span style={{ fontSize: '24px', fontWeight: '800' }}>{voiceQueries.filter(q => q.langCode === 'en-IN').length}</span>
            </div>
          </div>
        </div>

        {/* Voice Charts Grid */}
        <div className="grid-cols-2" style={{ gap: '20px', marginBottom: '35px' }}>
          {/* Donut Chart for Languages */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minHeight: '340px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '20px', width: '100%', textAlign: 'left', borderBottom: '1px solid var(--card-border)', paddingBottom: '10px' }}>
              🗣️ {language === 'en' ? 'Voice Languages Distribution' : 'భాషల వారీగా ప్రశ్నలు'}
            </h3>
            <div style={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <DonutChart data={voiceDonutData} />
            </div>
          </div>

          {/* Bar Chart for Commands matched */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', minHeight: '340px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '20px', borderBottom: '1px solid var(--card-border)', paddingBottom: '10px' }}>
              🤖 {language === 'en' ? 'Voice Nav Commands Triggered' : 'నిర్వహించిన వాయిస్ నావిగేషన్లు'}
            </h3>
            <div style={{ flexGrow: 1, display: 'flex', alignItems: 'center' }}>
              <VoiceBarChart data={displayVoiceBarData} />
            </div>
          </div>
        </div>

        {/* Voice Log list table */}
        <div className="glass-card" style={{ padding: '24px', marginBottom: '30px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
            <FileSpreadsheet size={20} />
            <span>{language === 'en' ? 'Voice Assistant Query Logs' : 'వాయిస్ సహాయక ప్రశ్నల లాగ్స్'}</span>
          </h3>

          <div style={{ overflowX: 'auto', width: '100%' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--card-border)', color: 'var(--text-muted)', fontWeight: '700' }}>
                  <th style={{ padding: '12px 10px', width: '15%' }}>{language === 'en' ? 'Time' : 'సమయం'}</th>
                  <th style={{ padding: '12px 10px', width: '30%' }}>{language === 'en' ? 'User Query' : 'యూజర్ ప్రశ్న'}</th>
                  <th style={{ padding: '12px 10px', width: '35%' }}>{language === 'en' ? 'AI Companion Response' : 'సహాయక సమాధానం'}</th>
                  <th style={{ padding: '12px 10px', width: '10%' }}>{language === 'en' ? 'Language' : 'భాష'}</th>
                  <th style={{ padding: '12px 10px', width: '10%' }}>{language === 'en' ? 'Command' : 'ఆదేశం'}</th>
                </tr>
              </thead>
              <tbody>
                {voiceQueries.length > 0 ? (
                  [...voiceQueries].reverse().map((item) => (
                    <tr key={item.id} style={{ borderBottom: '1px solid var(--card-border)' }}>
                      <td style={{ padding: '10px 10px', color: 'var(--text-muted)', fontSize: '12px' }}>
                        {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </td>
                      <td style={{ padding: '10px 10px', fontWeight: '600' }}>{item.query}</td>
                      <td style={{ padding: '10px 10px', fontSize: '12px', color: 'var(--text-muted)', whiteSpace: 'pre-wrap' }}>
                        {item.response}
                      </td>
                      <td style={{ padding: '10px 10px' }}>
                        <span style={{ 
                          padding: '3px 8px', 
                          borderRadius: '10px', 
                          backgroundColor: item.langCode === 'te-IN' ? 'rgba(16, 185, 129, 0.1)' : item.langCode === 'hi-IN' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(59, 130, 246, 0.1)',
                          color: item.langCode === 'te-IN' ? '#10B981' : item.langCode === 'hi-IN' ? '#F59E0B' : '#3B82F6',
                          fontWeight: '700',
                          fontSize: '11px'
                        }}>
                          {item.langCode === 'te-IN' ? 'తెలుగు' : item.langCode === 'hi-IN' ? 'हिन्दी' : 'English'}
                        </span>
                      </td>
                      <td style={{ padding: '10px 10px' }}>
                        <span style={{ 
                          padding: '3px 8px', 
                          borderRadius: '10px', 
                          backgroundColor: item.commandMatched && item.commandMatched !== 'None' ? 'rgba(139, 92, 246, 0.1)' : 'rgba(107, 114, 128, 0.1)',
                          color: item.commandMatched && item.commandMatched !== 'None' ? '#8B5CF6' : 'var(--text-muted)',
                          fontWeight: '700',
                          fontSize: '11px'
                        }}>
                          {item.commandMatched && item.commandMatched !== 'None' ? item.commandMatched.replace('Switch to ', '').replace('Open ', '') : 'None'}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                      {language === 'en' ? 'No voice logs available.' : 'వాయిస్ లాగ్స్ అందుబాటులో లేవు.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Inspect popup report card */}
      {selectedSurveyReport && (
        <div className="simulator-overlay">
          <div className="glass-card" style={{ maxWidth: '550px', width: '100%', padding: '24px', position: 'relative' }}>
            <button 
              onClick={() => setSelectedSurveyReport(null)}
              className="action-btn-circle"
              style={{ position: 'absolute', top: '15px', right: '15px' }}
            >
              <X size={20} />
            </button>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <span style={{ fontSize: '36px', fontWeight: '800', color: 'var(--primary-color)' }}>{selectedSurveyReport.score}%</span>
              <h3 style={{ fontSize: '20px', fontWeight: '800', margin: '8px 0 2px' }}>{selectedSurveyReport.name}</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: '600' }}>
                Persona: {selectedSurveyReport.persona.toUpperCase()} | Level: {selectedSurveyReport.level}
              </p>
            </div>

            <div style={{ borderTop: '1px solid var(--card-border)', paddingTop: '15px' }}>
              <h4 style={{ fontSize: '13px', fontWeight: '700', color: '#DC2626', textTransform: 'uppercase', marginBottom: '8px' }}>
                🚨 Identified Vulnerabilities:
              </h4>
              {selectedSurveyReport.risks && selectedSurveyReport.risks.length > 0 ? (
                <ul style={{ paddingLeft: '18px', fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {selectedSurveyReport.risks.map((risk, i) => (
                    <li key={i}>{risk.text}</li>
                  ))}
                </ul>
              ) : (
                <p style={{ fontSize: '12px', color: 'var(--secondary-color)', fontWeight: '600' }}>
                  ✓ Good safety awareness. No critical cyber vulnerabilities found.
                </p>
              )}
            </div>

            <button 
              className="btn-secondary" 
              onClick={() => setSelectedSurveyReport(null)}
              style={{ width: '100%', marginTop: '24px', borderRadius: '8px' }}
            >
              Close Inspector
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
