// Modular Voice Service Layer (Production-ready placeholder for external Speech API integrations)
// Supports Web Speech API client side, with placeholders for Azure, Google Cloud, and ElevenLabs.

let recognitionInstance = null;

export const voiceService = {
  // ─────────────────────────────────────────────
  // 1. Text-To-Speech (Speech Synthesis)
  // ─────────────────────────────────────────────
  speak: (text, langCode = 'en-IN', gender = 'female', options = {}) => {
    return new Promise((resolve, reject) => {
      if (!('speechSynthesis' in window)) {
        reject(new Error('Speech synthesis not supported in this browser.'));
        return;
      }

      // Stop any active speech before starting new sentence
      window.speechSynthesis.cancel();

      // Clean markdown characters from text to prevent spelling glitches
      const cleanText = text
        .replace(/[#*`_]/g, '')
        .replace(/-\s+/g, '')
        .replace(/:\s+/g, ', ')
        .trim();

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = langCode;
      utterance.pitch = options.pitch !== undefined ? options.pitch : 1.0;
      utterance.rate = options.rate !== undefined ? options.rate : 0.92; // slightly slower for senior accessibility

      // Resolve voice profiles based on gender requested (Friendly Male vs Female Guide)
      const voices = window.speechSynthesis.getVoices();
      
      // Filter voices by language code
      const languageMatchList = voices.filter(v => 
        v.lang.toLowerCase().replace('_', '-').startsWith(langCode.toLowerCase().split('-')[0])
      );

      if (languageMatchList.length > 0) {
        // Attempt to find voice gender matching the query
        const isMaleTarget = gender.toLowerCase() === 'male';
        const genderMatch = languageMatchList.find(v => {
          const name = v.name.toLowerCase();
          const isMale = name.includes('male') || name.includes('david') || name.includes('mark') || 
                         name.includes('ravi') || name.includes('hemant') || name.includes('george') || 
                         name.includes('harish') || name.includes('kumar');
          return isMaleTarget ? isMale : !isMale;
        });

        utterance.voice = genderMatch || languageMatchList[0];
      }

      utterance.onend = () => {
        resolve();
      };

      utterance.onerror = (err) => {
        reject(err);
      };

      window.speechSynthesis.speak(utterance);
    });
  },

  stopSpeaking: () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  },

  // ─────────────────────────────────────────────
  // 2. Speech-To-Text (Speech Recognition)
  // ─────────────────────────────────────────────
  startListening: (langCode = 'en-IN', onResult, onError, onEnd) => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      if (onError) onError(new Error('Speech recognition not supported in this browser. Use Chrome.'));
      return null;
    }

    if (recognitionInstance) {
      try {
        recognitionInstance.stop();
      } catch (e) {}
    }

    const rec = new SpeechRecognition();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = langCode;

    rec.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      if (onResult) onResult(transcript);
    };

    rec.onerror = (event) => {
      if (onError) onError(event);
    };

    rec.onend = () => {
      if (onEnd) onEnd();
    };

    rec.start();
    recognitionInstance = rec;
    return rec;
  },

  stopListening: () => {
    if (recognitionInstance) {
      try {
        recognitionInstance.stop();
      } catch (e) {}
      recognitionInstance = null;
    }
  },

  // ─────────────────────────────────────────────
  // 3. ELEVENLABS / AZURE / GOOGLE CLOUD INTEGRATION PLACEHOLDERS
  // ─────────────────────────────────────────────
  // Allows seamlessly switching Web Speech for professional APIs
  elevenLabsSpeak: async (text, apiKey, voiceId = '21m00Tcm4TlvDq8ikWAM') => {
    // Placeholder API request structure
    console.log('[API Call Placeholder] Sending to ElevenLabs:', text);
    /*
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ text, model_id: 'eleven_monolingual_v1' })
    });
    const audioBlob = await response.blob();
    const audioUrl = URL.createObjectURL(audioBlob);
    const audio = new Audio(audioUrl);
    audio.play();
    */
    return Promise.resolve();
  },

  azureSpeechToText: async (audioBlob, subscriptionKey, region) => {
    console.log('[API Call Placeholder] Sending audio block to Azure Cognitive Services STT');
    return Promise.resolve('Mock text transcript from Azure');
  }
};
