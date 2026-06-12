import React, { useState, useEffect } from 'react';
import { scholarshipService } from '../services/scholarshipService';
import { 
  Search, SlidersHorizontal, Award, Calendar, DollarSign, ExternalLink, 
  BookOpen, HelpCircle, FileText, CheckCircle, AlertCircle, X, Bookmark, 
  ChevronRight, ArrowLeft, ArrowRight, UserCheck, Lock, Upload, Sparkles 
} from 'lucide-react';

export default function ScholarshipEngine({ 
  profile, 
  onProfileUpdate, 
  savedList = [], 
  onSaveToggle, 
  recentlyViewed = [], 
  onRecordView,
  language = 'en' 
}) {
  const [scholarships, setScholarships] = useState([]);
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [selectedScholarship, setSelectedScholarship] = useState(null);
  const [activeDetailTab, setActiveDetailTab] = useState('overview');
  
  // Local filters (synced with profile or overrideable)
  const [filters, setFilters] = useState({
    search: '',
    category: 'All',
    educationLevel: 'All',
    gender: 'All',
    maxIncome: ''
  });

  // Interactive Walkthrough Simulator states
  const [showDemo, setShowDemo] = useState(false);
  const [demoStep, setDemoStep] = useState(1);
  const [demoAppId, setDemoAppId] = useState('');
  const [demoFiles, setDemoFiles] = useState([]);
  const [demoVerifying, setDemoVerifying] = useState(false);
  const [demoCompleteReceipt, setDemoCompleteReceipt] = useState(null);

  // Profile Form states (temporary before save)
  const [tempProfile, setTempProfile] = useState(profile || {
    educationLevel: 'undergraduate',
    course: 'engineering',
    state: 'Andhra Pradesh',
    category: 'OC',
    gender: 'Male',
    income: '400000',
    disability: 'No',
    academicPercentage: '75'
  });

  // Run recommendation match on load or profile change
  useEffect(() => {
    runRecommendation();
  }, [profile]);

  const runRecommendation = async () => {
    const matched = await scholarshipService.recommendScholarships(profile || tempProfile);
    setScholarships(matched);
  };

  const handleProfileSave = (e) => {
    e.preventDefault();
    onProfileUpdate(tempProfile);
    setShowProfileForm(false);
    runRecommendation();
  };

  const handleFilterChange = async (key, value) => {
    const updatedFilters = { ...filters, [key]: value };
    setFilters(updatedFilters);
    
    // Convert to query filters
    const searchFilters = {
      category: updatedFilters.category,
      educationLevel: updatedFilters.educationLevel,
      gender: updatedFilters.gender,
      income: updatedFilters.maxIncome
    };

    const list = await scholarshipService.getScholarships(searchFilters);
    
    // Map with profile recommendation status
    const recommendedList = list.map(item => {
      // Direct matching mock logic
      let isEligible = true;
      const reasons = [];

      if (profile.gender && item.eligibilityCriteria.gender !== 'All' && item.eligibilityCriteria.gender !== profile.gender) {
        isEligible = false; reasons.push(`Requires ${item.eligibilityCriteria.gender} gender.`);
      }
      if (profile.educationLevel && !item.eligibilityCriteria.educationLevel.includes(profile.educationLevel)) {
        isEligible = false; reasons.push(`Requires ${item.eligibilityCriteria.educationLevel.join('/')} education.`);
      }
      if (profile.category && item.id === 'postmatric_scst' && profile.category !== 'SC' && profile.category !== 'ST') {
        isEligible = false; reasons.push('SC/ST candidates only.');
      }
      const pInc = parseFloat(profile.income || 0);
      const cap = item.id === 'pragati_girl' ? 800000 
                : item.id === 'nmms_school' ? 350000 
                : item.id === 'postmatric_scst' ? 250000
                : item.id === 'svsg_girl' ? 500000 : null;
      if (cap && pInc > cap) {
        isEligible = false; reasons.push(`Income exceeds limit.`);
      }

      return {
        ...item,
        isEligible,
        reasons: reasons.length > 0 ? reasons : ['Eligible to apply.']
      };
    });

    // Apply search query locally
    const filtered = updatedFilters.search
      ? recommendedList.filter(s => s.name.toLowerCase().includes(updatedFilters.search.toLowerCase()))
      : recommendedList;

    setScholarships(filtered);
  };

  const handleOpenDetails = (schol) => {
    setSelectedScholarship(schol);
    setActiveDetailTab('overview');
    onRecordView(schol.id, 'scholarship');
  };

  // --- Walkthrough Simulator actions ---
  const startDemo = (schol) => {
    setDemoStep(1);
    setDemoFiles([]);
    setDemoVerifying(false);
    setDemoCompleteReceipt(null);
    
    // Create random mock student ID
    const randomId = 'NSP' + Math.floor(10000000 + Math.random() * 90000000);
    setDemoAppId(randomId);
    setShowDemo(true);
  };

  const handleDemoUpload = (type) => {
    if (!demoFiles.includes(type)) {
      setDemoFiles(prev => [...prev, type]);
    }
  };

  const handleDemoVerify = () => {
    setDemoVerifying(true);
    setTimeout(() => {
      setDemoVerifying(false);
      setDemoStep(4);
    }, 1500);
  };

  const handleDemoSubmit = () => {
    const receiptNum = 'REC-' + selectedScholarship.id.toUpperCase().substring(0, 5) + '-' + Math.floor(10000 + Math.random() * 90000);
    setDemoCompleteReceipt({
      receiptNumber: receiptNum,
      studentId: demoAppId,
      scholarshipName: selectedScholarship.name,
      amount: selectedScholarship.amount,
      date: new Date().toLocaleDateString()
    });
    setDemoStep(5);
  };

  return (
    <div className="container" style={{ padding: '24px 0' }}>
      
      {/* Search & Header banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap', gap: '15px' }}>
        <div>
          <h2 style={{ fontSize: '26px', fontWeight: '800' }}>
            {language === 'en' ? 'Smart Scholarship Recommendation Engine' : 'స్మార్ట్ స్కాలర్‌షిప్ సిఫార్సు కేంద్రం'}
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            {language === 'en' ? 'Buddy4Study style search matching schemes for your academic growth.' : 'మీ విద్యా ప్రగతి కోసం తగిన విద్యా సహాయ పథకాల వివరాలు.'}
          </p>
        </div>

        <button className="btn-secondary" onClick={() => setShowProfileForm(true)} style={{ borderRadius: '8px' }}>
          👤 {language === 'en' ? 'Update Eligibility Profile' : 'అర్హత ప్రొఫైల్ సవరించండి'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '30px' }}>
        
        {/* SIDEBAR FILTERS */}
        <aside className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px', height: 'fit-content' }}>
          <h3 style={{ fontSize: '15px', fontWeight: '800', borderBottom: '1px solid var(--card-border)', paddingBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <SlidersHorizontal size={16} />
            <span>{language === 'en' ? 'Filters' : 'వడపోత'}</span>
          </h3>

          {/* Search Input */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>{language === 'en' ? 'Search Name' : 'స్కాలర్‌షిప్ పేరు'}</label>
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '12px', color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                placeholder={language === 'en' ? 'Search terms...' : 'వెతకండి...'}
                style={{ width: '100%', paddingLeft: '28px', fontSize: '12px', border: '1px solid var(--card-border)', borderRadius: '6px', minHeight: '34px' }}
              />
            </div>
          </div>

          {/* Category Filter */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>{language === 'en' ? 'Social Category' : 'సామాజిక వర్గం'}</label>
            <select 
              value={filters.category} 
              onChange={(e) => handleFilterChange('category', e.target.value)}
              style={{ width: '100%', fontSize: '12px', border: '1px solid var(--card-border)', borderRadius: '6px', minHeight: '34px' }}
            >
              <option value="All">All Categories</option>
              <option value="OC">OC / General</option>
              <option value="BC">BC</option>
              <option value="SC">SC</option>
              <option value="ST">ST</option>
            </select>
          </div>

          {/* Education Level Filter */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>{language === 'en' ? 'Education Level' : 'చదువు స్థాయి'}</label>
            <select 
              value={filters.educationLevel} 
              onChange={(e) => handleFilterChange('educationLevel', e.target.value)}
              style={{ width: '100%', fontSize: '12px', border: '1px solid var(--card-border)', borderRadius: '6px', minHeight: '34px' }}
            >
              <option value="All">All Levels</option>
              <option value="school">School (9-12)</option>
              <option value="diploma">Diploma / Technical</option>
              <option value="undergraduate">Undergraduate (UG)</option>
              <option value="postgraduate">Postgraduate (PG)</option>
            </select>
          </div>

          {/* Gender Filter */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>{language === 'en' ? 'Gender' : 'లింగం'}</label>
            <select 
              value={filters.gender} 
              onChange={(e) => handleFilterChange('gender', e.target.value)}
              style={{ width: '100%', fontSize: '12px', border: '1px solid var(--card-border)', borderRadius: '6px', minHeight: '34px' }}
            >
              <option value="All">All Genders</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>

          {/* Max Income Limit */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>{language === 'en' ? 'Max Family Income' : 'గరిష్ట వార్షిక ఆదాయం'}</label>
            <input 
              type="number"
              placeholder="e.g. 300000"
              value={filters.maxIncome}
              onChange={(e) => handleFilterChange('maxIncome', e.target.value)}
              style={{ width: '100%', fontSize: '12px', border: '1px solid var(--card-border)', borderRadius: '6px', minHeight: '34px' }}
            />
          </div>
        </aside>

        {/* SCHOLARSHIP LIST */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-muted)' }}>
              {language === 'en' ? `Showing ${scholarships.length} scholarships` : `మొత్తం ${scholarships.length} స్కాలర్‌షిప్పులు లభించాయి`}
            </span>
          </div>

          {scholarships.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {scholarships.map((schol) => {
                const isSaved = savedList.includes(schol.id);
                return (
                  <div key={schol.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '15px', position: 'relative' }}>
                    
                    {/* Header line */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '15px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '11px', fontWeight: '700', padding: '3px 8px', borderRadius: '12px', backgroundColor: schol.isEligible ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', color: schol.isEligible ? 'var(--secondary-color)' : '#EF4444' }}>
                            {schol.isEligible 
                              ? (language === 'en' ? 'Direct Match' : 'అర్హత కలిగి ఉన్నారు') 
                              : (language === 'en' ? 'Ineligible' : 'అర్హత లేదు')}
                          </span>
                          <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600' }}>
                            ⏱️ Last Date: {schol.lastDate}
                          </span>
                        </div>

                        <h3 style={{ fontSize: '18px', fontWeight: '800', marginTop: '8px', color: 'var(--text-color)' }}>
                          {schol.name}
                        </h3>
                      </div>

                      {/* Bookmark button */}
                      <button 
                        onClick={() => onSaveToggle(schol.id, 'scholarship')}
                        className="action-btn-circle"
                        title="Save for Later"
                      >
                        <Bookmark size={18} fill={isSaved ? 'var(--accent-color)' : 'none'} color={isSaved ? 'var(--accent-color)' : 'currentColor'} />
                      </button>
                    </div>

                    <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                      {schol.description}
                    </p>

                    {/* Stats info strip */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', padding: '12px', backgroundColor: 'var(--background-color)', borderRadius: '8px' }}>
                      <div>
                        <span style={{ fontSize: '10px', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: '700' }}>Scholarship Benefit</span>
                        <span style={{ fontSize: '14px', fontWeight: '800', color: 'var(--primary-color)' }}>{schol.amount}</span>
                      </div>
                      <div>
                        <span style={{ fontSize: '10px', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: '700' }}>Income Limits</span>
                        <span style={{ fontSize: '12px', fontWeight: '700' }}>{schol.id === 'nfpwd_disability' ? 'No limit' : schol.incomeLimit.replace('Family income must not exceed ', '')}</span>
                      </div>
                      <div>
                        <span style={{ fontSize: '10px', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: '700' }}>Eligible Gender</span>
                        <span style={{ fontSize: '12px', fontWeight: '700' }}>{schol.eligibilityCriteria.gender === 'All' ? 'Male / Female' : schol.eligibilityCriteria.gender}</span>
                      </div>
                    </div>

                    {/* Ineligibility alerts */}
                    {!schol.isEligible && (
                      <div style={{ padding: '8px 12px', backgroundColor: 'rgba(239,68,68,0.05)', borderRadius: '6px', borderLeft: '3px solid #EF4444', display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <AlertCircle size={14} color="#EF4444" />
                        <span style={{ fontSize: '11px', color: '#B91C1C', fontWeight: '600' }}>
                          Reasons: {schol.reasons.join(', ')}
                        </span>
                      </div>
                    )}

                    {/* Actions footer */}
                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '5px' }}>
                      <button className="btn-outline" onClick={() => handleOpenDetails(schol)} style={{ borderRadius: '6px', padding: '6px 12px', minHeight: '34px', fontSize: '12px' }}>
                        {language === 'en' ? 'Detailed Overview' : 'మరిన్ని వివరాలు'}
                      </button>
                      
                      {schol.isEligible && (
                        <button className="btn-secondary" onClick={() => { setSelectedScholarship(schol); startDemo(schol); }} style={{ borderRadius: '6px', padding: '6px 12px', minHeight: '34px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Sparkles size={14} />
                          <span>{language === 'en' ? 'Interactive Guide' : 'ఆన్‌లైన్ దరఖాస్తు గైడ్'}</span>
                        </button>
                      )}
                    </div>

                  </div>
                );
              })}
            </div>
          ) : (
            <div className="glass-card" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
              {language === 'en' ? 'No scholarships match active filters.' : 'ఎలాంటి విద్యా సహాయ పత్రాలు లభించలేదు.'}
            </div>
          )}
        </section>
      </div>

      {/* DETAILED OVERVIEW MODAL */}
      {selectedScholarship && !showDemo && (
        <div className="simulator-overlay">
          <div className="glass-card" style={{ maxWidth: '650px', width: '100%', padding: '28px', maxHeight: '90vh', overflowY: 'auto', position: 'relative' }}>
            
            <button onClick={() => setSelectedScholarship(null)} className="action-btn-circle" style={{ position: 'absolute', top: '15px', right: '15px' }}>
              <X size={20} />
            </button>

            {/* Header info */}
            <div style={{ marginBottom: '20px', borderBottom: '1px solid var(--card-border)', paddingBottom: '15px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--primary-color)' }}>{selectedScholarship.name}</h3>
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '12px', fontWeight: '700', padding: '3px 8px', borderRadius: '12px', backgroundColor: 'rgba(30,58,138,0.1)', color: 'var(--primary-color)' }}>
                  💰 {selectedScholarship.amount}
                </span>
                <span style={{ fontSize: '12px', fontWeight: '700', padding: '3px 8px', borderRadius: '12px', backgroundColor: 'rgba(245,158,11,0.1)', color: 'var(--accent-color)' }}>
                  ⏱️ Last Date: {selectedScholarship.lastDate}
                </span>
              </div>
            </div>

            {/* Tab selection */}
            <div style={{ display: 'flex', gap: '10px', borderBottom: '1.5px solid var(--card-border)', marginBottom: '20px', overflowX: 'auto', whiteSpace: 'nowrap', paddingBottom: '8px' }}>
              {['overview', 'eligibility', 'documents', 'process', 'faq'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveDetailTab(tab)}
                  style={{
                    padding: '4px 12px',
                    backgroundColor: activeDetailTab === tab ? 'var(--primary-color)' : 'transparent',
                    color: activeDetailTab === tab ? 'white' : 'var(--text-color)',
                    border: 'none',
                    borderRadius: '16px',
                    fontSize: '12px',
                    fontWeight: '700',
                    minHeight: '28px'
                  }}
                >
                  {tab.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Tab content rendering */}
            <div style={{ minHeight: '200px', fontSize: '14px', lineHeight: '1.6', color: 'var(--text-color)' }}>
              {activeDetailTab === 'overview' && (
                <div>
                  <h4 style={{ fontWeight: '700', marginBottom: '8px' }}>Scholarship Scheme Overview</h4>
                  <p>{selectedScholarship.overview}</p>
                  <h4 style={{ fontWeight: '700', marginTop: '15px', marginBottom: '8px' }}>Financial Benefits</h4>
                  <p>{selectedScholarship.benefits}</p>
                </div>
              )}

              {activeDetailTab === 'eligibility' && (
                <div>
                  <h4 style={{ fontWeight: '700', marginBottom: '8px' }}>Eligibility Criteria Rules</h4>
                  <ul style={{ paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <li><strong>Genders Eligible:</strong> {selectedScholarship.eligibilityCriteria.gender === 'All' ? 'Male / Female' : selectedScholarship.eligibilityCriteria.gender}</li>
                    <li><strong>Education Threshold:</strong> Fits {selectedScholarship.eligibilityCriteria.educationLevel.join(', ')} stages.</li>
                    <li><strong>Income Ceiling Limit:</strong> {selectedScholarship.incomeLimit}</li>
                    <li><strong>Academic Merit Marks:</strong> Requires at least {selectedScholarship.eligibilityCriteria.minPercentage}% score.</li>
                  </ul>
                </div>
              )}

              {activeDetailTab === 'documents' && (
                <div>
                  <h4 style={{ fontWeight: '700', marginBottom: '8px' }}>Required Application Files</h4>
                  <ul style={{ paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {selectedScholarship.requiredDocuments.map((doc, idx) => (
                      <li key={idx}>📂 {doc}</li>
                    ))}
                  </ul>
                </div>
              )}

              {activeDetailTab === 'process' && (
                <div>
                  <h4 style={{ fontWeight: '700', marginBottom: '8px' }}>Step-by-step Registration Guide</h4>
                  <ol style={{ paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {selectedScholarship.applicationProcess.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ol>
                  
                  <h4 style={{ fontWeight: '700', marginTop: '18px', marginBottom: '8px', color: '#DC2626' }}>⚠️ Common Rejection Mistakes</h4>
                  <ul style={{ paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '6px', color: '#B91C1C' }}>
                    {selectedScholarship.commonMistakes.map((mistake, idx) => (
                      <li key={idx}>✖ {mistake}</li>
                    ))}
                  </ul>
                </div>
              )}

              {activeDetailTab === 'faq' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  {selectedScholarship.faqs.map((faq, idx) => (
                    <div key={idx}>
                      <h5 style={{ fontWeight: '700', color: 'var(--primary-color)' }}>Q: {faq.q}</h5>
                      <p style={{ fontStyle: 'italic', paddingLeft: '10px', borderLeft: '2px solid var(--card-border)', marginTop: '4px' }}>A: {faq.a}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '30px', borderTop: '1px solid var(--card-border)', paddingTop: '20px' }}>
              <button className="btn-outline" onClick={() => window.open(selectedScholarship.officialWebsite, '_blank')} style={{ flex: 1, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                <span>Official Web Portal</span>
                <ExternalLink size={14} />
              </button>
              
              {selectedScholarship.isEligible && (
                <button className="btn-secondary" onClick={() => startDemo(selectedScholarship)} style={{ flex: 1, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                  <Sparkles size={14} />
                  <span>Start Mock Demo</span>
                </button>
              )}
            </div>

          </div>
        </div>
      )}

      {/* INTERACTIVE MOCK DEMO TIMELINE */}
      {showDemo && selectedScholarship && (
        <div className="simulator-overlay">
          <div className="glass-card" style={{ maxWidth: '600px', width: '100%', padding: '28px', maxHeight: '90vh', overflowY: 'auto', position: 'relative' }}>
            
            <button onClick={() => setShowDemo(false)} className="action-btn-circle" style={{ position: 'absolute', top: '15px', right: '15px' }}>
              <X size={20} />
            </button>

            <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '8px' }}>
              💻 Interactive Tutorial: Applying for {selectedScholarship.id.startsWith('pragati') ? 'Pragati' : 'Scholarship'}
            </h3>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '20px', textTransform: 'uppercase', fontWeight: '700' }}>
              Educational Walkthrough • No actual documents saved
            </p>

            {/* Stepper Progress bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px', position: 'relative' }}>
              <div style={{ position: 'absolute', top: '15px', left: '10%', right: '10%', height: '3px', backgroundColor: 'var(--card-border)', zIndex: 1 }}>
                <div style={{ height: '100%', backgroundColor: 'var(--secondary-color)', width: `${((demoStep - 1) / 4) * 100}%`, transition: 'all 0.4s ease' }} />
              </div>

              {[1, 2, 3, 4, 5].map((st) => (
                <div key={st} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', zIndex: 2 }}>
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: demoStep > st ? 'var(--secondary-color)' : demoStep === st ? 'var(--primary-color)' : 'var(--background-color)',
                    color: demoStep >= st ? 'white' : 'var(--text-muted)',
                    border: '2px solid ' + (demoStep >= st ? 'transparent' : 'var(--card-border)'),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: '700',
                    fontSize: '12px'
                  }}>
                    {demoStep > st ? '✓' : st}
                  </div>
                  <span style={{ fontSize: '9px', fontWeight: '700', marginTop: '6px', color: demoStep === st ? 'var(--primary-color)' : 'var(--text-muted)' }}>
                    {st === 1 ? 'Register' : st === 2 ? 'Profile' : st === 3 ? 'Upload' : st === 4 ? 'Verify' : 'Submit'}
                  </span>
                </div>
              ))}
            </div>

            {/* Steps execution blocks */}
            <div style={{ minHeight: '260px', padding: '20px', backgroundColor: 'var(--background-color)', borderRadius: '12px', border: '1px solid var(--card-border)', marginBottom: '24px' }}>
              
              {/* Step 1: NSP portal Sign up */}
              {demoStep === 1 && (
                <div style={{ textAlign: 'center' }}>
                  <Smartphone size={40} color="var(--primary-color)" style={{ margin: '0 auto 15px' }} />
                  <h4 style={{ fontWeight: '700', fontSize: '16px', marginBottom: '10px' }}>Step 1: Account Registration</h4>
                  <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px' }}>
                    First, you register on the National Portal. This links your Aadhaar to track your scholarship.
                  </p>
                  <div className="glass-card" style={{ padding: '16px', background: 'white', maxWidth: '340px', margin: '0 auto', textAlign: 'left' }}>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>Assigned Mock Student ID</span>
                    <span style={{ fontSize: '18px', fontWeight: '800', color: 'var(--primary-color)', fontFamily: 'monospace' }}>{demoAppId}</span>
                  </div>
                  <button className="btn-primary" onClick={() => setDemoStep(2)} style={{ marginTop: '24px', borderRadius: '8px' }}>
                    Next: Create Application Profile
                  </button>
                </div>
              )}

              {/* Step 2: Auto Fill Profile details check */}
              {demoStep === 2 && (
                <div>
                  <h4 style={{ fontWeight: '700', fontSize: '16px', marginBottom: '10px', textAlign: 'center' }}>Step 2: Review Qualification Details</h4>
                  <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '15px', textAlign: 'center' }}>
                    The portal automatically fills and reviews your eligibility details. Double check them:
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px', padding: '10px', backgroundColor: 'white', borderRadius: '8px' }}>
                    <div><strong>Full Name:</strong> {profile.fullName || 'User'}</div>
                    <div><strong>Education Stage:</strong> {profile.educationLevel}</div>
                    <div><strong>Category:</strong> {profile.category}</div>
                    <div><strong>Gender:</strong> {profile.gender}</div>
                    <div><strong>Academic Score:</strong> {profile.academicPercentage}%</div>
                    <div><strong>Annual Income:</strong> ₹{parseFloat(profile.income).toLocaleString('en-IN')}</div>
                  </div>
                  <button className="btn-primary" onClick={() => setDemoStep(3)} style={{ width: '100%', marginTop: '24px', borderRadius: '8px' }}>
                    Next: Upload Mandatory Scans
                  </button>
                </div>
              )}

              {/* Step 3: Mock drag drop uploads */}
              {demoStep === 3 && (
                <div>
                  <h4 style={{ fontWeight: '700', fontSize: '16px', marginBottom: '8px', textAlign: 'center' }}>Step 3: Upload Scanned Files</h4>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '20px', textAlign: 'center' }}>
                    Upload files requested for {selectedScholarship.name.substring(0, 30)}...
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {selectedScholarship.requiredDocuments.slice(0, 3).map((doc, idx) => {
                      const isUploaded = demoFiles.includes(doc);
                      return (
                        <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: 'white', borderRadius: '8px', border: isUploaded ? '1.5px solid var(--secondary-color)' : '1px dashed var(--card-border)' }}>
                          <span style={{ fontSize: '12px', fontWeight: '700' }}>{doc}</span>
                          <button 
                            className={isUploaded ? 'btn-secondary' : 'btn-outline'}
                            onClick={() => handleDemoUpload(doc)}
                            style={{ minHeight: '30px', minWidth: '80px', padding: '0 8px', borderRadius: '6px', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}
                          >
                            <Upload size={12} />
                            <span>{isUploaded ? 'Uploaded' : 'Upload'}</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <button 
                    className="btn-primary" 
                    onClick={handleDemoVerify} 
                    disabled={demoFiles.length < 2}
                    style={{ width: '100%', marginTop: '24px', borderRadius: '8px', opacity: demoFiles.length < 2 ? 0.5 : 1 }}
                  >
                    Next: Run Verification Checks
                  </button>
                </div>
              )}

              {/* Step 4: Loading / check verifications */}
              {demoStep === 4 && (
                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                  {demoVerifying ? (
                    <div>
                      <div style={{ width: '40px', height: '40px', border: '3px solid var(--card-border)', borderTopColor: 'var(--primary-color)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 15px' }} />
                      <h4 style={{ fontWeight: '700' }}>Verifying Documents...</h4>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Cross-referencing parameters with Aadhaar databases...</p>
                    </div>
                  ) : (
                    <div>
                      <CheckCircle color="var(--secondary-color)" size={44} style={{ margin: '0 auto 15px' }} />
                      <h4 style={{ fontWeight: '700', fontSize: '16px', marginBottom: '8px' }}>Verification Successful!</h4>
                      <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px' }}>
                        Income and Category documents verified with official registries automatically.
                      </p>
                      <button className="btn-primary" onClick={handleDemoSubmit} style={{ width: '100%', borderRadius: '8px' }}>
                        Submit Application
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Step 5: Submission complete receipt */}
              {demoStep === 5 && demoCompleteReceipt && (
                <div style={{ textAlign: 'center' }}>
                  <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'rgba(16,185,129,0.1)', color: 'var(--secondary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 15px' }}>
                    <CheckCircle size={32} />
                  </div>
                  <h4 style={{ fontWeight: '800', fontSize: '18px', color: 'var(--secondary-color)', marginBottom: '15px' }}>Application Submitted!</h4>

                  <div style={{ padding: '16px', backgroundColor: 'white', borderRadius: '8px', border: '1px solid var(--card-border)', textAlign: 'left', fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div><strong>Receipt Number:</strong> <span style={{ fontFamily: 'monospace', fontWeight: '700' }}>{demoCompleteReceipt.receiptNumber}</span></div>
                    <div><strong>Student ID:</strong> {demoCompleteReceipt.studentId}</div>
                    <div><strong>Scheme:</strong> {demoCompleteReceipt.scholarshipName}</div>
                    <div><strong>Amount details:</strong> {demoCompleteReceipt.amount}</div>
                    <div><strong>Date submitted:</strong> {demoCompleteReceipt.date}</div>
                  </div>

                  <div className="glass-card" style={{ padding: '12px', border: '1.5px solid var(--accent-color)', backgroundColor: 'rgba(245,158,11,0.03)', marginTop: '20px', display: 'flex', gap: '8px', alignItems: 'flex-start', textAlign: 'left' }}>
                    <Lock size={20} color="var(--accent-color)" style={{ flexShrink: 0 }} />
                    <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: '600' }}>
                      ⚠️ <strong>CYBER SAFETY RULE:</strong> The government will NEVER call or send SMS asking you for bank PINs or OTPs to credit your scholarship. Report any calls asking for money on cybercrime.gov.in.
                    </span>
                  </div>

                  <button className="btn-secondary" onClick={() => setShowDemo(false)} style={{ width: '100%', marginTop: '24px', borderRadius: '8px' }}>
                    Finish & Exit Walkthrough
                  </button>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* ELIGIBILITY PROFILE MODAL FORM */}
      {showProfileForm && (
        <div className="simulator-overlay">
          <form onSubmit={handleProfileSave} className="glass-card" style={{ maxWidth: '480px', width: '100%', padding: '24px', position: 'relative' }}>
            <button type="button" onClick={() => setShowProfileForm(false)} className="action-btn-circle" style={{ position: 'absolute', top: '15px', right: '15px' }}>
              <X size={20} />
            </button>

            <h3 style={{ fontSize: '20px', fontWeight: '800', marginBottom: '20px', borderBottom: '1px solid var(--card-border)', paddingBottom: '10px' }}>
              {language === 'en' ? 'Eligibility Profile' : 'అర్హత ప్రొఫైల్ వివరాలు'}
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '25px', maxHeight: '60vh', overflowY: 'auto', paddingRight: '5px' }}>
              
              {/* Full Name */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <label style={{ fontSize: '12px', fontWeight: '700' }}>{language === 'en' ? 'Full Name' : 'పూర్తి పేరు'}</label>
                <input 
                  type="text" 
                  value={tempProfile.fullName || ''}
                  onChange={(e) => setTempProfile(p => ({ ...p, fullName: e.target.value }))}
                  required
                  style={{ padding: '8px 12px', border: '1.5px solid var(--card-border)', borderRadius: '6px', fontSize: '13px' }}
                />
              </div>

              {/* Education level */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <label style={{ fontSize: '12px', fontWeight: '700' }}>{language === 'en' ? 'Education Level' : 'చదువు స్థాయి'}</label>
                <select 
                  value={tempProfile.educationLevel}
                  onChange={(e) => setTempProfile(p => ({ ...p, educationLevel: e.target.value }))}
                  style={{ padding: '8px 12px', border: '1.5px solid var(--card-border)', borderRadius: '6px', fontSize: '13px' }}
                >
                  <option value="school">School (Class 9-12)</option>
                  <option value="diploma">Diploma / ITI</option>
                  <option value="undergraduate">Undergraduate (Degree/B.Tech)</option>
                  <option value="postgraduate">Postgraduate (PG/Research)</option>
                </select>
              </div>

              {/* Course stream */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <label style={{ fontSize: '12px', fontWeight: '700' }}>{language === 'en' ? 'Course Stream' : 'కోర్సు రకం'}</label>
                <select 
                  value={tempProfile.course}
                  onChange={(e) => setTempProfile(p => ({ ...p, course: e.target.value }))}
                  style={{ padding: '8px 12px', border: '1.5px solid var(--card-border)', borderRadius: '6px', fontSize: '13px' }}
                >
                  <option value="general">General (B.Sc, B.Com, School)</option>
                  <option value="engineering">Technical / Engineering</option>
                  <option value="medicine">Medical / Biotech</option>
                  <option value="arts">Arts / Humanities</option>
                </select>
              </div>

              {/* State */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <label style={{ fontSize: '12px', fontWeight: '700' }}>{language === 'en' ? 'State' : 'రాష్ట్రం'}</label>
                <input 
                  type="text" 
                  value={tempProfile.state}
                  onChange={(e) => setTempProfile(p => ({ ...p, state: e.target.value }))}
                  style={{ padding: '8px 12px', border: '1.5px solid var(--card-border)', borderRadius: '6px', fontSize: '13px' }}
                />
              </div>

              {/* Category */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <label style={{ fontSize: '12px', fontWeight: '700' }}>{language === 'en' ? 'Caste Category' : 'కుల వర్గం'}</label>
                <select 
                  value={tempProfile.category}
                  onChange={(e) => setTempProfile(p => ({ ...p, category: e.target.value }))}
                  style={{ padding: '8px 12px', border: '1.5px solid var(--card-border)', borderRadius: '6px', fontSize: '13px' }}
                >
                  <option value="OC">OC / General</option>
                  <option value="BC">BC</option>
                  <option value="SC">SC</option>
                  <option value="ST">ST</option>
                </select>
              </div>

              {/* Gender */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <label style={{ fontSize: '12px', fontWeight: '700' }}>{language === 'en' ? 'Gender' : 'లింగం'}</label>
                <select 
                  value={tempProfile.gender}
                  onChange={(e) => setTempProfile(p => ({ ...p, gender: e.target.value }))}
                  style={{ padding: '8px 12px', border: '1.5px solid var(--card-border)', borderRadius: '6px', fontSize: '13px' }}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Annual income */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <label style={{ fontSize: '12px', fontWeight: '700' }}>{language === 'en' ? 'Annual Family Income (₹)' : 'కుటుంబ వార్షిక ఆదాయం (₹)'}</label>
                <input 
                  type="number" 
                  value={tempProfile.income}
                  onChange={(e) => setTempProfile(p => ({ ...p, income: e.target.value }))}
                  style={{ padding: '8px 12px', border: '1.5px solid var(--card-border)', borderRadius: '6px', fontSize: '13px' }}
                />
              </div>

              {/* Academic percentage */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <label style={{ fontSize: '12px', fontWeight: '700' }}>{language === 'en' ? 'Academic Score Percentage (%)' : 'గత పరీక్ష మార్కుల శాతం (%)'}</label>
                <input 
                  type="number" 
                  min="0" 
                  max="100"
                  value={tempProfile.academicPercentage}
                  onChange={(e) => setTempProfile(p => ({ ...p, academicPercentage: e.target.value }))}
                  style={{ padding: '8px 12px', border: '1.5px solid var(--card-border)', borderRadius: '6px', fontSize: '13px' }}
                />
              </div>

              {/* Disability status */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <label style={{ fontSize: '12px', fontWeight: '700' }}>{language === 'en' ? 'Persons with Disability (PwD)?' : 'వికలాంగులా (PwD)?'}</label>
                <select 
                  value={tempProfile.disability}
                  onChange={(e) => setTempProfile(p => ({ ...p, disability: e.target.value }))}
                  style={{ padding: '8px 12px', border: '1.5px solid var(--card-border)', borderRadius: '6px', fontSize: '13px' }}
                >
                  <option value="No">No / లేదు</option>
                  <option value="Yes">Yes / అవును</option>
                </select>
              </div>

            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', borderRadius: '8px' }}>
              {language === 'en' ? 'Save Profile & Calculate Matches' : 'ప్రొఫైల్ సేవ్ చేసి సరిపోల్చుకోండి'}
            </button>
          </form>
        </div>
      )}

    </div>
  );
}
