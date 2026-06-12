import React, { useState, useEffect, useRef } from 'react';
import { successStories, impactMetrics } from '../data/successStoriesData';
import { DonutChart, LineChart } from './SvgCharts';
import { 
  Play, Pause, Volume2, Maximize, Search, Filter, 
  Sparkles, ArrowRight, CheckCircle2, ChevronRight, 
  Video, Calendar, MapPin, BadgeCheck, Settings2, Info
} from 'lucide-react';

export default function CommunityImpact({ language = 'en' }) {
  const [stories, setStories] = useState(successStories);
  const [selectedStory, setSelectedStory] = useState(successStories[0]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Custom Simulated Video Player State
  const [isPlaying, setIsPlaying] = useState(false);
  const [playerLang, setPlayerLang] = useState(() => language === 'te' ? 'te' : 'en'); // default matches global language
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showAiConfig, setShowAiConfig] = useState(false);

  const playerTimerRef = useRef(null);
  const totalDuration = 60; // normalized simulated duration in seconds

  // Handle global language sync
  useEffect(() => {
    setPlayerLang(language === 'te' ? 'te' : 'en');
  }, [language]);

  // Sync Search & Filter
  useEffect(() => {
    let filtered = successStories;
    if (activeFilter !== 'all') {
      filtered = filtered.filter(s => s.persona === activeFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(s => 
        s.name.toLowerCase().includes(q) ||
        s.village.toLowerCase().includes(q) ||
        (s.problem.en && s.problem.en.toLowerCase().includes(q)) ||
        (s.problem.te && s.problem.te.toLowerCase().includes(q)) ||
        (s.outcome.en && s.outcome.en.toLowerCase().includes(q)) ||
        (s.outcome.te && s.outcome.te.toLowerCase().includes(q))
      );
    }
    setStories(filtered);
    // If current selected story is filtered out, select the first available
    if (filtered.length > 0 && !filtered.find(f => f.id === selectedStory.id)) {
      setSelectedStory(filtered[0]);
      setIsPlaying(false);
      setCurrentTime(0);
    }
  }, [activeFilter, searchQuery]);

  // Simulated Video Timer Loop
  useEffect(() => {
    if (isPlaying) {
      playerTimerRef.current = setInterval(() => {
        setCurrentTime(prev => {
          if (prev >= totalDuration) {
            setIsPlaying(false);
            return 0;
          }
          return prev + (0.1 * playbackSpeed);
        });
      }, 100);
    } else {
      if (playerTimerRef.current) clearInterval(playerTimerRef.current);
    }

    return () => {
      if (playerTimerRef.current) clearInterval(playerTimerRef.current);
    };
  }, [isPlaying, playbackSpeed]);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleScrubChange = (e) => {
    setCurrentTime(parseFloat(e.target.value));
  };

  const handleSelectStory = (story) => {
    setSelectedStory(story);
    setIsPlaying(false);
    setCurrentTime(0);
  };

  // Find active subtitle line based on currentTime
  const getActiveSubtitle = () => {
    const subtitleList = selectedStory.videoConfig.subtitles;
    const activeLine = subtitleList.find(sub => currentTime >= sub.start && currentTime <= sub.end);
    
    // Fallback if no translation mapping exists
    const textLang = playerLang === 'te' ? 'te' : playerLang === 'hi' ? 'hi' : 'en';
    return activeLine ? activeLine.text[textLang] : '';
  };

  // Simple animated counters
  const [counters, setCounters] = useState({
    people: 0,
    scholarships: 0,
    schemes: 0,
    literacy: 0,
    sessions: 0
  });

  useEffect(() => {
    const duration = 2000;
    const steps = 50;
    const intervalTime = duration / steps;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      setCounters({
        people: Math.min(Math.round((impactMetrics.peopleHelped / steps) * step), impactMetrics.peopleHelped),
        scholarships: Math.min(Math.round((impactMetrics.scholarshipsFound / steps) * step), impactMetrics.scholarshipsFound),
        schemes: Math.min(Math.round((impactMetrics.schemesRecommended / steps) * step), impactMetrics.schemesRecommended),
        literacy: Math.min(Math.round((impactMetrics.literacyImprovement / steps) * step), impactMetrics.literacyImprovement),
        sessions: Math.min(Math.round((impactMetrics.voiceSessions / steps) * step), impactMetrics.voiceSessions)
      });

      if (step >= steps) clearInterval(timer);
    }, intervalTime);

    return () => clearInterval(timer);
  }, []);

  return (
    <div style={{ padding: '24px 0', minHeight: '85vh', backgroundColor: 'var(--background-color)' }}>
      
      {/* 1. PORTAL HERO HEADER */}
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <span style={{ 
          backgroundColor: 'rgba(16, 185, 129, 0.1)', 
          color: 'var(--secondary-color)', 
          padding: '6px 16px', 
          borderRadius: '20px', 
          fontSize: '13px', 
          fontWeight: '800',
          textTransform: 'uppercase',
          letterSpacing: '1px'
        }}>
          🇮🇳 {language === 'en' ? 'Digital India Rural Transformation' : 'డిజిటల్ ఇండియా గ్రామీణ పరివర్తన'}
        </span>
        <h1 style={{ fontSize: '36px', fontWeight: '800', marginTop: '12px', color: 'var(--text-color)' }}>
          {language === 'en' ? 'Community Impact & Success Stories' : 'గ్రామీణ విజయ గాథలు & సామాజిక ప్రభావం'}
        </h1>
        <p style={{ fontSize: '15px', color: 'var(--text-muted)', maxWidth: '700px', margin: '8px auto 0', lineHeight: '1.6' }}>
          {language === 'en' 
            ? 'Real stories of villagers utilizing our smart recommendation engines and voice companions to secure government benefits and escape cyber financial scams.' 
            : 'స్మార్ట్ స్కాలర్‌షిప్ ఇంజన్, ప్రభుత్వ పథకాల విజార్డ్ మరియు వాయిస్ అసిస్టెంట్‌ని ఉపయోగించి ఆర్థిక భద్రత పొందిన నిజమైన గ్రామస్థుల అనుభవాలు.'}
        </p>
      </div>

      {/* 2. DYNAMIC IMPACT COUNTERS */}
      <div className="grid-cols-5" style={{ gap: '20px', marginBottom: '40px' }}>
        
        <div className="glass-card" style={{ textAlign: 'center', padding: '24px 15px', borderBottom: '4px solid var(--primary-color)' }}>
          <span style={{ fontSize: '32px', fontWeight: '800', color: 'var(--primary-color)', display: 'block' }}>
            {counters.people.toLocaleString()}+
          </span>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', marginTop: '6px', display: 'block' }}>
            {language === 'en' ? 'People Empowered' : 'లబ్ధి పొందిన ప్రజలు'}
          </span>
        </div>

        <div className="glass-card" style={{ textAlign: 'center', padding: '24px 15px', borderBottom: '4px solid var(--secondary-color)' }}>
          <span style={{ fontSize: '32px', fontWeight: '800', color: 'var(--secondary-color)', display: 'block' }}>
            {counters.scholarships.toLocaleString()}+
          </span>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', marginTop: '6px', display: 'block' }}>
            {language === 'en' ? 'Scholarships Matched' : 'స్కాలర్‌షిప్స్ పొందినవారు'}
          </span>
        </div>

        <div className="glass-card" style={{ textAlign: 'center', padding: '24px 15px', borderBottom: '4px solid var(--accent-color)' }}>
          <span style={{ fontSize: '32px', fontWeight: '800', color: 'var(--accent-color)', display: 'block' }}>
            {counters.schemes.toLocaleString()}+
          </span>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', marginTop: '6px', display: 'block' }}>
            {language === 'en' ? 'Schemes Discovered' : 'పథకాల సిఫార్సులు'}
          </span>
        </div>

        <div className="glass-card" style={{ textAlign: 'center', padding: '24px 15px', borderBottom: '4px solid #8B5CF6' }}>
          <span style={{ fontSize: '32px', fontWeight: '800', color: '#8B5CF6', display: 'block' }}>
            {counters.literacy}%
          </span>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', marginTop: '6px', display: 'block' }}>
            {language === 'en' ? 'Literacy Improvement' : 'డిజిటల్ అక్షరాస్యత పెంపు'}
          </span>
        </div>

        <div className="glass-card" style={{ textAlign: 'center', padding: '24px 15px', borderBottom: '4px solid #EF4444' }}>
          <span style={{ fontSize: '32px', fontWeight: '800', color: '#EF4444', display: 'block' }}>
            {counters.sessions.toLocaleString()}+
          </span>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', marginTop: '6px', display: 'block' }}>
            {language === 'en' ? 'Voice Queries Handled' : 'వాయిస్ సహాయక వినియోగం'}
          </span>
        </div>

      </div>

      {/* 3. INTERACTIVE SVG CHARTS */}
      <div className="grid-cols-3" style={{ gap: '25px', marginBottom: '50px' }}>
        
        {/* Growth Trend */}
        <div className="glass-card" style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '20px', borderBottom: '1px solid var(--card-border)', paddingBottom: '10px' }}>
            📈 {language === 'en' ? 'Monthly Villagers Helped Progression (Cumulative)' : 'నెలవారీ లబ్ధిదారుల అభివృద్ధి సరళి'}
          </h3>
          <div style={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <LineChart data={impactMetrics.monthlyGrowth} width={620} height={200} />
          </div>
        </div>

        {/* Category Split */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '20px', width: '100%', borderBottom: '1px solid var(--card-border)', paddingBottom: '10px' }}>
            🍩 {language === 'en' ? 'Subsidies & Recommended Domains' : 'విభాగాలుగా పథకాల పంపిణీ'}
          </h3>
          <div style={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <DonutChart data={impactMetrics.categoryRecommendations} size={200} />
          </div>
        </div>

      </div>

      {/* 4. DYNAMIC FILTERS & SEARCH GALLERY */}
      <div style={{ borderTop: '2px solid var(--card-border)', paddingTop: '40px', marginBottom: '30px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
          
          {/* Filters */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {[
              { id: 'all', label: language === 'en' ? 'All Stories' : 'అన్నీ' },
              { id: 'student', label: language === 'en' ? '🎓 Students' : '🎓 విద్యార్థులు' },
              { id: 'farmer', label: language === 'en' ? '🌾 Farmers' : '🌾 రైతులు' },
              { id: 'woman', label: language === 'en' ? '👩 Women' : '👩 మహిళలు' },
              { id: 'senior', label: language === 'en' ? '👴 Seniors' : '👴 వృద్ధులు' },
              { id: 'seeker', label: language === 'en' ? '💼 Job Seekers' : '💼 ఉద్యోగ అన్వేషకులు' }
            ].map(f => (
              <button
                key={f.id}
                onClick={() => setActiveFilter(f.id)}
                className={activeFilter === f.id ? 'btn-primary' : 'btn-outline'}
                style={{ 
                  borderRadius: '20px', 
                  fontSize: '12px', 
                  minHeight: '34px', 
                  minWidth: 'auto', 
                  padding: '4px 16px',
                  fontWeight: '700'
                }}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Search bar */}
          <div style={{ position: 'relative', width: '100%', maxWidth: '300px' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '10px', color: 'var(--text-muted)' }} />
            <input 
              type="text"
              placeholder={language === 'en' ? 'Search stories, villages...' : 'పేరు, గ్రామం ద్వారా వెతకండి...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                paddingLeft: '36px',
                borderRadius: '20px',
                border: '1.5px solid var(--card-border)',
                fontSize: '13px',
                minHeight: '36px',
                backgroundColor: 'var(--card-bg)',
                color: 'var(--text-color)'
              }}
            />
          </div>

        </div>
      </div>

      {/* 5. SUCCESS VIDEO GALLERY AND PLAYER LAYOUT */}
      {stories.length > 0 ? (
        <div className="grid-cols-3" style={{ gap: '30px', alignItems: 'start', marginBottom: '50px' }}>
          
          {/* LEFT CHASSIS: Video Testimonial Player Card (Custom controls + synced subtitling) */}
          <div className="glass-card" style={{ gridColumn: 'span 2', padding: '20px', overflow: 'hidden' }}>
            
            {/* Player Container */}
            <div 
              className={isFullscreen ? 'fullscreen-video-player' : ''} 
              style={{ 
                position: 'relative', 
                width: '100%', 
                height: isFullscreen ? '100vh' : '360px', 
                backgroundColor: '#0F172A', 
                borderRadius: isFullscreen ? '0' : '12px', 
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                boxShadow: 'var(--shadow-lg)'
              }}
            >
              {/* Avatar Picture with active scaling pulse when "speaking" */}
              <img 
                src={selectedStory.avatarUrl} 
                alt={selectedStory.name}
                style={{ 
                  width: isFullscreen ? '220px' : '150px', 
                  height: isFullscreen ? '220px' : '150px', 
                  borderRadius: '50%', 
                  objectFit: 'cover',
                  border: '4px solid var(--secondary-color)',
                  boxShadow: isPlaying ? '0 0 25px rgba(16, 185, 129, 0.4)' : 'none',
                  transform: isPlaying ? `scale(${1 + Math.sin(currentTime * 5) * 0.02})` : 'scale(1)',
                  transition: 'transform 0.15s ease'
                }}
              />

              {/* Glowing animated visualizer soundwave when playing */}
              {isPlaying && (
                <div style={{ display: 'flex', gap: '4px', marginTop: '20px', height: '24px' }}>
                  {[...Array(15)].map((_, i) => (
                    <div 
                      key={i} 
                      style={{ 
                        width: '3px', 
                        height: '100%', 
                        backgroundColor: 'var(--secondary-color)',
                        animation: `bounceHeight 0.6s ease-in-out infinite alternate ${i * 0.05}s`
                      }} 
                    />
                  ))}
                  <style>{`
                    @keyframes bounceHeight {
                      from { transform: scaleY(0.2); }
                      to { transform: scaleY(1.0); }
                    }
                  `}</style>
                </div>
              )}

              {/* Multilingual Synced Subtitle Overlay Banner */}
              <div style={{ 
                position: 'absolute', 
                bottom: '70px', 
                left: '20px', 
                right: '20px', 
                backgroundColor: 'rgba(0, 0, 0, 0.8)', 
                color: 'white', 
                padding: '10px 15px', 
                borderRadius: '8px', 
                textAlign: 'center',
                fontSize: isFullscreen ? '18px' : '14px',
                fontWeight: '600',
                minHeight: '45px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                lineHeight: '1.4',
                border: '1px solid rgba(255,255,255,0.1)'
              }}>
                {currentTime > 0 ? getActiveSubtitle() : (playerLang === 'te' ? 'ప్లే క్లిక్ చేయండి' : 'Click Play to Start Testimonial')}
              </div>

              {/* Simulated Custom Video Controls Bar */}
              <div style={{ 
                position: 'absolute', 
                bottom: 0, 
                left: 0, 
                right: 0, 
                backgroundColor: 'rgba(15, 23, 42, 0.95)', 
                padding: '12px 20px', 
                display: 'flex', 
                alignItems: 'center', 
                gap: '15px',
                borderTop: '1px solid rgba(255,255,255,0.1)'
              }}>
                
                {/* Play/Pause */}
                <button 
                  onClick={handlePlayPause}
                  style={{
                    backgroundColor: 'transparent',
                    border: 'none',
                    color: 'white',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    padding: 0
                  }}
                >
                  {isPlaying ? <Pause size={18} fill="white" /> : <Play size={18} fill="white" />}
                </button>

                {/* Progress bar scrub timeline */}
                <input 
                  type="range"
                  min="0"
                  max={totalDuration}
                  step="0.1"
                  value={currentTime}
                  onChange={handleScrubChange}
                  style={{
                    flexGrow: 1,
                    accentColor: 'var(--secondary-color)',
                    height: '4px',
                    cursor: 'pointer'
                  }}
                />

                {/* Subtitle Language Switcher */}
                <select 
                  value={playerLang}
                  onChange={(e) => setPlayerLang(e.target.value)}
                  style={{
                    backgroundColor: '#1E293B',
                    color: 'white',
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '4px',
                    fontSize: '11px',
                    padding: '2px 6px',
                    cursor: 'pointer'
                  }}
                >
                  <option value="en">English (CC)</option>
                  <option value="te">తెలుగు (CC)</option>
                  <option value="hi">हिन्दी (CC)</option>
                </select>

                {/* Speed Controls */}
                <select 
                  value={playbackSpeed}
                  onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
                  style={{
                    backgroundColor: '#1E293B',
                    color: 'white',
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '4px',
                    fontSize: '11px',
                    padding: '2px 6px',
                    cursor: 'pointer'
                  }}
                >
                  <option value="0.75">0.75x</option>
                  <option value="1">1.0x</option>
                  <option value="1.25">1.25x</option>
                </select>

                {/* Fullscreen Toggle */}
                <button 
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  style={{
                    backgroundColor: 'transparent',
                    border: 'none',
                    color: 'white',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    padding: 0
                  }}
                >
                  <Maximize size={16} />
                </button>
              </div>

              {/* Exit Fullscreen button */}
              {isFullscreen && (
                <button 
                  onClick={() => setIsFullscreen(false)}
                  style={{ 
                    position: 'absolute', 
                    top: '20px', 
                    right: '20px', 
                    backgroundColor: 'rgba(0,0,0,0.7)', 
                    color: 'white', 
                    border: 'none', 
                    borderRadius: '20px', 
                    padding: '6px 16px',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                >
                  Exit Fullscreen
                </button>
              )}
            </div>

            {/* AI Generator Integration Inspector (HeyGen, Synthesia, Google Veo specs) */}
            <div style={{ marginTop: '20px', borderTop: '1px solid var(--card-border)', paddingTop: '15px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sparkles size={16} color="var(--primary-color)" />
                  <span style={{ fontSize: '13px', fontWeight: '800' }}>
                    AI Video Generation Engine Configuration
                  </span>
                </div>
                <button 
                  className="btn-outline"
                  onClick={() => setShowAiConfig(!showAiConfig)}
                  style={{ minHeight: '30px', minWidth: 'auto', borderRadius: '6px', fontSize: '11px', padding: '2px 10px', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <Settings2 size={12} />
                  <span>{showAiConfig ? 'Hide Config' : 'View Payload Spec'}</span>
                </button>
              </div>

              {showAiConfig && (
                <div style={{ 
                  backgroundColor: 'var(--background-color)', 
                  border: '1px solid var(--card-border)', 
                  borderRadius: '8px', 
                  padding: '15px', 
                  marginTop: '12px',
                  fontFamily: 'monospace',
                  fontSize: '11px',
                  lineHeight: '1.4',
                  color: 'var(--text-muted)',
                  overflowX: 'auto'
                }}>
                  <p style={{ fontWeight: '800', color: 'var(--primary-color)', marginBottom: '5px' }}>
                    // Synthetic Video parameters matching API configurations
                  </p>
                  <pre style={{ margin: 0 }}>{JSON.stringify({
                    platformTarget: selectedStory.videoConfig.syntheticEngine,
                    avatar: selectedStory.videoConfig.avatarId,
                    voiceAccentId: selectedStory.videoConfig.voiceModel,
                    narrationScript: selectedStory.videoConfig.script,
                    estimatedDuration: selectedStory.videoConfig.duration,
                    lipSyncEnabled: true,
                    resolution: "1080p",
                    apiIntegrationEndpoint: `https://api.generator.platform/v2/generate/${selectedStory.id}`
                  }, null, 2)}</pre>
                </div>
              )}
            </div>

          </div>

          {/* RIGHT CHASSIS: Stories Selection Column ( Buddy4Study testimonial cards list ) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '800', marginBottom: '5px' }}>
              📚 {language === 'en' ? 'Select Villager Story' : 'విజయ గాథలను ఎంచుకోండి'}
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '470px', overflowY: 'auto', paddingRight: '5px' }}>
              {stories.map(story => {
                const isSelected = story.id === selectedStory.id;
                return (
                  <div 
                    key={story.id}
                    onClick={() => handleSelectStory(story)}
                    className="glass-card"
                    style={{
                      padding: '15px',
                      cursor: 'pointer',
                      border: isSelected ? '2.5px solid var(--secondary-color)' : '1.5px solid var(--card-border)',
                      backgroundColor: isSelected ? 'rgba(16, 185, 129, 0.04)' : 'var(--card-bg)',
                      boxShadow: isSelected ? 'var(--shadow-md)' : 'none',
                      transition: 'border 0.2s ease, transform 0.2s ease',
                      transform: isSelected ? 'translateX(5px)' : 'none'
                    }}
                  >
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <img 
                        src={story.avatarUrl} 
                        alt={story.name}
                        style={{ width: '45px', height: '45px', borderRadius: '50%', objectFit: 'cover' }}
                      />
                      <div style={{ flexGrow: 1 }}>
                        <h4 style={{ fontSize: '14px', fontWeight: '800', margin: 0 }}>
                          {story.name} (Age: {story.age})
                        </h4>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', display: 'block' }}>
                          {language === 'en' ? story.occupation : story.occupationTe} • Village: {language === 'en' ? story.village : story.villageTe}
                        </span>
                      </div>
                      <div style={{ color: 'var(--secondary-color)' }}>
                        <Video size={16} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '50px 0', border: '1.5px dashed var(--card-border)', borderRadius: '12px', marginBottom: '50px' }}>
          <p style={{ color: 'var(--text-muted)' }}>
            No success stories found matching the search criteria.
          </p>
        </div>
      )}

      {/* 6. BEFORE VS AFTER COMPARISONS & TIMELINE */}
      <div style={{ borderTop: '2px solid var(--card-border)', paddingTop: '40px' }}>
        <h2 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <BadgeCheck size={24} color="var(--primary-color)" />
          <span>{language === 'en' ? 'Villager Digital Transformation Journey' : 'గ్రామస్థుల డిజిటల్ పరివర్తన ప్రయాణం'}</span>
        </h2>

        <div className="grid-cols-2" style={{ gap: '30px' }}>
          
          {/* Left panel: Before vs After profile */}
          <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', gap: '15px', alignItems: 'center', borderBottom: '1px solid var(--card-border)', paddingBottom: '15px' }}>
              <img 
                src={selectedStory.avatarUrl} 
                alt={selectedStory.name}
                style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', border: '2.5px solid var(--primary-color)' }}
              />
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '800', margin: 0 }}>{selectedStory.name}'s Case Study</h3>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  Platform tool used: <strong style={{ color: 'var(--primary-color)' }}>{selectedStory.videoConfig.syntheticEngine.includes('Voice') || selectedStory.id === 'lakshmamma' ? 'Voice Companion' : selectedStory.id === 'anjali' ? 'Scholarship recommendations' : 'Scheme Recommendation Wizard'}</strong>
                </span>
              </div>
            </div>

            {/* Before state (Red card) */}
            <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.06)', border: '1.5px solid rgba(239, 68, 68, 0.15)', borderRadius: '8px', padding: '16px' }}>
              <h4 style={{ fontSize: '13px', fontWeight: '800', color: '#DC2626', textTransform: 'uppercase', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                ❌ {language === 'en' ? 'Challenge Faced (Before)' : 'ఎదుర్కొన్న సమస్య (మునుపు)'}
              </h4>
              <p style={{ fontSize: '13px', color: 'var(--text-color)', lineHeight: '1.5', margin: 0 }}>
                {language === 'te' ? selectedStory.problem.te : selectedStory.problem.en}
              </p>
            </div>

            {/* Solution (Blue indicator arrow) */}
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', backgroundColor: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary-color)', padding: '6px 16px', borderRadius: '20px', fontSize: '11px', fontWeight: '800' }}>
                <span>{language === 'en' ? 'Used platform features' : 'వేదిక సౌకర్యాల వినియోగం'}</span>
                <ArrowRight size={14} />
              </div>
            </div>

            {/* After state (Green card) */}
            <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.06)', border: '1.5px solid rgba(16, 185, 129, 0.15)', borderRadius: '8px', padding: '16px' }}>
              <h4 style={{ fontSize: '13px', fontWeight: '800', color: 'var(--secondary-color)', textTransform: 'uppercase', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                ✓ {language === 'en' ? 'Outcome Achieved (After)' : 'సాధించిన విజయం (తరువాత)'}
              </h4>
              <p style={{ fontSize: '13px', color: 'var(--text-color)', lineHeight: '1.5', margin: 0 }}>
                {language === 'te' ? selectedStory.outcome.te : selectedStory.outcome.en}
              </p>
            </div>
          </div>

          {/* Right panel: Timeline view of ecosystem progress */}
          <div className="glass-card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '800', marginBottom: '20px', borderBottom: '1px solid var(--card-border)', paddingBottom: '10px' }}>
              📍 {language === 'en' ? 'Ecosystem Implementation Timeline' : 'వేదిక అమలు ప్రగతి కాలక్రమం'}
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', position: 'relative', paddingLeft: '20px' }}>
              
              {/* Timeline bar line */}
              <div style={{ 
                position: 'absolute', 
                left: '7px', 
                top: '5px', 
                bottom: '5px', 
                width: '2.5px', 
                backgroundColor: 'var(--card-border)' 
              }} />

              {impactMetrics.timelineData.map((point, idx) => (
                <div key={idx} style={{ position: 'relative' }}>
                  
                  {/* Timeline point dot */}
                  <div style={{ 
                    position: 'absolute', 
                    left: '-20px', 
                    top: '4px', 
                    width: '13px', 
                    height: '13px', 
                    borderRadius: '50%', 
                    backgroundColor: idx === impactMetrics.timelineData.length - 1 ? 'var(--secondary-color)' : 'var(--primary-color)',
                    border: '2px solid var(--card-bg)',
                    zIndex: 2
                  }} />

                  <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)' }}>
                    {point.year}
                  </span>
                  <h4 style={{ fontSize: '13px', fontWeight: '700', margin: '2px 0 4px', color: 'var(--text-color)' }}>
                    {point.title}
                  </h4>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0, lineHeight: '1.4' }}>
                    {language === 'te' ? point.descTe : point.desc}
                  </p>
                </div>
              ))}

            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
