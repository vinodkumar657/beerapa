import React, { useState, useEffect } from 'react';
import { 
  Award, Sprout, Users, Shield, HeartPulse, Activity, FileText, Lock, 
  UserCheck, Search, Globe, Sun, Moon, Eye, Settings, User, Sparkles, 
  Smartphone, BookOpen, AlertTriangle, ShieldCheck, ArrowRight, CheckCircle2, 
  ChevronRight, GraduationCap, Briefcase, Bookmark, Grid
} from 'lucide-react';

// Components
import UpiSimulator from './components/UpiSimulator';
import CyberSafetyGame from './components/CyberSafetyGame';
import SurveyModule from './components/SurveyModule';
import AdminAnalytics from './components/AdminAnalytics';
import VoiceCompanion from './components/VoiceCompanion';

// New Advanced Features Components
import ScholarshipEngine from './components/ScholarshipEngine';
import SchemeWizard from './components/SchemeWizard';
import MyOpportunities from './components/MyOpportunities';
import CommunityImpact from './components/CommunityImpact';

// Services
import { scholarshipService } from './services/scholarshipService';
import { schemeService } from './services/schemeService';

// Data
import { learningContent } from './data/learningData';

// Map icon names from static data to Lucide Icons
const IconMap = {
  Award: GraduationCap,
  BookOpen: BookOpen,
  ShieldAlert: AlertTriangle,
  Sprout: Sprout,
  TrendingUp: Activity,
  Shield: Shield,
  FileText: FileText,
  Lock: Lock,
  UserCheck: UserCheck,
  Activity: Activity,
  Users: Users
};

// Custom Animated Counter Hook
const AnimatedCounter = ({ targetValue, duration = 1500, suffix = '' }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      setCount(Math.floor(progress * targetValue));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  }, [targetValue, duration]);

  return <span>{count.toLocaleString()}{suffix}</span>;
};

export default function App() {
  // --- CORE STATE ---
  const [persona, setPersona] = useState(() => localStorage.getItem('empower_persona') || null);
  const [onboardingComplete, setOnboardingComplete] = useState(() => !!localStorage.getItem('empower_persona'));
  const [language, setLanguage] = useState(() => localStorage.getItem('empower_language') || 'en');
  const [theme, setTheme] = useState(() => localStorage.getItem('empower_theme') || 'light');
  const [highContrast, setHighContrast] = useState(() => localStorage.getItem('empower_contrast') === 'true');
  const [textSize, setTextSize] = useState(() => localStorage.getItem('empower_text_size') || 'normal');

  // Navigation tab states: 'dashboard' | 'opportunities' | 'scholarships' | 'schemes'
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showSurvey, setShowSurvey] = useState(false);
  const [showUpiSim, setShowUpiSim] = useState(false);
  const [showSafetyGame, setShowSafetyGame] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);

  // Learning Progress & Achievements
  const [completedItems, setCompletedItems] = useState(() => {
    return JSON.parse(localStorage.getItem('empower_completed') || '[]');
  });
  const [unlockedBadges, setUnlockedBadges] = useState(() => {
    return JSON.parse(localStorage.getItem('empower_badges') || '[]');
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [lastScore, setLastScore] = useState(() => {
    const scoreVal = localStorage.getItem('empower_last_score');
    return scoreVal ? parseInt(scoreVal) : null;
  });

  // --- ADVANCED STATE MODULES ---
  const [userProfile, setUserProfile] = useState(() => {
    const stored = localStorage.getItem('empower_profile');
    if (stored) return JSON.parse(stored);
    
    // Default initial profile
    return {
      fullName: '',
      educationLevel: 'undergraduate',
      course: 'engineering',
      state: 'Andhra Pradesh',
      category: 'OC',
      gender: 'Female',
      income: '300000',
      disability: 'No',
      academicPercentage: '78',
      persona: 'student'
    };
  });

  const [savedScholarships, setSavedScholarships] = useState(() => {
    return JSON.parse(localStorage.getItem('empower_saved_schol') || '[]');
  });
  
  const [savedSchemes, setSavedSchemes] = useState(() => {
    return JSON.parse(localStorage.getItem('empower_saved_schemes') || '[]');
  });

  const [recentlyViewed, setRecentlyViewed] = useState(() => {
    return JSON.parse(localStorage.getItem('empower_recent_view') || '[]');
  });

  // Dynamic Lists for opportunities summaries
  const [allScholarships, setAllScholarships] = useState([]);
  const [allSchemes, setAllSchemes] = useState([]);

  // --- EFFECT: Load Scholarships & Schemes Lists for My Opportunities count ---
  useEffect(() => {
    const loadData = async () => {
      const sch = await scholarshipService.recommendScholarships(userProfile);
      const scm = await schemeService.getSchemesByCategory('All');
      setAllScholarships(sch);
      setAllSchemes(scm);
    };
    if (onboardingComplete) {
      loadData();
    }
  }, [userProfile, onboardingComplete]);

  // --- EFFECT: Sync HTML Theme Classes ---
  useEffect(() => {
    const rootEl = document.documentElement;
    
    if (theme === 'dark') rootEl.classList.add('dark');
    else rootEl.classList.remove('dark');

    if (highContrast) rootEl.classList.add('high-contrast');
    else rootEl.classList.remove('high-contrast');

    if (textSize === 'large') rootEl.style.setProperty('--scale-factor', '1.2');
    else rootEl.style.setProperty('--scale-factor', '1');
  }, [theme, highContrast, textSize]);

  // --- HANDLERS ---
  const handleSelectPersona = (selected) => {
    setPersona(selected);
    setOnboardingComplete(true);
    localStorage.setItem('empower_persona', selected);
    
    // Auto align profile persona
    const updatedProfile = { 
      ...userProfile, 
      persona: selected,
      // Map initial occupations based on persona
      occupation: selected === 'student' ? 'student' 
                : selected === 'farmer' ? 'agriculture' 
                : selected === 'senior' ? 'retired' 
                : 'unemployed'
    };
    setUserProfile(updatedProfile);
    localStorage.setItem('empower_profile', JSON.stringify(updatedProfile));
    
    // Auto add Beginner progress
    updateProgress('beginner');
  };

  const handleProfileUpdate = (newProfile) => {
    const updated = { ...userProfile, ...newProfile };
    setUserProfile(updated);
    localStorage.setItem('empower_profile', JSON.stringify(updated));
  };

  const handleSaveToggle = (itemId, type) => {
    if (type === 'scholarship') {
      const nextSaved = savedScholarships.includes(itemId)
        ? savedScholarships.filter(id => id !== itemId)
        : [...savedScholarships, itemId];
      setSavedScholarships(nextSaved);
      localStorage.setItem('empower_saved_schol', JSON.stringify(nextSaved));
    } else {
      const nextSaved = savedSchemes.includes(itemId)
        ? savedSchemes.filter(id => id !== itemId)
        : [...savedSchemes, itemId];
      setSavedSchemes(nextSaved);
      localStorage.setItem('empower_saved_schemes', JSON.stringify(nextSaved));
    }
  };

  const handleRecordView = (itemId, type) => {
    const viewEntry = { id: itemId, type, timestamp: new Date().toISOString() };
    const filtered = recentlyViewed.filter(v => v.id !== itemId);
    const nextRecent = [viewEntry, ...filtered].slice(0, 5); // limit to last 5
    setRecentlyViewed(nextRecent);
    localStorage.setItem('empower_recent_view', JSON.stringify(nextRecent));
  };

  const handleLanguageToggle = () => {
    const nextLang = language === 'en' ? 'te' : 'en';
    setLanguage(nextLang);
    localStorage.setItem('empower_language', nextLang);
  };

  const handleThemeToggle = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('empower_theme', nextTheme);
  };

  const handleContrastToggle = () => {
    const nextContrast = !highContrast;
    setHighContrast(nextContrast);
    localStorage.setItem('empower_contrast', String(nextContrast));
  };

  const handleTextSizeToggle = () => {
    const nextSize = textSize === 'normal' ? 'large' : 'normal';
    setTextSize(nextSize);
    localStorage.setItem('empower_text_size', nextSize);
  };

  const handleResetUser = () => {
    localStorage.clear();
    setPersona(null);
    setOnboardingComplete(false);
    setCompletedItems([]);
    setUnlockedBadges([]);
    setLastScore(null);
    setSearchQuery('');
    setShowAdmin(false);
    setActiveTab('dashboard');
    setUserProfile({
      fullName: '',
      educationLevel: 'undergraduate',
      course: 'engineering',
      state: 'Andhra Pradesh',
      category: 'OC',
      gender: 'Female',
      income: '300000',
      disability: 'No',
      academicPercentage: '78',
      persona: 'student'
    });
  };

  const updateProgress = (item) => {
    if (!completedItems.includes(item)) {
      const nextCompleted = [...completedItems, item];
      setCompletedItems(nextCompleted);
      localStorage.setItem('empower_completed', JSON.stringify(nextCompleted));
    }
  };

  const handleAwardBadge = (badgeName) => {
    if (!unlockedBadges.includes(badgeName)) {
      const nextBadges = [...unlockedBadges, badgeName];
      setUnlockedBadges(nextBadges);
      localStorage.setItem('empower_badges', JSON.stringify(nextBadges));
    }
  };

  const handleSurveyCompleted = (report) => {
    setLastScore(report.score);
    localStorage.setItem('empower_last_score', String(report.score));
    updateProgress('survey');
    
    // Sync survey profile inputs if available
    const syncProfile = {
      ...userProfile,
      fullName: report.name || userProfile.fullName,
      persona: report.persona || userProfile.persona
    };
    setUserProfile(syncProfile);
    localStorage.setItem('empower_profile', JSON.stringify(syncProfile));

    if (report.score >= 50) {
      handleAwardBadge('Scholarship Navigator');
    }
  };

  // --- DYNAMIC CALCULATIONS ---
  const getJourneyStatus = () => {
    const hasSurvey = completedItems.includes('survey');
    const hasUpi = completedItems.includes('upi_demo');
    const hasSafety = completedItems.includes('safety_quiz');
    
    if (hasSurvey && hasUpi && hasSafety && lastScore >= 50) {
      return { step: 3, label: 'Digital Citizen', labelTe: 'డిజిటల్ సిటిజెన్ (పౌరుడు)' };
    }
    if (hasUpi && hasSafety) {
      return { step: 2, label: 'Digital User', labelTe: 'డిజిటల్ యూజర్ (వినియోగదారు)' };
    }
    if (hasSurvey || hasUpi || hasSafety) {
      return { step: 1, label: 'Digital Learner', labelTe: 'డిజిటల్ లెర్నర్ (విద్యార్థి)' };
    }
    return { step: 0, label: 'Digital Beginner', labelTe: 'డిజిటల్ బిగినర్ (ప్రారంభకుడు)' };
  };

  const currentJourney = getJourneyStatus();

  const handleLearnCardAction = (item) => {
    if (item.id === 'cyber_safety_edu' || item.id === 'digital_safety_w') {
      setShowSafetyGame(true);
    } else if (item.id === 'digilocker_srv') {
      handleAwardBadge('DigiLocker Expert');
      updateProgress('digilocker_view');
      window.open(item.linkUrl, '_blank');
    } else {
      updateProgress(item.id);
      window.open(item.linkUrl, '_blank');
    }
  };

  const displayedCards = (() => {
    const list = learningContent[persona] || [];
    if (!searchQuery.trim()) return list;

    return list.filter(item => 
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.titleTe.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.descriptionTe.toLowerCase().includes(searchQuery.toLowerCase())
    );
  })();

  const handleNavigateTab = (tab) => {
    if (tab === 'survey') {
      setShowSurvey(true);
    } else if (tab === 'upi') {
      setShowUpiSim(true);
    } else if (tab === 'safety') {
      setShowSafetyGame(true);
    } else if (tab === 'admin') {
      setShowAdmin(true);
    } else if (tab === 'close') {
      setShowSurvey(false);
      setShowUpiSim(false);
      setShowSafetyGame(false);
      setShowAdmin(false);
    } else {
      setShowSurvey(false);
      setShowUpiSim(false);
      setShowSafetyGame(false);
      setShowAdmin(false);
      setActiveTab(tab);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* ONBOARDING FLOW */}
      {!onboardingComplete ? (
        <div className="onboarding-screen">
          <div className="glass-card onboarding-card">
            <h1 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '8px', color: 'var(--primary-color)' }}>
              Welcome to Digital Empowerment
            </h1>
            <p style={{ fontSize: '16px', color: 'var(--text-muted)', marginBottom: '30px' }}>
              From Digital Beginner to Digital Citizen • డిజిటల్ సాధికారత వేదిక
            </p>

            <h2 style={{ fontSize: '22px', fontWeight: '700', marginBottom: '10px' }}>
              Who are you? / మీరు ఎవరు?
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Select your persona to personalize your dashboard details.
            </p>

            <div className="persona-grid">
              <button className="persona-button" onClick={() => handleSelectPersona('student')}>
                <span className="persona-emoji">🎓</span>
                <span className="persona-title">Student</span>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>విద్యార్థి</span>
              </button>
              <button className="persona-button" onClick={() => handleSelectPersona('farmer')}>
                <span className="persona-emoji">🌾</span>
                <span className="persona-title">Farmer</span>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>రైతు</span>
              </button>
              <button className="persona-button" onClick={() => handleSelectPersona('woman')}>
                <span className="persona-emoji">👩</span>
                <span className="persona-title">Woman</span>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>మహిళ</span>
              </button>
              <button className="persona-button" onClick={() => handleSelectPersona('senior')}>
                <span className="persona-emoji">👴</span>
                <span className="persona-title">Senior Citizen</span>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>పెద్ద వయస్సు వారు</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* MAIN APPLICATION VIEW */
        <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
          
          {/* HEADER SECTION */}
          <header className="main-header" style={{ borderBottom: '2px solid var(--card-border)' }}>
            <div className="container header-flex" style={{ paddingBottom: '10px' }}>
              <div className="logo-section" onClick={() => { setShowAdmin(false); setActiveTab('dashboard'); }} style={{ cursor: 'pointer' }}>
                <div className="logo-icon">DE</div>
                <div>
                  <h1 className="logo-text" style={{ fontSize: '18px', margin: 0 }}>
                    {language === 'en' ? 'Empower India' : 'సాధికార భారత్'}
                  </h1>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase' }}>
                    {language === 'en' ? 'Digital Empowerment Ecosystem' : 'డిజిటల్ విద్యా వేదిక'}
                  </span>
                </div>
              </div>

              <div className="header-actions">
                {/* Language Switch */}
                <button 
                  className="action-btn-circle" 
                  onClick={handleLanguageToggle}
                  title="Translate to Telugu / English"
                  style={{ width: 'auto', padding: '0 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '700', gap: '4px' }}
                >
                  <Globe size={16} />
                  <span>{language === 'en' ? 'తెలుగు' : 'English'}</span>
                </button>

                {/* High Contrast */}
                <button 
                  className="action-btn-circle" 
                  onClick={handleContrastToggle}
                  title={highContrast ? 'Normal Contrast' : 'High Contrast (Senior Citizens)'}
                  style={{ fontSize: '11px', fontWeight: '700', width: 'auto', padding: '0 8px', borderRadius: '20px' }}
                >
                  👁️ {highContrast ? 'Normal' : 'Contrast'}
                </button>

                {/* Text Scale */}
                <button 
                  className="action-btn-circle" 
                  onClick={handleTextSizeToggle}
                  title={textSize === 'large' ? 'Normal Text' : 'Large Text (Senior Citizens)'}
                  style={{ fontWeight: '800' }}
                >
                  {textSize === 'large' ? 'A' : 'A+'}
                </button>

                {/* Dark Mode */}
                <button className="action-btn-circle" onClick={handleThemeToggle} title="Toggle Dark/Light Mode">
                  {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
                </button>

                {/* Admin Access */}
                <button 
                  className="btn-accent" 
                  onClick={() => setShowAdmin(!showAdmin)}
                  style={{ minHeight: '38px', minWidth: 'auto', borderRadius: '8px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  {showAdmin 
                    ? (language === 'en' ? 'User Panel' : 'వినియోగదారు పేజీ')
                    : (language === 'en' ? 'Admin Panel' : 'అడ్మిన్ పేజీ')}
                </button>

                {/* Reset Profile */}
                <button 
                  className="action-btn-circle" 
                  onClick={handleResetUser}
                  title={language === 'en' ? 'Change Profile Category' : 'ప్రొఫైల్ మార్చుకోండి'}
                  style={{ color: '#EF4444' }}
                >
                  ⚙️
                </button>
              </div>
            </div>

            {/* NAV TABS NAVIGATION BAR (Buddy4Study style product structure) */}
            {!showAdmin && (
              <div style={{ backgroundColor: 'var(--card-bg)', borderTop: '1px solid var(--card-border)' }}>
                <div className="container" style={{ display: 'flex', gap: '20px', overflowX: 'auto', whiteSpace: 'nowrap', padding: '10px 0' }}>
                  <button 
                    onClick={() => setActiveTab('dashboard')}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      padding: '8px 16px',
                      fontSize: '13px',
                      fontWeight: '700',
                      color: activeTab === 'dashboard' ? 'var(--primary-color)' : 'var(--text-muted)',
                      borderBottom: activeTab === 'dashboard' ? '3px solid var(--primary-color)' : '3px solid transparent',
                      cursor: 'pointer'
                    }}
                  >
                    🏠 {language === 'en' ? 'Home Dashboard' : 'ప్రధాన డ్యాష్‌బోర్డ్'}
                  </button>

                  <button 
                    onClick={() => setActiveTab('opportunities')}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      padding: '8px 16px',
                      fontSize: '13px',
                      fontWeight: '700',
                      color: activeTab === 'opportunities' ? 'var(--primary-color)' : 'var(--text-muted)',
                      borderBottom: activeTab === 'opportunities' ? '3px solid var(--primary-color)' : '3px solid transparent',
                      cursor: 'pointer'
                    }}
                  >
                    🎯 {language === 'en' ? 'My Opportunities' : 'నాకు సరిపోయే పథకాలు'}
                  </button>

                  <button 
                    onClick={() => setActiveTab('scholarships')}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      padding: '8px 16px',
                      fontSize: '13px',
                      fontWeight: '700',
                      color: activeTab === 'scholarships' ? 'var(--primary-color)' : 'var(--text-muted)',
                      borderBottom: activeTab === 'scholarships' ? '3px solid var(--primary-color)' : '3px solid transparent',
                      cursor: 'pointer'
                    }}
                  >
                    🎓 {language === 'en' ? 'Scholarship Engine' : 'స్కాలర్‌షిప్ కేంద్రం'}
                  </button>

                  <button 
                    onClick={() => setActiveTab('schemes')}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      padding: '8px 16px',
                      fontSize: '13px',
                      fontWeight: '700',
                      color: activeTab === 'schemes' ? 'var(--primary-color)' : 'var(--text-muted)',
                      borderBottom: activeTab === 'schemes' ? '3px solid var(--primary-color)' : '3px solid transparent',
                      cursor: 'pointer'
                    }}
                  >
                    🏛️ {language === 'en' ? 'Scheme Wizard' : 'పథకాల విశ్లేషణ'}
                  </button>

                  <button 
                    onClick={() => setActiveTab('impact')}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      padding: '8px 16px',
                      fontSize: '13px',
                      fontWeight: '700',
                      color: activeTab === 'impact' ? 'var(--primary-color)' : 'var(--text-muted)',
                      borderBottom: activeTab === 'impact' ? '3px solid var(--primary-color)' : '3px solid transparent',
                      cursor: 'pointer'
                    }}
                  >
                    🎉 {language === 'en' ? 'Success Stories' : 'విజయ గాథలు'}
                  </button>
                </div>
              </div>
            )}
          </header>

          {/* MAIN WORKSPACE ROUTING */}
          {showAdmin ? (
            <AdminAnalytics onClose={() => setShowAdmin(false)} language={language} />
          ) : (
            <main style={{ flexGrow: 1, padding: '30px 0' }}>
              
              {activeTab === 'dashboard' && (
                /* 1. ORIGINAL PERSONA DASHBOARD */
                <div className="container">
                  {/* Persona Alert Header */}
                  <div className="glass-card" style={{ marginBottom: '30px', background: 'linear-gradient(135deg, rgba(30, 58, 138, 0.03) 0%, rgba(16, 185, 129, 0.03) 100%)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                      <span style={{ fontSize: '40px' }}>
                        {persona === 'student' ? '🎓' : persona === 'farmer' ? '🌾' : persona === 'woman' ? '👩' : '👴'}
                      </span>
                      <div>
                        <h2 style={{ fontSize: '20px', fontWeight: '800' }}>
                          {language === 'en' 
                            ? `Hello, Welcome to your ${persona.charAt(0).toUpperCase() + persona.slice(1)} Dashboard!` 
                            : `నమస్కారం, మీ ${persona === 'student' ? 'విద్యార్థి' : persona === 'farmer' ? 'రైతు' : persona === 'woman' ? 'మహిళ' : 'సీనియర్ సిటిజెన్'} డ్యాష్‌బోర్డ్‌కి స్వాగతం!`}
                        </h2>
                        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                          {language === 'en' 
                            ? 'This digital space is customized with schemes and skills just for you.' 
                            : 'మీకు అవసరమైన పథకాలు మరియు నైపుణ్యాలు ఇక్కడ పొందుపరచబడ్డాయి.'}
                        </p>
                      </div>
                    </div>
                    <button className="btn-secondary" onClick={() => setShowSurvey(true)} style={{ borderRadius: '8px' }}>
                      📝 {language === 'en' ? 'Take Digital Literacy Survey' : 'డిజిటల్ సర్వే చేయండి'}
                    </button>
                  </div>

                  {/* Dashboard Content Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '30px' }}>
                    {/* Content Column */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                      
                      {/* Guided Learning Journey timeline */}
                      <section className="glass-card journey-container">
                        <h3 style={{ fontSize: '18px', fontWeight: '800', borderBottom: '1px solid var(--card-border)', paddingBottom: '10px' }}>
                          🛣️ {language === 'en' ? 'Your Guided Learning Journey' : 'మీ సాధికారత ప్రయాణ మార్గం'}
                        </h3>
                        
                        <div className="journey-bar-wrapper">
                          <div className="journey-progress-line">
                            <div 
                              className="journey-progress-fill" 
                              style={{ width: `${(currentJourney.step / 3) * 100}%` }}
                            />
                          </div>

                          {['Beginner', 'Learner', 'User', 'Citizen'].map((stepName, index) => {
                            const isCompleted = currentJourney.step > index;
                            const isActive = currentJourney.step === index;
                            return (
                              <div 
                                key={stepName}
                                className={`journey-step ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}
                              >
                                <div className="journey-dot">
                                  {isCompleted ? '✓' : index + 1}
                                </div>
                                <span className="journey-step-label">
                                  {language === 'en' 
                                    ? stepName 
                                    : index === 0 ? 'ప్రారంభం' : index === 1 ? 'శిక్షణ' : index === 2 ? 'వాడుకరి' : 'పౌరుడు'}
                                </span>
                              </div>
                            );
                          })}
                        </div>

                        <div style={{ textAlign: 'center', fontSize: '14px', fontWeight: '700', color: 'var(--primary-color)', marginTop: '20px' }}>
                          {language === 'en' ? 'Current Level: ' : 'ప్రస్తుత స్థాయి: '} 
                          <span style={{ textDecoration: 'underline' }}>{language === 'en' ? currentJourney.label : currentJourney.labelTe}</span>
                        </div>
                      </section>

                      {/* Quick Actions Panel */}
                      <section className="glass-card" style={{ padding: '24px' }}>
                        <h3 className="section-title" style={{ fontSize: '18px', fontWeight: '800' }}>
                          ⚡ {language === 'en' ? 'Quick Actions Panel' : 'త్వరిత సేవలు'}
                        </h3>
                        <div className="quick-actions-grid">
                          <button className="quick-action-btn" onClick={() => setShowUpiSim(true)}>
                            <span style={{ fontSize: '24px' }}>📱</span>
                            <span style={{ fontSize: '13px', fontWeight: '700' }}>
                              {language === 'en' ? 'Learn UPI Pay' : 'UPI చెల్లింపులు'}
                            </span>
                          </button>
                          
                          <button className="quick-action-btn" onClick={() => {
                            handleAwardBadge('DigiLocker Expert');
                            updateProgress('digilocker_view');
                            window.open('https://www.digilocker.gov.in/', '_blank');
                          }}>
                            <span style={{ fontSize: '24px' }}>🆔</span>
                            <span style={{ fontSize: '13px', fontWeight: '700' }}>
                              {language === 'en' ? 'DigiLocker Portal' : 'డిజిలాకర్ సేవలు'}
                            </span>
                          </button>
                          
                          <button className="quick-action-btn" onClick={() => { setActiveTab('scholarships'); setSearchQuery('scholarship'); }}>
                            <span style={{ fontSize: '24px' }}>🎓</span>
                            <span style={{ fontSize: '13px', fontWeight: '700' }}>
                              {language === 'en' ? 'Scholarships' : 'స్కాలర్‌షిప్పులు'}
                            </span>
                          </button>

                          <button className="quick-action-btn" onClick={() => { setActiveTab('schemes'); setSearchQuery('scheme'); }}>
                            <span style={{ fontSize: '24px' }}>🏛️</span>
                            <span style={{ fontSize: '13px', fontWeight: '700' }}>
                              {language === 'en' ? 'Govt Schemes' : 'ప్రభుత్వ పథకాలు'}
                            </span>
                          </button>

                          <button className="quick-action-btn" onClick={() => setShowSafetyGame(true)}>
                            <span style={{ fontSize: '24px' }}>🛡️</span>
                            <span style={{ fontSize: '13px', fontWeight: '700' }}>
                              {language === 'en' ? 'Cyber Safety' : 'సైబర్ భద్రత'}
                            </span>
                          </button>

                          <button className="quick-action-btn" onClick={() => {
                            handleThemeToggle();
                          }}>
                            <span style={{ fontSize: '24px' }}>🌓</span>
                            <span style={{ fontSize: '13px', fontWeight: '700' }}>
                              {language === 'en' ? 'Toggle Theme' : 'రంగులు మార్చు'}
                            </span>
                          </button>
                        </div>
                      </section>

                      {/* Smart Search Bar */}
                      <div style={{ position: 'relative', width: '100%' }}>
                        <Search style={{ position: 'absolute', left: '16px', top: '15px', color: 'var(--text-muted)' }} />
                        <input 
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder={language === 'en' ? 'Search learning cards (e.g. UPI safety, create DigiLocker)...' : 'ఇక్కడ సెర్చ్ చేయండి (ఉదా. UPI సెక్యూరిటీ, డిజిలాకర్)...'}
                          style={{
                            width: '100%',
                            paddingLeft: '45px',
                            borderRadius: '12px',
                            border: '2px solid var(--card-border)',
                            fontSize: '15px',
                            minHeight: '48px',
                            backgroundColor: 'var(--card-bg)',
                            color: 'var(--text-color)'
                          }}
                        />
                      </div>

                      {/* Learning Cards Grid */}
                      <section>
                        <h2 className="section-title">
                          📚 {language === 'en' ? 'Personalized Learning Modules' : 'వ్యక్తిగతీకరించిన శిక్షణా పత్రాలు'}
                        </h2>
                        
                        {displayedCards.length > 0 ? (
                          <div className="grid-cols-2">
                            {displayedCards.map((item) => {
                              const CardIcon = IconMap[item.icon] || BookOpen;
                              const isCompleted = completedItems.includes(item.id);
                              return (
                                <div key={item.id} className="glass-card learning-card interactive">
                                  <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                      <div className="learning-card-icon">
                                        <CardIcon size={24} />
                                      </div>
                                      {isCompleted && (
                                        <span style={{ fontSize: '11px', fontWeight: '700', padding: '3px 8px', borderRadius: '12px', backgroundColor: 'rgba(16,185,129,0.1)', color: 'var(--secondary-color)' }}>
                                          ✓ Completed
                                        </span>
                                      )}
                                    </div>
                                    
                                    <h3 className="learning-card-title">
                                      {language === 'en' ? item.title : item.titleTe}
                                    </h3>
                                    
                                    <p className="learning-card-desc">
                                      {language === 'en' ? item.description : item.descriptionTe}
                                    </p>
                                  </div>

                                  <button 
                                    className="btn-outline" 
                                    onClick={() => handleLearnCardAction(item)}
                                    style={{ width: '100%', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                                  >
                                    <span>{language === 'en' ? 'Start Learning' : 'నేర్చుకోవడం ప్రారంభించు'}</span>
                                    <ChevronRight size={14} />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="glass-card" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                            {language === 'en' ? 'No cards matches search keyword.' : 'సెర్చ్ కు తగిన వివరాలు లభించలేదు.'}
                          </div>
                        )}
                      </section>
                    </div>

                    {/* Sidebar Column */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                      {/* Achievements */}
                      <section className="glass-card">
                        <h3 style={{ fontSize: '16px', fontWeight: '800', borderBottom: '1px solid var(--card-border)', paddingBottom: '10px', marginBottom: '15px' }}>
                          🏆 {language === 'en' ? 'Achievements & Badges' : 'గౌరవ బ్యాడ్జ్‌లు'}
                        </h3>
                        
                        <div className="badge-grid">
                          {[
                            { name: 'UPI Learner', icon: '📱', color: 'var(--primary-color)' },
                            { name: 'Cyber Safety Champion', icon: '🛡️', color: 'var(--secondary-color)' },
                            { name: 'DigiLocker Expert', icon: '🆔', color: 'var(--accent-color)' },
                            { name: 'Scholarship Navigator', icon: '🎓', color: '#8B5CF6' }
                          ].map((badge) => {
                            const isUnlocked = unlockedBadges.includes(badge.name);
                            return (
                              <div 
                                key={badge.name} 
                                className={`badge-card ${isUnlocked ? 'unlocked' : ''}`}
                                title={isUnlocked ? 'Unlocked!' : 'Locked. Complete exercises to earn.'}
                              >
                                <div className="badge-icon-wrap" style={{ backgroundColor: isUnlocked ? badge.color : '#E2E8F0' }}>
                                  <span style={{ fontSize: '24px' }}>{badge.icon}</span>
                                </div>
                                <span className="badge-name">{badge.name}</span>
                              </div>
                            );
                          })}
                        </div>
                      </section>

                      {/* Readiness Scorecard */}
                      <section className="glass-card">
                        <h3 style={{ fontSize: '16px', fontWeight: '800', borderBottom: '1px solid var(--card-border)', paddingBottom: '10px', marginBottom: '15px' }}>
                          📈 {language === 'en' ? 'Readiness Scorecard' : 'డిజిటల్ సిద్ధత రిపోర్ట్'}
                        </h3>
                        {lastScore !== null ? (
                          <div style={{ textAlign: 'center' }}>
                            <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-light) 100%)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: '800', margin: '0 auto 10px' }}>
                              {lastScore}%
                            </div>
                            <h4 style={{ fontWeight: '700', fontSize: '14px' }}>
                              {language === 'en' ? 'Digital Readiness Level' : 'డిజిటల్ అక్షరాస్యత స్థాయి'}
                            </h4>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700' }}>
                              {language === 'en' ? currentJourney.label : currentJourney.labelTe}
                            </span>
                            
                            <button 
                              className="btn-outline" 
                              onClick={() => setShowSurvey(true)}
                              style={{ width: '100%', borderRadius: '8px', fontSize: '11px', minHeight: '32px', marginTop: '15px' }}
                            >
                              {language === 'en' ? 'View/Update Survey' : 'సర్వే వివరాలు చూడు'}
                            </button>
                          </div>
                        ) : (
                          <div style={{ textAlign: 'center', padding: '10px 0' }}>
                            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '15px' }}>
                              {language === 'en' 
                                ? 'Take the digital literacy survey to calculate your score.' 
                                : 'మీ డిజిటల్ స్కోరును లెక్కించడానికి సర్వే తీసుకోండి.'}
                            </p>
                            <button className="btn-primary" onClick={() => setShowSurvey(true)} style={{ width: '100%', borderRadius: '8px', fontSize: '12px' }}>
                              {language === 'en' ? 'Start Survey' : 'సర్వే ప్రారంభించు'}
                            </button>
                          </div>
                        )}
                      </section>

                      {/* Community Impact */}
                      <section className="glass-card">
                        <h3 style={{ fontSize: '16px', fontWeight: '800', borderBottom: '1px solid var(--card-border)', paddingBottom: '10px', marginBottom: '15px' }}>
                          🤝 {language === 'en' ? 'Community Impact' : 'సామాజిక ప్రభావం'}
                        </h3>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                          <div className="counter-box">
                            <div className="counter-number">
                              <AnimatedCounter targetValue={1452} />
                            </div>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase' }}>
                              {language === 'en' ? 'Villagers Surveyed' : 'సర్వే చేసిన గ్రామస్థులు'}
                            </span>
                          </div>

                          <div className="counter-box">
                            <div className="counter-number" style={{ color: 'var(--secondary-color)' }}>
                              <AnimatedCounter targetValue={84} />
                            </div>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase' }}>
                              {language === 'en' ? 'Awareness Sessions' : 'నిర్వహించిన శిక్షణా తరగతులు'}
                            </span>
                          </div>

                          <div className="counter-box">
                            <div className="counter-number" style={{ color: 'var(--accent-color)' }}>
                              <AnimatedCounter targetValue={5290} />
                            </div>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase' }}>
                              {language === 'en' ? 'Active Platform Users' : 'యాక్టివ్ యూజర్లు'}
                            </span>
                          </div>
                        </div>
                      </section>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'opportunities' && (
                /* 2. MY OPPORTUNITIES CONSOLIDATED DASHBOARD */
                <div className="container">
                  <MyOpportunities 
                    profile={userProfile}
                    completedItems={completedItems}
                    savedScholarships={savedScholarships}
                    savedSchemes={savedSchemes}
                    allScholarships={allScholarships}
                    allSchemes={allSchemes}
                    onNavigateTab={handleNavigateTab}
                    language={language}
                  />
                </div>
              )}

              {activeTab === 'scholarships' && (
                /* 3. SMART SCHOLARSHIP RECOMMENDATION ENGINE */
                <div className="container">
                  <ScholarshipEngine 
                    profile={userProfile}
                    onProfileUpdate={handleProfileUpdate}
                    savedList={savedScholarships}
                    onSaveToggle={handleSaveToggle}
                    recentlyViewed={recentlyViewed}
                    onRecordView={handleRecordView}
                    language={language}
                  />
                </div>
              )}

              {activeTab === 'schemes' && (
                /* 4. SCHEME RECOMMENDATION WIZARD & WALKTHROUGHS */
                <div className="container">
                  <SchemeWizard 
                    profile={userProfile}
                    savedList={savedSchemes}
                    onSaveToggle={handleSaveToggle}
                    recentlyViewed={recentlyViewed}
                    onRecordView={handleRecordView}
                    language={language}
                  />
                </div>
              )}

              {activeTab === 'impact' && (
                /* 5. COMMUNITY IMPACT & SUCCESS STORIES PORTAL */
                <div className="container">
                  <CommunityImpact language={language} />
                </div>
              )}

            </main>
          )}

          {/* FOOTER */}
          <footer style={{ marginTop: 'auto', borderTop: '1px solid var(--card-border)', padding: '20px 0', backgroundColor: 'var(--card-bg)' }}>
            <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px', fontSize: '12px', color: 'var(--text-muted)' }}>
              <span>
                © 2026 {language === 'en' ? 'Government Digital Empowerment Mission' : 'ప్రభుత్వ డిజిటల్ సాధికారత సమితి'}
              </span>
              <span>
                {language === 'en' ? 'Designed for Rural Citizens' : 'గ్రామీణ పౌరుల సేవల కోసం నిరంతరం శ్రమిస్తూ...'}
              </span>
            </div>
          </footer>

          {/* CHATBOT ASSISTANT MENTOR (Always present) */}
          <VoiceCompanion 
            activeTab={activeTab}
            showSurvey={showSurvey}
            showUpiSim={showUpiSim}
            showSafetyGame={showSafetyGame}
            showAdmin={showAdmin}
            onNavigateTab={handleNavigateTab}
            language={language}
          />

          {/* MODALS */}
          {showSurvey && (
            <SurveyModule 
              language={language}
              onClose={() => setShowSurvey(false)} 
              onSurveySubmitted={handleSurveyCompleted}
            />
          )}

          {showUpiSim && (
            <UpiSimulator 
              language={language}
              onClose={() => setShowUpiSim(false)} 
              onComplete={() => {
                updateProgress('upi_demo');
                handleAwardBadge('UPI Learner');
              }}
            />
          )}

          {showSafetyGame && (
            <CyberSafetyGame 
              language={language}
              onClose={() => setShowSafetyGame(false)} 
              onAwardBadge={(badge) => {
                updateProgress('safety_quiz');
                handleAwardBadge(badge);
              }}
            />
          )}

        </div>
      )}
    </div>
  );
}
