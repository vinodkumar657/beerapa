import React, { useState, useEffect } from 'react';
import { schemeService } from '../services/schemeService';
import { 
  HelpCircle, Eye, ChevronRight, Landmark, ExternalLink, Calendar, 
  Search, CheckSquare, Square, CheckCircle, Info, Lock, ArrowLeft, 
  ArrowRight, Users, UserCheck, X, Sparkles, TrendingUp 
} from 'lucide-react';

export default function SchemeWizard({ 
  profile,
  savedList = [], 
  onSaveToggle, 
  recentlyViewed = [], 
  onRecordView,
  language = 'en' 
}) {
  const [activeTab, setActiveTab] = useState('wizard'); // wizard or categories
  const [categorySelection, setCategorySelection] = useState('All'); // For direct index
  const [schemes, setSchemes] = useState([]);
  
  // Wizard States
  const [wizardStep, setWizardStep] = useState(1); // 1: Role, 2: Info
  const [wizardInputs, setWizardInputs] = useState({
    role: profile.persona || 'student',
    age: profile.age === 'under18' ? '16' : profile.age === 'above60' ? '65' : '30',
    occupation: profile.persona === 'student' ? 'student' : profile.persona === 'farmer' ? 'agriculture' : 'unemployed',
    income: profile.income || '300000',
    category: profile.category || 'OC'
  });
  const [wizardMatches, setWizardMatches] = useState([]);

  // Details Modal States
  const [selectedScheme, setSelectedScheme] = useState(null);
  const [showWalkthrough, setShowWalkthrough] = useState(false);
  const [walkthroughStep, setWalkthroughStep] = useState(1);
  const [checkedDocs, setCheckedDocs] = useState([]); // Simulated documents checklist
  const [walkthroughAppId, setWalkthroughAppId] = useState('');

  useEffect(() => {
    loadCategorySchemes();
  }, [categorySelection]);

  const loadCategorySchemes = async () => {
    const data = await schemeService.getSchemesByCategory(categorySelection);
    
    // Map with profile eligibility
    const mapped = data.map(item => {
      let isEligible = true;
      const reasons = [];
      
      const role = profile.persona;
      if (role && !item.eligibilityRules.roles.includes(role)) {
        isEligible = false; reasons.push(`Targets ${item.eligibilityRules.roles.join('/')}`);
      }
      const inc = parseFloat(profile.income || 0);
      if (item.eligibilityRules.maxIncome && inc > item.eligibilityRules.maxIncome) {
        isEligible = false; reasons.push(`Income exceeds ₹${item.eligibilityRules.maxIncome}`);
      }

      return {
        ...item,
        isEligible,
        reasons: reasons.length > 0 ? reasons : ['Eligible to apply.']
      };
    });

    setSchemes(mapped);
  };

  const handleStartWizard = () => {
    setWizardStep(1);
    setWizardInputs({
      role: profile.persona || 'student',
      age: profile.age === 'under18' ? '16' : profile.age === 'above60' ? '65' : '30',
      occupation: profile.persona === 'student' ? 'student' : profile.persona === 'farmer' ? 'agriculture' : 'unemployed',
      income: profile.income || '300000',
      category: profile.category || 'OC'
    });
    setWizardMatches([]);
  };

  const handleRunWizard = async () => {
    const matched = await schemeService.recommendSchemes(wizardInputs);
    setWizardMatches(matched);
    setWizardStep(3); // Result step
  };

  const handleOpenWalkthrough = (scheme) => {
    setSelectedScheme(scheme);
    setWalkthroughStep(1);
    setCheckedDocs([]);
    
    // Create random mock application id
    const appNum = 'SCH-' + Math.floor(100000 + Math.random() * 900000);
    setWalkthroughAppId(appNum);
    setShowWalkthrough(true);
    onRecordView(scheme.id, 'scheme');
  };

  const handleToggleDocCheck = (doc) => {
    if (checkedDocs.includes(doc)) {
      setCheckedDocs(prev => prev.filter(d => d !== doc));
    } else {
      setCheckedDocs(prev => [...prev, doc]);
    }
  };

  return (
    <div className="container" style={{ padding: '24px 0' }}>
      
      {/* Top Banner & Tab switches */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap', gap: '15px' }}>
        <div>
          <h2 style={{ fontSize: '26px', fontWeight: '800' }}>
            {language === 'en' ? 'Government Scheme Recommendation Center' : 'ప్రభుత్వ పథకాల సిఫార్సు కేంద్రం'}
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            {language === 'en' ? 'Navigate official portals and find matching schemes using the eligibility wizard.' : 'మీ అర్హతలను బట్టి ప్రభుత్వం నుండి లభించే వివిధ సంక్షేమ పథకాల సమాచారం.'}
          </p>
        </div>

        {/* Tab selection buttons */}
        <div style={{ display: 'flex', gap: '10px', backgroundColor: 'var(--card-border)', padding: '4px', borderRadius: '8px' }}>
          <button 
            className="btn-outline" 
            onClick={() => { setActiveTab('wizard'); handleStartWizard(); }}
            style={{ 
              backgroundColor: activeTab === 'wizard' ? 'var(--primary-color)' : 'transparent',
              color: activeTab === 'wizard' ? 'white' : 'var(--text-color)',
              border: 'none',
              borderRadius: '6px',
              minHeight: '34px',
              fontSize: '12px',
              fontWeight: '700'
            }}
          >
            🎯 {language === 'en' ? 'Recommendation Wizard' : 'అర్హత విశ్లేషణ'}
          </button>
          <button 
            className="btn-outline" 
            onClick={() => setActiveTab('categories')}
            style={{ 
              backgroundColor: activeTab === 'categories' ? 'var(--primary-color)' : 'transparent',
              color: activeTab === 'categories' ? 'white' : 'var(--text-color)',
              border: 'none',
              borderRadius: '6px',
              minHeight: '34px',
              fontSize: '12px',
              fontWeight: '700'
            }}
          >
            🏛️ {language === 'en' ? 'Scheme Categories' : 'పథకాల విభాగాలు'}
          </button>
        </div>
      </div>

      {/* TABS 1: WIZARD WORKSPACE */}
      {activeTab === 'wizard' && (
        <div className="glass-card" style={{ maxWidth: '650px', margin: '0 auto', padding: '30px' }}>
          
          {/* Step 1: Choose Role */}
          {wizardStep === 1 && (
            <div style={{ textAlign: 'center' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '800', marginBottom: '10px' }}>
                {language === 'en' ? 'Step 1: What is your primary profile?' : 'దశ 1: మీ ప్రధాన వృత్తి/విభాగం ఏమిటి?'}
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '30px' }}>
                Select the role that fits you best to filter targeted welfare schemes.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px', marginBottom: '30px' }}>
                {[
                  { id: 'student', label: '🎓 Student', labelTe: '🎓 విద్యార్థి' },
                  { id: 'farmer', label: '🌾 Farmer', labelTe: '🌾 రైతు' },
                  { id: 'woman', label: '👩 Woman', labelTe: '👩 మహిళ' },
                  { id: 'senior', label: '👴 Senior Citizen', labelTe: '👴 పెద్ద వయస్సు వారు' },
                  { id: 'jobseeker', label: '💼 Job Seeker', labelTe: '💼 ఉద్యోగ అన్వేషి' }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setWizardInputs(p => ({ ...p, role: item.id }))}
                    style={{
                      padding: '16px 10px',
                      borderRadius: '12px',
                      border: '2px solid ' + (wizardInputs.role === item.id ? 'var(--primary-color)' : 'var(--card-border)'),
                      backgroundColor: wizardInputs.role === item.id ? 'rgba(30,58,138,0.03)' : 'white',
                      fontWeight: '700',
                      fontSize: '13px',
                      color: 'var(--text-color)',
                      transition: 'all 0.2s ease',
                      minHeight: '80px'
                    }}
                  >
                    {language === 'en' ? item.label : item.labelTe}
                  </button>
                ))}
              </div>

              <button className="btn-primary" onClick={() => setWizardStep(2)} style={{ width: '100%', borderRadius: '8px' }}>
                {language === 'en' ? 'Next: Financial Details' : 'ముందుకు: ఆదాయ వివరాలు'}
              </button>
            </div>
          )}

          {/* Step 2: Collect Demographics */}
          {wizardStep === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '800', textAlign: 'center', marginBottom: '5px' }}>
                {language === 'en' ? 'Step 2: Tell us more about yourself' : 'దశ 2: మీ గురించిన మరికొన్ని వివరాలు'}
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', textAlign: 'center', marginBottom: '15px' }}>
                We use these to cross reference income ceilings and age eligibility.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {/* Age Input */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '13px', fontWeight: '700' }}>{language === 'en' ? 'Age (in Years)' : 'వయస్సు (సంవత్సరాలలో)'}</label>
                  <input 
                    type="number" 
                    value={wizardInputs.age}
                    onChange={(e) => setWizardInputs(p => ({ ...p, age: e.target.value }))}
                    style={{ padding: '10px 14px', border: '1.5px solid var(--card-border)', borderRadius: '8px' }}
                  />
                </div>

                {/* Occupation Selection */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '13px', fontWeight: '700' }}>{language === 'en' ? 'Current Occupation' : 'ప్రస్తుత ఉద్యోగం/వ్యాపారం'}</label>
                  <select 
                    value={wizardInputs.occupation}
                    onChange={(e) => setWizardInputs(p => ({ ...p, occupation: e.target.value }))}
                    style={{ padding: '10px 14px', border: '1.5px solid var(--card-border)', borderRadius: '8px' }}
                  >
                    <option value="student">Student / చదువుకుంటున్నారు</option>
                    <option value="agriculture">Agriculture / వ్యవసాయం</option>
                    <option value="business">Small business / వ్యాపారం</option>
                    <option value="homemaker">Homemaker / గృహిణి</option>
                    <option value="unemployed">Unemployed / ఉద్యోగం లేదు</option>
                    <option value="retired">Retired / రిటైర్డ్</option>
                  </select>
                </div>

                {/* Income selection */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '13px', fontWeight: '700' }}>{language === 'en' ? 'Annual Family Income (₹)' : 'కుటుంబ వార్షిక ఆదాయం (₹)'}</label>
                  <input 
                    type="number" 
                    value={wizardInputs.income}
                    onChange={(e) => setWizardInputs(p => ({ ...p, income: e.target.value }))}
                    style={{ padding: '10px 14px', border: '1.5px solid var(--card-border)', borderRadius: '8px' }}
                  />
                </div>

                {/* Category selection */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '13px', fontWeight: '700' }}>{language === 'en' ? 'Category' : 'కుల వర్గం'}</label>
                  <select 
                    value={wizardInputs.category}
                    onChange={(e) => setWizardInputs(p => ({ ...p, category: e.target.value }))}
                    style={{ padding: '10px 14px', border: '1.5px solid var(--card-border)', borderRadius: '8px' }}
                  >
                    <option value="OC">OC / General</option>
                    <option value="BC">BC</option>
                    <option value="SC">SC</option>
                    <option value="ST">ST</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '15px', marginTop: '15px' }}>
                <button className="btn-outline" onClick={() => setWizardStep(1)} style={{ flex: 1, borderRadius: '8px' }}>
                  {language === 'en' ? 'Back' : 'వెనుకకు'}
                </button>
                <button className="btn-primary" onClick={handleRunWizard} style={{ flex: 2, borderRadius: '8px' }}>
                  {language === 'en' ? 'Generate Scheme Recommendations' : 'అర్హత ఉన్న పథకాలు చూపించు'}
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Matches output list */}
          {wizardStep === 3 && (
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: '800', textAlign: 'center', marginBottom: '8px' }}>
                🎉 {language === 'en' ? 'Your Matching Welfare Schemes' : 'మీకు అర్హత ఉన్న ప్రభుత్వ పథకాలు'}
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center', marginBottom: '25px' }}>
                Matched based on role: {wizardInputs.role.toUpperCase()}, Income: ₹{parseInt(wizardInputs.income).toLocaleString('en-IN')}, Age: {wizardInputs.age}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '30px' }}>
                {wizardMatches.map((scheme) => (
                  <div key={scheme.id} style={{
                    padding: '16px',
                    border: '1.5px solid ' + (scheme.isEligible ? 'var(--card-border)' : 'rgba(239,68,68,0.2)'),
                    borderRadius: '12px',
                    backgroundColor: scheme.isEligible ? 'white' : 'rgba(239,68,68,0.02)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <h4 style={{ fontWeight: '800', fontSize: '15px', color: 'var(--text-color)' }}>{scheme.name}</h4>
                      <span style={{ fontSize: '10px', padding: '2px 8px', borderRadius: '10px', fontWeight: '700', backgroundColor: scheme.isEligible ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', color: scheme.isEligible ? 'var(--secondary-color)' : '#EF4444' }}>
                        {scheme.isEligible ? 'Eligible' : 'Ineligible'}
                      </span>
                    </div>
                    
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{scheme.description}</p>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '5px' }}>
                      <span style={{ fontSize: '11px', color: 'var(--primary-color)', fontWeight: '700' }}>🎁 {scheme.benefits.substring(0, 32)}...</span>
                      {scheme.isEligible && (
                        <button className="btn-secondary" onClick={() => handleOpenWalkthrough(scheme)} style={{ minHeight: '30px', minWidth: 'auto', padding: '0 10px', borderRadius: '6px', fontSize: '11px' }}>
                          Walkthrough Guide
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '15px' }}>
                <button className="btn-outline" onClick={() => setWizardStep(2)} style={{ flex: 1, borderRadius: '8px' }}>
                  {language === 'en' ? 'Edit Profile details' : 'వివరాలు సవరించు'}
                </button>
                <button className="btn-primary" onClick={handleStartWizard} style={{ flex: 1, borderRadius: '8px' }}>
                  {language === 'en' ? 'Start New Test' : 'మళ్లీ మొదటి నుండి'}
                </button>
              </div>
            </div>
          )}

        </div>
      )}

      {/* TABS 2: DIRECT CATEGORIES INDEX */}
      {activeTab === 'categories' && (
        <div>
          {/* Categories navigation list */}
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '25px', justifyContent: 'center' }}>
            {['All', 'Students', 'Farmers', 'Women', 'Senior Citizens', 'Entrepreneurs'].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategorySelection(cat)}
                style={{
                  padding: '6px 14px',
                  backgroundColor: categorySelection === cat ? 'var(--primary-color)' : 'var(--card-bg)',
                  color: categorySelection === cat ? 'white' : 'var(--text-color)',
                  border: '1px solid var(--card-border)',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: '700',
                  minHeight: '32px'
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Schemes index cards list */}
          <div className="grid-cols-2">
            {schemes.map((s) => {
              const isSaved = savedList.includes(s.id);
              return (
                <div key={s.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <span style={{ fontSize: '10px', fontWeight: '700', color: 'white', backgroundColor: 'var(--primary-color)', padding: '2px 8px', borderRadius: '10px' }}>
                        {s.category.toUpperCase()}
                      </span>
                      <button 
                        onClick={() => onSaveToggle(s.id, 'scheme')}
                        className="action-btn-circle"
                        title="Save for Later"
                      >
                        <Bookmark size={15} fill={isSaved ? 'var(--accent-color)' : 'none'} color={isSaved ? 'var(--accent-color)' : 'currentColor'} />
                      </button>
                    </div>

                    <h3 style={{ fontSize: '18px', fontWeight: '800', margin: '10px 0 6px' }}>{s.name}</h3>
                    <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '15px' }}>{s.description}</p>
                    
                    <div style={{ padding: '10px', backgroundColor: 'var(--background-color)', borderRadius: '8px', marginBottom: '15px', fontSize: '12px' }}>
                      <strong>🎁 Benefits:</strong> {s.benefits}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                    <button className="btn-outline" onClick={() => window.open(s.officialLink, '_blank')} style={{ flex: 1, minHeight: '34px', fontSize: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', borderRadius: '6px' }}>
                      <span>Official Portal</span>
                      <ExternalLink size={12} />
                    </button>
                    <button className="btn-secondary" onClick={() => handleOpenWalkthrough(s)} style={{ flex: 1, minHeight: '34px', fontSize: '11px', borderRadius: '6px' }}>
                      Walkthrough Guide
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VISUAL WALKTHROUGH GUIDE MODAL */}
      {showWalkthrough && selectedScheme && (
        <div className="simulator-overlay">
          <div className="glass-card" style={{ maxWidth: '580px', width: '100%', padding: '28px', maxHeight: '92vh', overflowY: 'auto', position: 'relative' }}>
            
            <button onClick={() => setShowWalkthrough(false)} className="action-btn-circle" style={{ position: 'absolute', top: '15px', right: '15px' }}>
              <X size={20} />
            </button>

            <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '5px' }}>
              🚶 Walkthrough: Applying for {selectedScheme.name}
            </h3>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700', marginBottom: '20px' }}>
              Stepped Application Tutorial Guide
            </p>

            {/* Steps Timeline Horizontal */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px', position: 'relative' }}>
              <div style={{ position: 'absolute', top: '15px', left: '10%', right: '10%', height: '3px', backgroundColor: 'var(--card-border)', zIndex: 1 }}>
                <div style={{ height: '100%', backgroundColor: 'var(--secondary-color)', width: `${((walkthroughStep - 1) / 4) * 100}%`, transition: 'all 0.3s ease' }} />
              </div>

              {selectedScheme.walkthrough.map((stepNode) => {
                const stepNum = stepNode.step;
                const isPassed = walkthroughStep > stepNum;
                const isActive = walkthroughStep === stepNum;
                return (
                  <div key={stepNum} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', zIndex: 2 }}>
                    <div style={{
                      width: '30px',
                      height: '30px',
                      borderRadius: '50%',
                      backgroundColor: isPassed ? 'var(--secondary-color)' : isActive ? 'var(--primary-color)' : 'var(--background-color)',
                      color: isPassed || isActive ? 'white' : 'var(--text-muted)',
                      border: '2px solid ' + (isPassed || isActive ? 'transparent' : 'var(--card-border)'),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: '700',
                      fontSize: '12px'
                    }}>
                      {isPassed ? '✓' : stepNum}
                    </div>
                    <span style={{ fontSize: '9px', fontWeight: '700', marginTop: '6px', color: isActive ? 'var(--primary-color)' : 'var(--text-muted)', textAlign: 'center', maxWidth: '65px' }}>
                      {stepNode.title}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Stepped Display Panels */}
            <div style={{ minHeight: '220px', padding: '20px', backgroundColor: 'var(--background-color)', border: '1px solid var(--card-border)', borderRadius: '12px', marginBottom: '24px' }}>
              
              {/* Step 1: Check Eligibility inputs summary */}
              {walkthroughStep === 1 && (
                <div>
                  <h4 style={{ fontWeight: '800', fontSize: '15px', marginBottom: '10px' }}>
                    d1: Verify Eligibility Requirements
                  </h4>
                  <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '15px' }}>
                    {selectedScheme.eligibilityText}
                  </p>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '12px', backgroundColor: 'white', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--secondary-color)', fontWeight: '700' }}>
                      ✓ Age Check Pass (Age fits target rules)
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--secondary-color)', fontWeight: '700' }}>
                      ✓ Role Verification Match ({profile.persona || 'user'} criteria)
                    </div>
                  </div>

                  <button className="btn-primary" onClick={() => setWalkthroughStep(2)} style={{ width: '100%', marginTop: '24px', borderRadius: '8px' }}>
                    Proceed: Gather Documents
                  </button>
                </div>
              )}

              {/* Step 2: Document checklist checks */}
              {walkthroughStep === 2 && (
                <div>
                  <h4 style={{ fontWeight: '800', fontSize: '15px', marginBottom: '10px' }}>
                    d2: Gather Your Documents
                  </h4>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '15px' }}>
                    Ensure you have digital scans of these certificates ready in your phone. Check them off as you collect:
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {selectedScheme.requiredDocuments.map((doc, idx) => {
                      const isChecked = checkedDocs.includes(doc);
                      return (
                        <div 
                          key={idx} 
                          onClick={() => handleToggleDocCheck(doc)}
                          style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '10px', 
                            padding: '10px 12px', 
                            backgroundColor: 'white', 
                            borderRadius: '8px', 
                            cursor: 'pointer',
                            fontSize: '12px',
                            fontWeight: '600',
                            border: isChecked ? '1px solid var(--secondary-color)' : '1px solid var(--card-border)'
                          }}
                        >
                          {isChecked ? <CheckSquare size={16} color="var(--secondary-color)" /> : <Square size={16} color="var(--text-muted)" />}
                          <span>{doc}</span>
                        </div>
                      );
                    })}
                  </div>

                  <button 
                    className="btn-primary" 
                    onClick={() => setWalkthroughStep(3)} 
                    disabled={checkedDocs.length < selectedScheme.requiredDocuments.length}
                    style={{ width: '100%', marginTop: '24px', borderRadius: '8px', opacity: checkedDocs.length < selectedScheme.requiredDocuments.length ? 0.5 : 1 }}
                  >
                    Proceed: Portal Registration
                  </button>
                </div>
              )}

              {/* Step 3: Registration mockup */}
              {walkthroughStep === 3 && (
                <div style={{ textAlign: 'center' }}>
                  <Landmark size={36} color="var(--primary-color)" style={{ margin: '0 auto 10px' }} />
                  <h4 style={{ fontWeight: '800', fontSize: '15px', marginBottom: '8px' }}>
                    d3: Sign Up on Official Portal
                  </h4>
                  <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px' }}>
                    We direct you to sign up on the portal. An account tracks your verification status.
                  </p>

                  <div className="glass-card" style={{ padding: '15px', backgroundColor: 'white', maxWidth: '340px', margin: '0 auto', textAlign: 'left' }}>
                    <span style={{ fontSize: '10px', color: 'var(--text-muted)', display: 'block' }}>Mock Registration ID</span>
                    <span style={{ fontSize: '18px', fontWeight: '800', color: 'var(--primary-color)', fontFamily: 'monospace' }}>{walkthroughAppId}</span>
                  </div>

                  <button className="btn-primary" onClick={() => setWalkthroughStep(4)} style={{ width: '100%', marginTop: '24px', borderRadius: '8px' }}>
                    Proceed: Mock Submission
                  </button>
                </div>
              )}

              {/* Step 4: Submission screen */}
              {walkthroughStep === 4 && (
                <div style={{ textAlign: 'center', padding: '10px 0' }}>
                  <CheckCircle color="var(--secondary-color)" size={44} style={{ margin: '0 auto 12px' }} />
                  <h4 style={{ fontWeight: '800', fontSize: '16px', marginBottom: '8px' }}>
                    d4: Application Form Submitted
                  </h4>
                  <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px' }}>
                    Your documents have been submitted to local authorities.
                  </p>
                  <button className="btn-primary" onClick={() => setWalkthroughStep(5)} style={{ width: '100%', borderRadius: '8px' }}>
                    Proceed: Track Status
                  </button>
                </div>
              )}

              {/* Step 5: Track Status screen */}
              {walkthroughStep === 5 && (
                <div>
                  <h4 style={{ fontWeight: '800', fontSize: '15px', marginBottom: '15px', textAlign: 'center' }}>
                    d5: Live Status Tracking (Mock)
                  </h4>
                  
                  {/* Status Timeline vertical */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', position: 'relative', paddingLeft: '24px' }}>
                    <div style={{ position: 'absolute', left: '7px', top: '5px', bottom: '5px', width: '2px', backgroundColor: 'var(--secondary-color)' }} />
                    
                    <div style={{ position: 'relative' }}>
                      <div style={{ position: 'absolute', left: '-21px', top: '4px', width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--secondary-color)' }} />
                      <strong style={{ fontSize: '13px', display: 'block', color: 'var(--secondary-color)' }}>Application Received</strong>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>MeeSeva Node accepted submission.</span>
                    </div>

                    <div style={{ relative: 'relative' }}>
                      <div style={{ position: 'absolute', left: '3px', top: '4px', width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--secondary-color)' }} />
                      <strong style={{ fontSize: '13px', display: 'block', color: 'var(--secondary-color)' }}>Officer Verification</strong>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Revenue Officer verified land/income titles.</span>
                    </div>

                    <div style={{ relative: 'relative' }}>
                      <div style={{ position: 'absolute', left: '3px', top: '4px', width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--primary-color)', animation: 'pulse 1s infinite' }} />
                      <strong style={{ fontSize: '13px', display: 'block', color: 'var(--primary-color)' }}>Fund Disbursal</strong>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Installment queued for bank credit.</span>
                    </div>
                  </div>

                  <button className="btn-secondary" onClick={() => setShowWalkthrough(false)} style={{ width: '100%', marginTop: '24px', borderRadius: '8px' }}>
                    Finish Walkthrough
                  </button>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
