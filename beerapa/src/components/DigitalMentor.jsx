import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Mic, MicOff, Volume2, VolumeX, Settings, Lock, Sparkles, HelpCircle } from 'lucide-react';

export default function DigitalMentor({ language = 'en' }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: language === 'en'
        ? "Namaskaram! 🙏 I am your Voice-Enabled Digital Friend (డిజిటల్ స్నేహితుడు). Click the Mic 🎤 to talk to me in English, Telugu, or Hindi, or type below!"
        : "నమస్కారం! 🙏 నేను మీ డిజిటల్ స్నేహితుడిని. నాతో ఇంగ్లీష్, తెలుగు లేదా హిందీలో మాట్లాడటానికి మైక్ 🎤 పై క్లిక్ చేయండి!"
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  
  // Settings & Gemini API config
  const [showSettings, setShowSettings] = useState(false);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('empower_gemini_key') || '');
  const [activeVoiceLang, setActiveVoiceLang] = useState(() => localStorage.getItem('empower_voice_lang') || 'en-IN'); // en-IN, te-IN, hi-IN

  const chatEndRef = useRef(null);
  const recognitionRef = useRef(null);

  // Auto-scroll chat window
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // Initialize browser Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = activeVoiceLang;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onerror = (e) => {
        console.error('Speech recognition error:', e.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputValue(transcript);
        // Automatically send voice query
        handleSendMessage(transcript);
      };

      recognitionRef.current = recognition;
    }
  }, [activeVoiceLang]);

  const handleVoiceLangChange = (langCode) => {
    setActiveVoiceLang(langCode);
    localStorage.setItem('empower_voice_lang', langCode);
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    localStorage.setItem('empower_gemini_key', apiKey);
    setShowSettings(false);
    
    // Add confirmation chat
    setMessages(prev => [...prev, {
      id: Date.now(),
      sender: 'bot',
      text: language === 'en' 
        ? "✅ Settings updated! Gemini API model is now active." 
        : "✅ సెట్టింగులు అప్‌డేట్ అయ్యాయి! జెమిని అనుసంధానం సిద్ధంగా ఉంది."
    }]);
  };

  // Text-To-Speech (Speak Out Loud)
  const speak = (text) => {
    if (!voiceEnabled) return;
    try {
      window.speechSynthesis.cancel(); // stop any active synthesis
      
      // Clean markdown tags for clear speech synthesis
      const cleanText = text
        .replace(/[#*`_]/g, '')
        .replace(/-\s+/g, '')
        .replace(/:\s+/g, ', ');

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = activeVoiceLang;

      // Pitch and Rate options for senior citizen clear listening
      utterance.pitch = 1.0;
      utterance.rate = 0.9; // speak slightly slower

      // Match system voices
      const voices = window.speechSynthesis.getVoices();
      const voiceMatch = voices.find(v => v.lang.startsWith(activeVoiceLang));
      if (voiceMatch) {
        utterance.voice = voiceMatch;
      }

      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.warn('Speech synthesis failed:', err);
    }
  };

  // Microphone toggle button
  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert(language === 'en' 
        ? 'Speech recognition is not supported in this browser. Please use Google Chrome.' 
        : 'మీ బ్రౌజర్ లో వాయిస్ రికగ్నిషన్ సదుపాయం లేదు. దయచేసి క్రోమ్ బ్రౌజర్ ఉపయోగించండి.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      // Refresh language parameter
      recognitionRef.current.lang = activeVoiceLang;
      recognitionRef.current.start();
    }
  };

  const handleSendMessage = async (textToSend) => {
    const text = textToSend || inputValue;
    if (!text.trim()) return;

    // Add user question
    const userMsgId = Date.now();
    setMessages(prev => [...prev, { id: userMsgId, sender: 'user', text }]);
    if (!textToSend) setInputValue('');

    // Fetch response loader
    const botLoaderId = Date.now() + 1;
    setMessages(prev => [...prev, { 
      id: botLoaderId, 
      sender: 'bot', 
      text: language === 'en' ? 'Thinking...' : 'ఆలోచిస్తున్నాను...' 
    }]);

    try {
      let botResponse = '';
      
      if (apiKey.trim()) {
        // Call live Gemini 2.5 Flash API
        botResponse = await callGeminiAPI(text, apiKey, activeVoiceLang);
      } else {
        // Fallback local keyword logic
        botResponse = getLocalResponse(text.toLowerCase());
      }

      // Replace loader with actual bot text
      setMessages(prev => prev.map(m => m.id === botLoaderId ? { ...m, text: botResponse } : m));
      
      // Auto play text-to-speech voice
      speak(botResponse);

    } catch (err) {
      console.error('API Error:', err);
      const errText = language === 'en'
        ? "⚠️ Failed to connect to live Gemini. Please check your API key in settings or try again."
        : "⚠️ జెమినీ కనెక్ట్ అవ్వడంలో లోపం. దయచేసి మీ API కీని తనిఖీ చేయండి.";
      
      setMessages(prev => prev.map(m => m.id === botLoaderId ? { ...m, text: errText } : m));
      speak(errText);
    }
  };

  // call Gemini Developer API client side
  const callGeminiAPI = async (prompt, key, voiceLang) => {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`;
    
    // Choose language context instructions
    let langContext = 'Respond in simple English.';
    if (voiceLang === 'te-IN') {
      langContext = 'Respond entirely in Telugu (తెలుగు) using simple village level vocabulary.';
    } else if (voiceLang === 'hi-IN') {
      langContext = 'Respond entirely in Hindi (हिन्दी) using basic, conversational terms.';
    }

    const systemPrompt = `You are a friendly Village Digital Friend (డిజిటల్ స్నేహితుడు / ग्रामीण डिजिटल मित्र) helping villagers learn online services.
${langContext}
Explain everything in simple language suitable for first-time internet users. Avoid technical jargon. Use step-by-step instructions.

You must ALWAYS format your answer with these headers:
1. ELIGIBILITY (అర్హత / पात्रता)
2. STEPS (దశలు / प्रक्रिया)
3. DOCUMENTS (పత్రాలు / दस्तावेज)
4. IMPORTANT TIPS (ముఖ్యమైన సలహా / महत्वपूर्ण सुझाव)

Ensure sentences are short and clear so they sound comfortable when read out loud by browser text-to-speech.`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          role: 'user',
          parts: [{ text: `${systemPrompt}\n\nUser query: ${prompt}` }]
        }],
        generationConfig: {
          maxOutputTokens: 400,
          temperature: 0.3
        }
      })
    });

    if (!response.ok) {
      throw new Error('API connection failed');
    }

    const data = await response.json();
    if (data.candidates && data.candidates[0].content && data.candidates[0].content.parts) {
      return data.candidates[0].content.parts[0].text;
    }
    throw new Error('Invalid format');
  };

  // Local fallback response logic
  const getLocalResponse = (query) => {
    const isTe = activeVoiceLang === 'te-IN';
    const isHi = activeVoiceLang === 'hi-IN';

    if (query.includes('scholarship') || query.includes('study') || query.includes('college')) {
      if (isTe) {
        return `📋 అర్హత: స్కూల్ (9-12 తరగతులు), డిగ్రీ, ఇంజనీరింగ్ చదువుతున్న విద్యార్థులు.\n\n🚶 దశలు:\n1. స్మార్ట్ స్కాలర్‌షిప్ కేంద్రానికి వెళ్లండి.\n2. మీ కులం, ఆదాయం వివరాలు రాయండి.\n3. సరిపోయే స్కాలర్‌షిప్ కి అప్లై చేసుకోండి.\n\n📂 పత్రాలు: ఆధార్ కార్డ్, కుల మరియు ఆదాయ ధృవీకరణ పత్రం, మార్కుల జాబితా.\n\n💡 ముఖ్యమైన సలహా: స్కాలర్‌షిప్ అప్లికేషన్లు పూర్తిగా ఉచితం! ఎవరికీ డబ్బులు ఇవ్వకండి.`;
      }
      if (isHi) {
        return `📋 पात्रता: स्कूल (कक्षा 9-12), डिप्लोमा, कॉलेज में पढ़ने वाले छात्र।\n\n🚶 प्रक्रिया:\n1. स्कॉलरशिप इंजन पर जाएं।\n2. अपनी जाति और वार्षिक आय दर्ज करें।\n3. योग्य स्कॉलरशिप का चयन करें।\n\nदस्तावेज: आधार कार्ड, आय प्रमाण पत्र, पिछले वर्ष की मार्कशीट।\n\n💡 महत्वपूर्ण सुझाव: स्कॉलरशिप आवेदन बिल्कुल मुफ्त हैं, किसी भी एजेंट को पैसे न दें।`;
      }
      return `📋 ELIGIBILITY:\n- Students studying in Class 9-12, Technical Diplomas, UG, or PG degrees.\n\n🚶 STEPS:\n1. Open the "Scholarship Engine" tab on the nav bar.\n2. Fill out your details in the Eligibility Profile.\n3. Tap to practice using the visual Interactive Guide.\n\n📂 DOCUMENTS:\n- Aadhaar Card, Income Proof, Caste Certificate, and Qualifying Marks card.\n\n💡 IMPORTANT TIPS:\n- NSP applications are completely free. Do not pay agents!`;
    }

    if (query.includes('kisan') || query.includes('farmer') || query.includes('crop')) {
      if (isTe) {
        return `📋 అర్హత: సొంత వ్యవసాయ భూమి పట్టా కలిగిన రైతులు.\n\n🚶 దశలు:\n1. pmkisan.gov.in పోర్టల్ ఓపెన్ చేయండి.\n2. "New Farmer Registration" పై క్లిక్ చేయండి.\n3. మీ ఆధార్, పట్టాదారు పాస్‌బుక్ వివరాలు సమర్పించండి.\n\n📂 పత్రాలు: పట్టాదారు పాస్‌బుక్, ఆధార్ కార్డ్, బ్యాంక్ పాస్‌బుక్.\n\n💡 ముఖ్యమైన సలహా: మీ ఆధార్ కార్డ్ బ్యాంక్ ఖాతాతో లింక్ అయి ఉండాలి (ఆధార్ సీడింగ్ పూర్తి చేయండి).`;
      }
      if (isHi) {
        return `📋 पात्रता: वे सभी किसान जिनके नाम पर खेती की जमीन है।\n\n🚶 प्रक्रिया:\n1. पीएम किसान पोर्टल (pmkisan.gov.in) पर जाएं।\n2. नया पंजीकरण बटन दबाएं।\n3. अपनी जमीन की जानकारी और आधार दर्ज करें।\n\nदस्तावेज: खतौनी/जमीन के कागजात, आधार कार्ड, बैंक पासबुक।\n\n💡 महत्वपूर्ण सुझाव: अपना ई-केवाईसी (e-KYC) समय पर पूरा करें ताकि पैसे सीधे खाते में आएं।`;
      }
      return `📋 ELIGIBILITY:\n- Landholding marginal farming families with land registry records in their name.\n\n🚶 STEPS:\n1. Go to pmkisan.gov.in.\n2. Click "New Farmer Registration" and verify using mobile OTP.\n3. Submit agricultural land title details.\n\n📂 DOCUMENTS:\n- Land registry book (Pattadar Passbook), Aadhaar Card, and Bank account statements.\n\n💡 IMPORTANT TIPS:\n- Complete your e-KYC status using Aadhaar OTP regularly to prevent installment blockage.`;
    }

    if (isTe) {
      return `📋 అర్హత: మీ ప్రొఫైల్ వివరాలను బట్టి పథకాలు లభిస్తాయి.\n\n🚶 దశలు:\n1. మా డ్యాష్‌బోర్డ్‌లో పథకాల కోసం వెతకండి.\n2. మైక్ బటన్ నొక్కి నన్ను ప్రశ్న అడగండి (ఉదా. 'స్కాలర్‌షిప్' లేదా 'పీఎం కిసాన్').\n\n📂 పత్రాలు: ఆధార్ కార్డ్, రేషన్ కార్డ్, ఆదాయ ధృవీకరణ పత్రం.\n\n💡 ముఖ్యమైన సలహా: జెమినీ లైవ్ చాట్ సేవలను పొందడానికి సెట్టింగ్స్ లో మీ జెమినీ కీ (Gemini API Key) ని నమోదు చేయండి!`;
    }
    if (isHi) {
      return `📋 पात्रता: योजनाएं आपकी उम्र और आय सीमा पर निर्भर करती हैं।\n\n🚶 प्रक्रिया:\n1. योजनाओं के लिए ऊपर दिए 'स्कीम विजार्ड' टैब पर जाएं।\n2. प्रश्न पूछने के लिए माइक बटन दबाएं।\n\nदस्तावेज: आधार कार्ड, राशन कार्ड, आय प्रमाण पत्र।\n\n💡 महत्वपूर्ण सुझाव: लाइव जवाब पाने के लिए कृपया सेटिंग्स में अपनी जेमिनी एपीआई की (Gemini API Key) सेट करें।`;
    }
    return `📋 ELIGIBILITY:\n- Government schemes depend on your age, occupation, and caste category.\n\n🚶 STEPS:\n1. Switch to the "Scholarship Engine" or "Scheme Wizard" tabs.\n2. Ask me about specific titles by pressing the Mic button.\n\n📂 DOCUMENTS:\n- Aadhaar Card, Ration Card, and Tahsildar Income proof.\n\n💡 IMPORTANT TIPS:\n- Note: For dynamic AI responses, please click the ⚙️ settings icon and paste your Gemini API Key.`;
  };

  return (
    <div className="mentor-floating-container">
      {/* Chat Window */}
      {isOpen && (
        <div className="glass-card mentor-chat-box" style={{ width: '380px', height: '520px' }}>
          
          {/* Header */}
          <div className="mentor-chat-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div className="mentor-avatar">👨‍🏫</div>
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: '800', color: 'white' }}>
                  {language === 'en' ? 'Village Digital Friend' : 'గ్రామ డిజిటల్ స్నేహితుడు'}
                </h4>
                <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.8)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '6px', height: '6px', backgroundColor: '#10B981', borderRadius: '50%' }}></span>
                  {language === 'en' ? 'Live Voice Active' : 'వాయిస్ సపోర్ట్ ఆన్'}
                </span>
              </div>
            </div>
            
            {/* Header controls: Settings and Close */}
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              <button 
                onClick={() => setShowSettings(!showSettings)}
                style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer', padding: '3px' }}
                title="Configure Gemini API / Voice Language"
              >
                <Settings size={18} />
              </button>
              <button 
                onClick={() => setIsOpen(false)}
                style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer', padding: '3px' }}
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* SETTINGS DIALOG VIEW */}
          {showSettings ? (
            <form onSubmit={handleSaveSettings} style={{ display: 'flex', flexDirection: 'column', gap: '15px', padding: '20px', flexGrow: 1, backgroundColor: 'var(--background-color)' }}>
              <h4 style={{ fontSize: '15px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Sparkles size={16} color="var(--primary-color)" />
                <span>Configure AI Voice Settings</span>
              </h4>

              {/* API Key */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>
                  Google Gemini API Key (AIzaSy...)
                </label>
                <input 
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Paste free key from Google AI Studio"
                  style={{ padding: '8px 12px', border: '1.5px solid var(--card-border)', borderRadius: '6px', fontSize: '12px' }}
                />
              </div>

              {/* Voice Language select */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>
                  Choose Assistant Language Voice
                </label>
                <select 
                  value={activeVoiceLang}
                  onChange={(e) => handleVoiceLangChange(e.target.value)}
                  style={{ padding: '8px 12px', border: '1.5px solid var(--card-border)', borderRadius: '6px', fontSize: '12px' }}
                >
                  <option value="en-IN">English (India) / ఇంగ్లీష్</option>
                  <option value="te-IN">Telugu / తెలుగు</option>
                  <option value="hi-IN">Hindi / हिन्दी</option>
                </select>
              </div>

              {/* Speak output toggle */}
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontWeight: '600', cursor: 'pointer', marginTop: '10px' }}>
                <input 
                  type="checkbox" 
                  checked={voiceEnabled} 
                  onChange={(e) => setVoiceEnabled(e.target.checked)}
                  style={{ width: '16px', height: '16px' }}
                />
                <span>Auto-Speak answers aloud (TTS)</span>
              </label>

              <div style={{ display: 'flex', gap: '10px', marginTop: 'auto' }}>
                <button type="button" className="btn-outline" onClick={() => setShowSettings(false)} style={{ flex: 1, borderRadius: '6px' }}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" style={{ flex: 2, borderRadius: '6px' }}>
                  Save & Connect
                </button>
              </div>
            </form>
          ) : (
            /* MESSAGES CHAT AREA */
            <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1, overflow: 'hidden' }}>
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
                      
                      {/* Speaker repeat audio button */}
                      {msg.sender === 'bot' && msg.text !== 'Thinking...' && msg.text !== 'ఆలోచిస్తున్నాను...' && (
                        <button 
                          onClick={() => speak(msg.text)}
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
                          title="Read aloud again"
                        >
                          🔊 Play Voice Guide
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              {/* Quick topics select bar */}
              <div style={{ padding: '8px 12px', backgroundColor: 'rgba(226, 232, 240, 0.3)', borderTop: '1px solid var(--card-border)', overflowX: 'auto', display: 'flex', gap: '8px', whiteSpace: 'nowrap' }}>
                {PRESET_TOPICS.map((topic, index) => (
                  <button
                    key={index}
                    onClick={() => handleSendMessage(activeVoiceLang === 'te-IN' ? topic.titleTe : activeVoiceLang === 'hi-IN' ? topic.titleTe : topic.title)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '12px',
                      backgroundColor: 'white',
                      border: '1px solid var(--card-border)',
                      fontSize: '11px',
                      fontWeight: '600',
                      color: 'var(--text-color)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      minHeight: '28px'
                    }}
                  >
                    {activeVoiceLang === 'te-IN' ? topic.titleTe.split('?')[0] : activeVoiceLang === 'hi-IN' ? topic.titleTe.split('?')[0] : topic.title.split('?')[0]}
                  </button>
                ))}
              </div>

              {/* INPUT BAR WITH MIC BUTTON */}
              <div style={{ padding: '10px 15px', borderTop: '1px solid var(--card-border)', backgroundColor: 'var(--card-bg)', display: 'flex', gap: '8px', alignItems: 'center' }}>
                
                {/* Microhpne trigger */}
                <button
                  type="button"
                  onClick={toggleListening}
                  className="action-btn-circle"
                  style={{
                    backgroundColor: isListening ? '#EF4444' : 'rgba(30, 58, 138, 0.05)',
                    color: isListening ? 'white' : 'var(--primary-color)',
                    border: '1px solid var(--card-border)',
                    boxShadow: isListening ? '0 0 10px #EF4444' : 'none',
                    animation: isListening ? 'pulse 1.2s infinite' : 'none'
                  }}
                  title={isListening ? 'Stop Listening' : 'Speak using Microphone'}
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
                      ? (activeVoiceLang === 'te-IN' ? 'మాట్లాడండి (వినబడుతోంది)...' : activeVoiceLang === 'hi-IN' ? 'बोलिए (सुन रहा हूँ)...' : 'Listening, speak now...') 
                      : (activeVoiceLang === 'te-IN' ? 'ప్రశ్న అడగండి...' : activeVoiceLang === 'hi-IN' ? 'प्रश्न पूछें...' : 'Ask eligibility or rules...')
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
                
                {/* Speaker indicator toggle */}
                <button 
                  type="button"
                  className="action-btn-circle"
                  onClick={() => setVoiceEnabled(!voiceEnabled)}
                  style={{ color: voiceEnabled ? 'var(--secondary-color)' : 'var(--text-muted)' }}
                  title={voiceEnabled ? 'Mute voice responses' : 'Unmute voice responses'}
                >
                  {voiceEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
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

      {/* Floating Widget Button */}
      <button 
        className="mentor-floating-btn" 
        onClick={() => setIsOpen(!isOpen)}
        title={language === 'en' ? 'Open Voice Assistant' : 'డిజిటల్ సహాయకుడిని ఓపెన్ చేయండి'}
      >
        {isOpen ? <X size={26} /> : <MessageSquare size={26} />}
      </button>
    </div>
  );
}
