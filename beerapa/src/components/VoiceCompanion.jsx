import React, { useState, useEffect, useRef } from 'react';
import { voiceService } from '../services/voiceService';
import { 
  Mic, MicOff, Volume2, VolumeX, Settings, X, Sparkles, AlertTriangle, 
  HelpCircle, ChevronUp, ChevronDown, Accessibility, Info, Play, CircleAlert,
  Send
} from 'lucide-react';

export default function VoiceCompanion({ 
  activeTab, 
  showSurvey, 
  showUpiSim, 
  showSafetyGame, 
  showAdmin,
  onNavigateTab, // callback (tabName) to switch tabs in parent App
  language = 'en'
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: language === 'en'
        ? "Namaskaram! 🙏 I am your Digital Village Voice Companion. Click the Mic to speak in English, Telugu (తెలుగు), or Hindi (हिन्दी)!"
        : "నమస్కారం! 🙏 నేను మీ డిజిటల్ వాయిస్ సహాయకుడిని. నాతో ఇంగ్లీష్, తెలుగు లేదా హిందీలో మాట్లాడటానికి మైక్ క్లిక్ చేయండి!"
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  
  // Custom Settings
  const [showSettings, setShowSettings] = useState(false);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('empower_gemini_key') || '');
  const [voiceGender, setVoiceGender] = useState(() => localStorage.getItem('empower_voice_gender') || 'female'); // male or female
  const [activeVoiceLang, setActiveVoiceLang] = useState(() => localStorage.getItem('empower_voice_lang') || 'en-IN'); // en-IN, te-IN, hi-IN
  const [voiceOnlyMode, setVoiceOnlyMode] = useState(() => localStorage.getItem('empower_voice_only') === 'true');

  // References & Timers
  const chatEndRef = useRef(null);
  const idleTimerRef = useRef(null);
  const SpeechSynthesisRef = useRef(null);

  // Auto scroll chat window
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // Context Awareness - Compute prompt modifier based on user's active page
  const getContextDescription = () => {
    let contextStr = "The user is on the main Dashboard.";
    if (showAdmin) contextStr = "The user is on the Admin Analytics Dashboard inspecting aggregate survey logs.";
    else if (showSurvey) contextStr = "The user is filling out the Digital Literacy Survey. Guide them in answering questions.";
    else if (showUpiSim) contextStr = "The user is running the UPI Payment Simulator. Explain how to enter a PIN or scan QR codes safely.";
    else if (showSafetyGame) contextStr = "The user is playing the 'Safe or Scam' Cyber Safety Game. Help them spot SMS scams.";
    else if (activeTab === 'opportunities') contextStr = "The user is viewing the 'My Opportunities' dashboard checking recommended schemes.";
    else if (activeTab === 'scholarships') contextStr = "The user is viewing the Smart Scholarship Recommendation Engine (Buddy4Study-like matcher).";
    else if (activeTab === 'schemes') contextStr = "The user is viewing the Scheme Recommendation Wizard looking for welfare schemes.";

    return contextStr;
  };

  // --- SMART PROACTIVE ASSISTANCE (Idle Timer logic) ---
  useEffect(() => {
    // Proactive helper: voice trigger if user is idle for 20 seconds
    const resetIdleTimer = () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      
      // Setup 20 seconds timer
      idleTimerRef.current = setTimeout(() => {
        triggerProactivePrompt();
      }, 20000);
    };

    // Listen to user mouse moves or keyboard clicks
    window.addEventListener('mousemove', resetIdleTimer);
    window.addEventListener('keypress', resetIdleTimer);
    resetIdleTimer();

    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      window.removeEventListener('mousemove', resetIdleTimer);
      window.removeEventListener('keypress', resetIdleTimer);
    };
  }, [activeTab, showSurvey, showUpiSim, showSafetyGame, language, activeVoiceLang, voiceGender]);

  const triggerProactivePrompt = () => {
    // Only prompt if not currently speaking or listening to avoid interruption
    if (isSpeaking || isListening) return;

    let text = "Hello! Would you like help applying for a scholarship or learning about government schemes?";
    let textTe = "నమస్కారం! మీకు స్కాలర్‌షిప్ లేదా ప్రభుత్వ పథకాల దరఖాస్తులో సహాయం అవసరమా?";
    let textHi = "नमस्कार! क्या आपको छात्रवृत्ति या सरकारी योजनाओं के लिए आवेदन करने में मदद चाहिए?";

    let prompt = text;
    if (activeVoiceLang === 'te-IN') prompt = textTe;
    else if (activeVoiceLang === 'hi-IN') prompt = textHi;

    // Add proactive message to chat logs
    setMessages(prev => [...prev, {
      id: Date.now(),
      sender: 'bot',
      text: prompt,
      proactive: true
    }]);

    speakResponse(prompt);
  };

  // Voice output TTS with language auto-detection
  const speakResponse = (text) => {
    setIsSpeaking(true);

    // Auto-detect Language Accent based on returned character ranges
    // Telugu Unicode: \u0C00-\u0C7F, Hindi/Devanagari Unicode: \u0900-\u097F
    let detectedLang = activeVoiceLang;
    if (/[\u0C00-\u0C7F]/.test(text)) {
      detectedLang = 'te-IN';
    } else if (/[\u0900-\u097F]/.test(text)) {
      detectedLang = 'hi-IN';
    } else {
      detectedLang = 'en-IN';
    }

    voiceService.speak(text, detectedLang, voiceGender, { rate: 0.92 })
      .then(() => setIsSpeaking(false))
      .catch((err) => {
        console.warn('Synthesis error:', err);
        setIsSpeaking(false);
      });
  };

  // --- Speech Recognition Listening Trigger ---
  const handleMicrophoneClick = () => {
    voiceService.stopSpeaking();
    setIsSpeaking(false);

    if (isListening) {
      voiceService.stopListening();
      setIsListening(false);
    } else {
      setIsListening(true);
      voiceService.startListening(
        activeVoiceLang,
        (transcript) => {
          setInputValue(transcript);
          handleSendMessage(transcript);
        },
        (err) => {
          console.error('STT Error:', err);
          setIsListening(false);
        },
        () => {
          setIsListening(false);
        }
      );
    }
  };

  // --- Voice Only Mode Navigation command interpreter ---
  const checkNavigationCommand = (text) => {
    const cleanText = text.toLowerCase().trim();
    let commandMatched = null;

    // 1. Schemes command
    if (cleanText.includes('scheme') || cleanText.includes('పథకాలు') || cleanText.includes('योजना')) {
      onNavigateTab('schemes');
      commandMatched = 'Switch to Scheme Wizard';
    }
    // 2. Scholarships command
    else if (cleanText.includes('scholarship') || cleanText.includes('study') || cleanText.includes('చదువు') || cleanText.includes('छात्रवृत्ति')) {
      onNavigateTab('scholarships');
      commandMatched = 'Switch to Scholarship Matcher';
    }
    // 3. Opportunities dashboard command
    else if (cleanText.includes('opportunity') || cleanText.includes('అవకాశాలు') || cleanText.includes('अवसर')) {
      onNavigateTab('opportunities');
      commandMatched = 'Switch to Opportunities';
    }
    // 4. Home dashboard command
    else if (cleanText.includes('home') || cleanText.includes('హోమ్') || cleanText.includes('मुख्य')) {
      onNavigateTab('dashboard');
      commandMatched = 'Switch to Home Dashboard';
    }
    // 5. Open Survey command
    else if (cleanText.includes('survey') || cleanText.includes('సర్వే') || cleanText.includes('सर्वे')) {
      onNavigateTab('survey');
      commandMatched = 'Open Survey Modal';
    }
    // 6. Open UPI simulator
    else if (cleanText.includes('upi') || cleanText.includes('యూపీఐ') || cleanText.includes('युपीआई')) {
      onNavigateTab('upi');
      commandMatched = 'Open UPI Simulator';
    }
    // 7. Open Cyber Safety game
    else if (cleanText.includes('game') || cleanText.includes('ఆట') || cleanText.includes('खेल')) {
      onNavigateTab('safety');
      commandMatched = 'Open Cyber Safety Game';
    }
    // 8. Open Admin dashboard
    else if (cleanText.includes('admin') || cleanText.includes('అడ్మిన్') || cleanText.includes('एडमिन')) {
      onNavigateTab('admin');
      commandMatched = 'Open Admin Analytics';
    }
    // 9. Close Modal command
    else if (cleanText.includes('close') || cleanText.includes('మూసివేయి') || cleanText.includes('बंद')) {
      onNavigateTab('close');
      commandMatched = 'Close Modals';
    }
    // 10. Open Success Stories / Impact tab
    else if (cleanText.includes('success') || cleanText.includes('story') || cleanText.includes('impact') || cleanText.includes('విజయాలు') || cleanText.includes('सफलता')) {
      onNavigateTab('impact');
      commandMatched = 'Switch to Success Stories';
    }

    return commandMatched;
  };

  const handleSendMessage = async (textToSend) => {
    const text = textToSend || inputValue;
    if (!text.trim()) return;

    // Add User Message bubble
    const userMsgId = Date.now();
    setMessages(prev => [...prev, { id: userMsgId, sender: 'user', text }]);
    if (!textToSend) setInputValue('');

    // Renders Loader bubble
    const loaderId = Date.now() + 1;
    setMessages(prev => [...prev, { 
      id: loaderId, 
      sender: 'bot', 
      text: activeVoiceLang === 'te-IN' ? 'వరుసగా ఆలోచిస్తున్నాను...' : activeVoiceLang === 'hi-IN' ? 'सोच रहा हूँ...' : 'Thinking...' 
    }]);

    // Check voice navigation commands if Voice Only Mode is enabled
    let cmd = null;
    if (voiceOnlyMode) {
      cmd = checkNavigationCommand(text);
    }

    try {
      let botResponse = '';
      
      if (cmd) {
        // Voice only nav feedback response
        botResponse = activeVoiceLang === 'te-IN'
          ? `✅ వెబ్‌సైట్ పేజీని '${cmd}' గా మార్చాను.`
          : activeVoiceLang === 'hi-IN'
          ? `✅ पेज को '${cmd}' पर बदल दिया गया है।`
          : `✅ Executed voice command: ${cmd}.`;
      } else if (apiKey.trim()) {
        // Query Gemini API with active page context
        botResponse = await callGeminiVoiceAPI(text, apiKey, activeVoiceLang, getContextDescription());
      } else {
        // Local parsed offline fallback
        botResponse = getLocalResponse(text.toLowerCase());
      }

      // Update loader bubble with actual bot response text
      setMessages(prev => prev.map(m => m.id === loaderId ? { ...m, text: botResponse } : m));
      
      // Auto speak out response
      speakResponse(botResponse);

      // --- LOG QUERY FOR ADMINISTRATIVE DASHBOARD ANALYTICS ---
      const queryLogs = JSON.parse(localStorage.getItem('empower_voice_queries') || '[]');
      queryLogs.push({
        id: Date.now(),
        query: text,
        response: botResponse,
        langCode: activeVoiceLang,
        gender: voiceGender,
        timestamp: new Date().toISOString(),
        commandMatched: cmd || 'None'
      });
      localStorage.setItem('empower_voice_queries', JSON.stringify(queryLogs));

    } catch (err) {
      console.error('Voice Gemini connection failed:', err);
      const errMsg = activeVoiceLang === 'te-IN'
        ? "⚠️ జెమినీ కనెక్ట్ అవ్వడంలో ఇబ్బంది వచ్చింది. కీని సరిచూసుకోండి."
        : "⚠️ कनेक्शन विफल। सेटिंग्स में अपनी जेमिनी एपीआई की जांच करें।";
      
      setMessages(prev => prev.map(m => m.id === loaderId ? { ...m, text: errMsg } : m));
      speakResponse(errMsg);
    }
  };

  // Call Google Gemini API directly client-side
  const callGeminiVoiceAPI = async (prompt, key, voiceLang, context) => {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`;
    
    let langContext = 'Respond in simple English.';
    if (voiceLang === 'te-IN') {
      langContext = 'Respond entirely in Telugu (తెలుగు) using simple village level vocabulary.';
    } else if (voiceLang === 'hi-IN') {
      langContext = 'Respond entirely in Hindi (हिन्दी) using basic, conversational terms.';
    }

    const systemPrompt = `You are the "Digital Village Literacy Mentor" (డిజిటల్ స్నేహితుడు / ग्रामीण डिजिटल मार्गदर्शक).
Active Page Context: ${context}
${langContext}

Explain technical topics simply to rural citizens. Avoid technical jargon. Use step-by-step instructions.
When explaining, always format your response with these exact headers:
- 📋 ELIGIBILITY (అర్హత / पात्रता)
- 🚶 STEPS (దశలు / प्रक्रिया)
- 📂 DOCUMENTS (పత్రాలు / दस्तावेज)
- 💡 IMPORTANT TIPS (ముఖ్యమైన సలహా / महत्वपूर्ण सुझाव)

Keep sentences short and clear so they sound natural when read out loud by browser text-to-speech.`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          role: 'user',
          parts: [{ text: `${systemPrompt}\n\nUser Question: ${prompt}` }]
        }],
        generationConfig: {
          maxOutputTokens: 350,
          temperature: 0.3
        }
      })
    });

    if (!response.ok) throw new Error('Gemini API connection error');

    const data = await response.json();
    if (data.candidates && data.candidates[0].content && data.candidates[0].content.parts) {
      return data.candidates[0].content.parts[0].text;
    }
    throw new Error('Malformed JSON');
  };

  // Local fallback response mapping
  const getLocalResponse = (query) => {
    const isTe = activeVoiceLang === 'te-IN';
    const isHi = activeVoiceLang === 'hi-IN';

    if (query.includes('scholarship') || query.includes('study') || query.includes('చదువు') || query.includes('छात्रवृत्ति')) {
      if (isTe) {
        return `📋 అర్హత: విద్యార్థులు (స్కూల్, డిప్లొమా, కాలేజీ).\n\n🚶 దశలు:\n1. 'స్కాలర్‌షిప్స్' ట్యాబ్‌ని ఓపెన్ చేయండి.\n2. ప్రొఫైల్ వివరాలు సమర్పించండి.\n3. సరిపోయే సహాయాన్ని ఎంచుకోండి.\n\n📂 పత్రాలు: ఆధార్ కార్డ్, ఆదాయ/కులం సర్టిఫికేట్లు.\n\n💡 ముఖ్యమైన సలహా: స్కాలర్‌షిప్ సహాయాలకు అప్లై చేయడం పూర్తిగా ఉచితం!`;
      }
      if (isHi) {
        return `📋 पात्रता: विद्यालय, डिप्लोमा या कॉलेज के छात्र।\n\n🚶 प्रक्रिया:\n1. स्कॉलरशिप टैब खोलें।\n2. अपनी पात्रता प्रोफाइल सहेजें।\n\nदस्तावेज: आधार कार्ड, आय प्रमाण पत्र, शैक्षणिक प्रमाण पत्र।\n\n💡 महत्वपूर्ण सुझाव: स्कॉलरशिप के लिए सरकारी आवेदन निःशुल्क हैं।`;
      }
      return `📋 ELIGIBILITY:\n- Students enrolled in School, Technical College, or Universities.\n\n🚶 STEPS:\n1. Click on the "Scholarship Engine" tab.\n2. Complete your Eligibility Profile.\n3. Apply via the Interactive Walkthrough Guide.\n\n📂 DOCUMENTS:\n- Aadhaar card, income certificate, caste certificate, marks sheet.\n\n💡 IMPORTANT TIPS:\n- NSP application is free. Do not pay any agent!`;
    }

    if (query.includes('kisan') || query.includes('farmer') || query.includes('వ్యవసాయం') || query.includes('किसान')) {
      if (isTe) {
        return `📋 అర్హత: భూమి రికార్డులు కలిగిన వ్యవసాయదారులు.\n\n🚶 దశలు:\n1. pmkisan.gov.in లో 'New Farmer' ఎంచుకోండి.\n2. ఆధార్ తో రిజిస్టర్ చేసుకోండి.\n3. పట్టాదారు పాస్‌బుక్ వివరాలు ఇవ్వండి.\n\n📂 పత్రాలు: పట్టాదారు పాస్‌బుక్ కాపీ, ఆధార్, బ్యాంక్ బుక్.\n\n💡 ముఖ్యమైన సలహా: డబ్బులు జమ కావడానికి ఆధార్ లింక్ (Aadhaar Seeding) తప్పనిసరి!`;
      }
      if (isHi) {
        return `📋 पात्रता: वे सभी भूमिधारक किसान जिनके नाम पर खेती की जमीन है।\n\n🚶 प्रक्रिया:\n1. पीएम किसान वेबसाइट खोलें।\n2. नया पंजीकरण फॉर्म भरें।\n\nदस्तावेज: भूमि खसरा/खतौनी, आधार कार्ड, बैंक खाता पासबुक।\n\n💡 महत्वपूर्ण सुझाव: ई-केवाईसी (e-KYC) जल्द पूरा करें।`;
      }
      return `📋 ELIGIBILITY:\n- Marginal landholding farmer families.\n\n🚶 STEPS:\n1. Go to pmkisan.gov.in.\n2. Register and submit land ownership records.\n\n📂 DOCUMENTS:\n- Land deed (Pattadar book), Aadhaar card, bank passbook.\n\n💡 IMPORTANT TIPS:\n- Link your bank account with Aadhaar (Aadhaar Seeding) to receive installments.`;
    }

    // Default response conforming to formatting rules
    if (isTe) {
      return `📋 అర్హత: పథకాలు మరియు సేవలు మీ వివరాలపై ఆధారపడి ఉంటాయి.\n\n🚶 దశలు:\n1. డ్యాష్‌బోర్డ్ పేజీలను పరిశీలించండి.\n2. మైక్ ప్రెస్ చేసి ప్రశ్నలు అడగండి.\n\n📂 పత్రాలు: ఆధార్, రేషన్ కార్డ్, ఆదాయ పత్రం.\n\n💡 ముఖ్యమైన సలహా: లైవ్ AI జవాబులు పొందడానికి సెట్టింగ్స్ లో మీ జెమిని API కీ ని సేవ్‌ చేసుకోండి!`;
    }
    if (isHi) {
      return `📋 पात्रता: सरकारी योजनाएं आपके वर्ग और आय सीमा पर आधारित हैं।\n\n🚶 प्रक्रिया:\n1. ऊपर दिए गए टैब पर क्लिक करें।\n2. सवाल पूछने के लिए माइक दबाएं।\n\nदस्तावेज: आधार कार्ड, राशन कार्ड, आय प्रमाण पत्र।\n\n💡 महत्वपूर्ण सुझाव: लाइव जेमिनी एआई चैट चालू करने के लिए सेटिंग्स में एपीआई की दर्ज करें।`;
    }
    return `📋 ELIGIBILITY:\n- Government schemes depend on age, occupation, and category.\n\n🚶 STEPS:\n1. Explore the tab options on the top nav bar.\n2. Tap the Mic button to talk or ask queries.\n\n📂 DOCUMENTS:\n- Aadhaar card, Ration Card, Income verification proof.\n\n💡 IMPORTANT TIPS:\n- Paste a Google Gemini API Key in the settings (⚙️) to activate live smart answers!`;
  };

  const handleToggleVoiceOnlyMode = () => {
    const nextVal = !voiceOnlyMode;
    setVoiceOnlyMode(nextVal);
    localStorage.setItem('empower_voice_only', String(nextVal));
    
    // Vocal alert
    const alertText = nextVal 
      ? (activeVoiceLang === 'te-IN' ? "వాయిస్ ఓన్లీ మోడ్ ఆన్ చేయబడింది. మీరు వాయిస్ కమాండ్ల ద్వారా నావిగేట్ చేయవచ్చు." : "Voice only mode activated. You can navigate the site using speech commands.")
      : (activeVoiceLang === 'te-IN' ? "వాయిస్ ఓన్లీ మోడ్ ఆఫ్ చేయబడింది." : "Voice only mode deactivated.");
    speakResponse(alertText);
  };

  const handleToggleMute = () => {
    const nextMute = !isSpeaking;
    if (!nextMute) {
      voiceService.stopSpeaking();
      setIsSpeaking(false);
    } else {
      if (messages.length > 0) {
        speakResponse(messages[messages.length - 1].text);
      }
    }
  };

  const handleSaveSettings = (e) => {
    if (e) e.preventDefault();
    localStorage.setItem('empower_gemini_key', apiKey);
    localStorage.setItem('empower_voice_gender', voiceGender);
    localStorage.setItem('empower_voice_lang', activeVoiceLang);
    setShowSettings(false);
    
    // Vocal alert
    const welcome = activeVoiceLang === 'te-IN'
      ? "నిర్ధారణలు విజయవంతంగా సేవ్‌ చేయబడ్డాయి."
      : activeVoiceLang === 'hi-IN'
      ? "सेटिंग्स सफलतापूर्वक सहेज ली गई हैं।"
      : "Voice configuration saved successfully.";
    speakResponse(welcome);
  };

  const handleVoiceLangChange = (lang) => {
    setActiveVoiceLang(lang);
    localStorage.setItem('empower_voice_lang', lang);
  };

  return (
    <div className="mentor-floating-container">
      
      {/* GLOWING FLOATING SOUNDWAVE MINI INDICATOR (Always visible beside chat trigger) */}
      {isSpeaking && (
        <div style={{
          display: 'flex', 
          gap: '3px', 
          alignItems: 'center', 
          marginRight: '75px', 
          marginBottom: '20px', 
          backgroundColor: 'rgba(16, 185, 129, 0.1)', 
          padding: '8px 12px', 
          borderRadius: '20px', 
          border: '1px solid var(--secondary-color)',
          boxShadow: '0 0 10px rgba(16, 185, 129, 0.3)'
        }}>
          <span style={{ fontSize: '10px', fontWeight: '800', color: 'var(--secondary-color)', textTransform: 'uppercase' }}>
            Speaking
          </span>
          <div className="soundwave-bar" style={{ width: '3px', height: '12px', backgroundColor: 'var(--secondary-color)', animation: 'bounce 0.8s ease-in-out infinite alternate' }} />
          <div className="soundwave-bar" style={{ width: '3px', height: '18px', backgroundColor: 'var(--secondary-color)', animation: 'bounce 0.8s ease-in-out infinite alternate 0.2s' }} />
          <div className="soundwave-bar" style={{ width: '3px', height: '10px', backgroundColor: 'var(--secondary-color)', animation: 'bounce 0.8s ease-in-out infinite alternate 0.4s' }} />
          <style>{`
            @keyframes bounce {
              from { transform: scaleY(0.3); }
              to { transform: scaleY(1.0); }
            }
          `}</style>
        </div>
      )}

      {/* CHAT CHASSIS */}
      {isOpen && (
        <div className="glass-card mentor-chat-box" style={{ width: '390px', height: '540px' }}>
          
          {/* Header */}
          <div className="mentor-chat-header" style={{ background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-light) 100%)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--accent-color)', color: '#1F2937', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: '800', border: '2px solid white' }}>
                👨‍🏫
              </div>
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: '800', color: 'white' }}>
                  {language === 'en' ? 'Village Voice Companion' : 'గ్రామ వాయిస్ సహాయకుడు'}
                </h4>
                <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.85)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '6px', height: '6px', backgroundColor: isListening ? '#EF4444' : '#10B981', borderRadius: '50%' }}></span>
                  {isListening 
                    ? (language === 'en' ? 'Listening...' : 'వింటున్నాను...') 
                    : (language === 'en' ? 'Always Listening' : 'వాయిస్ సపోర్ట్ ఆన్')}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              {/* Accessibility Voice Mode Trigger */}
              <button 
                onClick={handleToggleVoiceOnlyMode}
                style={{ background: 'transparent', border: 'none', color: voiceOnlyMode ? 'var(--accent-color)' : 'white', cursor: 'pointer', padding: '3px' }}
                title="Voice Navigation Accessibility Mode"
              >
                <Accessibility size={18} />
              </button>

              {/* Settings cog */}
              <button 
                onClick={() => setShowSettings(!showSettings)}
                style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer', padding: '3px' }}
                title="Settings"
              >
                ⚙️
              </button>
              
              <button 
                onClick={() => setIsOpen(false)}
                style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer', padding: '3px' }}
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* SETTINGS MODULE VIEW */}
          {showSettings ? (
            <form onSubmit={handleSaveSettings} style={{ display: 'flex', flexDirection: 'column', gap: '15px', padding: '20px', flexGrow: 1, backgroundColor: 'var(--background-color)' }}>
              <h4 style={{ fontSize: '15px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Sparkles size={16} color="var(--primary-color)" />
                <span>AI Voice Companion Settings</span>
              </h4>

              {/* API Key */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>Gemini API Key (AIzaSy...)</label>
                <input 
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Paste Google AI Studio API Key"
                  style={{ padding: '8px 12px', border: '1.5px solid var(--card-border)', borderRadius: '6px', fontSize: '12px' }}
                />
              </div>

              {/* Gender selector */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>Voice Guide Accent Profile</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button 
                    type="button"
                    onClick={() => { setVoiceGender('female'); localStorage.setItem('empower_voice_gender', 'female'); }}
                    className={voiceGender === 'female' ? 'btn-primary' : 'btn-outline'}
                    style={{ flex: 1, minHeight: '34px', fontSize: '12px', borderRadius: '6px' }}
                  >
                    👩 Friendly Female Guide
                  </button>
                  <button 
                    type="button"
                    onClick={() => { setVoiceGender('male'); localStorage.setItem('empower_voice_gender', 'male'); }}
                    className={voiceGender === 'male' ? 'btn-primary' : 'btn-outline'}
                    style={{ flex: 1, minHeight: '34px', fontSize: '12px', borderRadius: '6px' }}
                  >
                    👨 Friendly Male Guide
                  </button>
                </div>
              </div>

              {/* Language select */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>Default Language Accent</label>
                <select 
                  value={activeVoiceLang}
                  onChange={(e) => handleVoiceLangChange(e.target.value)}
                  style={{ padding: '8px 12px', border: '1.5px solid var(--card-border)', borderRadius: '6px', fontSize: '12px' }}
                >
                  <option value="en-IN">English (India)</option>
                  <option value="te-IN">Telugu (తెలుగు)</option>
                  <option value="hi-IN">Hindi (हिन्दी)</option>
                </select>
              </div>

              {/* Voice nav mode check */}
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontWeight: '600', cursor: 'pointer', marginTop: '5px' }}>
                <input 
                  type="checkbox"
                  checked={voiceOnlyMode}
                  onChange={handleToggleVoiceOnlyMode}
                  style={{ width: '16px', height: '16px' }}
                />
                <span>Voice-Only Mode (Navigate site by speech)</span>
              </label>

              <div style={{ display: 'flex', gap: '10px', marginTop: 'auto' }}>
                <button type="button" className="btn-outline" onClick={() => setShowSettings(false)} style={{ flex: 1, borderRadius: '6px' }}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" style={{ flex: 2, borderRadius: '6px' }}>
                  Save Configuration
                </button>
              </div>
            </form>
          ) : (
            /* MESSAGES LOG VIEW */
            <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1, overflow: 'hidden' }}>
              
              {/* Context bar display */}
              <div style={{ padding: '6px 12px', backgroundColor: 'rgba(30, 58, 138, 0.05)', borderBottom: '1px solid var(--card-border)', fontSize: '10px', fontWeight: '700', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Info size={12} />
                <span>Context: {getContextDescription().replace('The user is ', '')}</span>
              </div>

              <div style={{ flexGrow: 1, overflowY: 'auto', padding: '15px', display: 'flex', flexDirection: 'column', gap: '12px', backgroundColor: 'var(--background-color)' }}>
                {messages.map((msg) => (
                  <div 
                    key={msg.id} 
                    style={{ 
                      display: 'flex', 
                      justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                      alignItems: 'flex-start',
                      gap: '8px'
                    }}
                  >
                    {msg.sender === 'bot' && (
                      <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'var(--accent-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', flexShrink: 0 }}>
                        👨‍🏫
                      </div>
                    )}
                    <div style={{
                      maxWidth: '85%',
                      padding: '10px 14px',
                      borderRadius: '12px',
                      fontSize: '13px',
                      lineHeight: '1.5',
                      whiteSpace: 'pre-wrap',
                      backgroundColor: msg.sender === 'user' ? 'var(--primary-color)' : 'var(--card-bg)',
                      color: msg.sender === 'user' ? 'white' : 'var(--text-color)',
                      border: msg.sender === 'user' ? 'none' : '1px solid var(--card-border)',
                      boxShadow: 'var(--shadow-sm)',
                      position: 'relative'
                    }}>
                      {msg.text}
                      
                      {msg.sender === 'bot' && msg.text !== 'Thinking...' && msg.text !== 'वరుసగా ఆలోచిస్తున్నాను...' && (
                        <button 
                          onClick={() => speakResponse(msg.text)}
                          style={{
                            display: 'block',
                            marginTop: '8px',
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--primary-light)',
                            cursor: 'pointer',
                            fontSize: '10px',
                            fontWeight: '700',
                            padding: '2px 0'
                          }}
                        >
                          🔊 Play Voice Guide
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              {/* INPUT CONTROLS with Glowing Microphone button */}
              <div style={{ padding: '10px 15px', borderTop: '1px solid var(--card-border)', backgroundColor: 'var(--card-bg)', display: 'flex', gap: '8px', alignItems: 'center' }}>
                
                {/* 🎤 Glowing Voice Button */}
                <button
                  type="button"
                  onClick={handleMicrophoneClick}
                  className="action-btn-circle"
                  style={{
                    backgroundColor: isListening ? '#EF4444' : 'rgba(16, 185, 129, 0.1)',
                    color: isListening ? 'white' : 'var(--secondary-color)',
                    border: '1.5px solid ' + (isListening ? 'transparent' : 'var(--secondary-color)'),
                    boxShadow: isListening ? '0 0 12px #EF4444' : 'none',
                    animation: isListening ? 'pulse 1.2s infinite' : 'none',
                    minWidth: '42px',
                    minHeight: '42px',
                    width: '42px',
                    height: '42px',
                    padding: 0
                  }}
                  title="🎤 Ask by Voice"
                >
                  {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                </button>

                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder={
                    isListening 
                      ? (activeVoiceLang === 'te-IN' ? 'వినబడుతోంది, మాట్లాడండి...' : 'Listening, speak now...') 
                      : (activeVoiceLang === 'te-IN' ? 'ప్రశ్న అడగండి...' : 'Type or click mic to speak...')
                  }
                  disabled={isListening}
                  style={{
                    flexGrow: 1,
                    border: '1px solid var(--card-border)',
                    borderRadius: '8px',
                    padding: '8px 12px',
                    fontSize: '13px',
                    minHeight: '38px',
                    backgroundColor: isListening ? '#FFF5F5' : 'var(--background-color)',
                    color: 'var(--text-color)'
                  }}
                />

                {/* Speak toggle */}
                <button
                  type="button"
                  onClick={handleToggleMute}
                  className="action-btn-circle"
                  style={{ color: isSpeaking ? 'var(--secondary-color)' : 'var(--text-muted)' }}
                  title={isSpeaking ? 'Stop playback' : 'Unmute playback'}
                >
                  <Volume2 size={16} />
                </button>

                <button 
                  className="btn-primary" 
                  onClick={() => handleSendMessage()}
                  style={{ 
                    width: '38px', 
                    height: '38px', 
                    minWidth: '38px', 
                    minHeight: '38px', 
                    padding: 0, 
                    borderRadius: '8px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center' 
                  }}
                >
                  <Send size={16} />
                </button>

              </div>
            </div>
          )}

        </div>
      )}

      {/* FLOATING ACTION TRIGGER COMPANION BUTTON */}
      <button 
        className="mentor-floating-btn" 
        onClick={() => setIsOpen(!isOpen)}
        style={{
          border: '2px solid white',
          boxShadow: 'var(--shadow-lg)',
          animation: isSpeaking ? 'pulse 1.5s infinite' : 'none'
        }}
        title={language === 'en' ? 'Open Voice Companion' : 'డిజిటల్ సహాయకుడిని ఓపెన్ చేయండి'}
      >
        {isOpen ? <X size={26} /> : <Mic size={26} />}
      </button>
    </div>
  );
}
