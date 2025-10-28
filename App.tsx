/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
// Fix for SpeechRecognition types
type SpeechRecognitionErrorCode = "no-speech" | "aborted" | "audio-capture" | "network" | "not-allowed" | "service-not-allowed" | "bad-grammar" | "language-not-supported";

interface SpeechRecognitionErrorEvent extends Event {
  readonly error: SpeechRecognitionErrorCode;
  readonly message: string;
}

interface SpeechRecognition extends EventTarget {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start(): void;
  stop(): void;
  onstart: () => void;
  onend: () => void;
  onerror: (event: SpeechRecognitionErrorEvent) => void;
  onresult: (event: any) => void;
}

// FIX: Add torch to MediaTrackCapabilities and MediaTrackConstraintSet
// to fix TypeScript errors for non-standard properties.
declare global {
  interface MediaTrackCapabilities {
    torch?: boolean;
  }

  interface MediaTrackConstraintSet {
    torch?: boolean;
  }

  interface Window {
    SpeechRecognition: { new (): SpeechRecognition };
    webkitSpeechRecognition: { new (): SpeechRecognition };
  }
}

import React, { useState, useRef, useEffect } from 'react';
import { Content } from '@google/genai';
import { Message, Source } from './types';
import { getJurvisResponse } from './services/geminiService';
import { MicIcon, StopIcon } from './components/icons';
import PasswordProtection from './components/PasswordProtection';

// Check for browser support for the Web Speech API
const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
const isSpeechSupported = !!SpeechRecognitionAPI;

// --- Helper Components defined inside App ---

const JurvisVisualizer: React.FC<{ status: string }> = ({ status }) => (
  <div className={`orb ${status}`}>
    <div className="orb-ring orb-ring-1"></div>
    <div className="orb-ring orb-ring-2"></div>
    <div className="orb-ring orb-ring-3"></div>
    <div className="orb-core"></div>
  </div>
);

const ConversationLog: React.FC<{ conversation: Message[] }> = ({ conversation }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [conversation]);

  return (
    <div ref={scrollRef} className="w-full max-w-2xl conversation-log">
      <div className="flex flex-col">
        {conversation.map((msg, index) => (
          <div key={index} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
            <div
              className={`message-bubble ${msg.role === 'user' ? 'user-message' : 'model-message'}`}
            >
              {msg.text}
            </div>
            {msg.sources && msg.sources.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2 mb-3 max-w-full justify-start">
                 <span className="text-xs text-jarvis-blue-light/70 mr-2">Sources:</span>
                {msg.sources.map((source, i) => (
                  <a
                    key={i}
                    href={source.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs bg-jarvis-gray-light hover:bg-jarvis-gray border border-jarvis-blue/30 px-2 py-1 rounded-md text-jarvis-blue-light/90 hover:text-jarvis-blue-light truncate transition-colors"
                    title={source.title}
                  >
                    {new URL(source.uri).hostname}
                  </a>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};


const ControlButton: React.FC<{ isListening: boolean; onClick: () => void }> = ({ isListening, onClick }) => (
  <button
    onClick={onClick}
    className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300
      ${isListening ? 'bg-red-500/80 hover:bg-red-500' : 'bg-jarvis-blue/80 hover:bg-jarvis-blue'}
      border-2 border-jarvis-blue-light/50 shadow-lg shadow-jarvis-blue/20 transform hover:scale-105`}
    aria-label={isListening ? 'Stop listening' : 'Start listening'}
  >
    {isListening ? (
      <StopIcon className="w-10 h-10 text-white" />
    ) : (
      <MicIcon className="w-10 h-10 text-white" />
    )}
  </button>
);


// --- Main App Component ---

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(
    sessionStorage.getItem('jurvis_authenticated') === 'true'
  );
  const [conversation, setConversation] = useState<Message[]>([]);
  const [history, setHistory] = useState<Content[]>([]);
  const [status, setStatus] = useState<'idle' | 'listening' | 'thinking' | 'speaking'>('idle');
  const [isListening, setIsListening] = useState(false);
  const [language, setLanguage] = useState<'en-US' | 'bn-IN'>('en-US');
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const videoTrackRef = useRef<MediaStreamTrack | null>(null);

  const initialMessages = {
    'en-US': "Greetings, Sir. I am Jurvis, your personal AI assistant. How may I be of service?",
    'bn-IN': "শুভেচ্ছা, স্যার। আমি জারভিস, আপনার ব্যক্তিগত এআই সহকারী। আমি কিভাবে আপনাকে সাহায্য করতে পারি?",
  };
  
  const handleAuthenticationSuccess = () => {
    sessionStorage.setItem('jurvis_authenticated', 'true');
    setIsAuthenticated(true);
  };

  useEffect(() => {
    if (!isAuthenticated) return;
    const initialMessage: Message = { role: 'model', text: initialMessages[language] };
    setConversation([initialMessage]);
    setHistory([{ role: 'model', parts: [{ text: initialMessage.text }] }]);
    speak(initialMessage.text);
  }, [language, isAuthenticated]);


  const speak = (text: string) => {
    if (!text || typeof window.speechSynthesis === 'undefined') {
      setStatus('idle');
      return;
    }
    // Clean the text for speech synthesis by removing common markdown characters
    const cleanedText = text.replace(/[*#_~[\]()]/g, '');

    window.speechSynthesis.cancel(); // Stop any previous speech
    setStatus('speaking');
    const utterance = new SpeechSynthesisUtterance(cleanedText);

    utterance.lang = language;
    utterance.pitch = 0.2;
    utterance.rate = 1;
    utterance.volume = 1;

    utterance.onend = () => {
      setStatus('idle');
    };
    utterance.onerror = (e) => {
      console.error("Speech synthesis error:", (e as SpeechSynthesisErrorEvent).error);
      setStatus('idle');
    };

    const setVoiceAndSpeak = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length === 0) {
        window.speechSynthesis.speak(utterance);
        return;
      }
      
      let langVoices = voices.filter(voice => voice.lang === language);
      if(langVoices.length === 0) {
        langVoices = voices.filter(voice => voice.lang.startsWith('en'));
      }
      if(langVoices.length === 0) {
        window.speechSynthesis.speak(utterance);
        return;
      }

      const priorityVoiceKeywords = ['Google US English', 'Microsoft David', 'Zarvox', 'Alex', 'Google UK English Male'];
      let selectedVoice: SpeechSynthesisVoice | null = null;

      for (const keyword of priorityVoiceKeywords) {
        const found = langVoices.find(v => v.name.includes(keyword));
        if (found) {
          selectedVoice = found;
          break;
        }
      }

      if (!selectedVoice) {
        selectedVoice = langVoices[0];
      }
      
      if(selectedVoice) {
        utterance.voice = selectedVoice;
      }
      window.speechSynthesis.speak(utterance);
    };

    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.onvoiceschanged = setVoiceAndSpeak;
    } else {
      setVoiceAndSpeak();
    }
  };

  const processCommand = async (text: string) => {
    const userMessage: Message = { role: 'user', text };
    setConversation(prev => [...prev, userMessage]);
    
    const currentUserContent: Content = { role: 'user', parts: [{ text }] };
    const currentHistory = [...history, currentUserContent];
    setHistory(currentHistory);
    setStatus('thinking');

    try {
      let response = await getJurvisResponse(currentHistory, language);
      let functionCalls = response.functionCalls;
      
      // Handle function calls if any
      if (functionCalls && functionCalls.length > 0) {
        const fc = functionCalls[0];
        let functionResponse: Content | null = null;
        
        if (fc.name === 'openWebsite' && fc.args.url) {
          const url = fc.args.url as string;
          const siteName = url.replace(/^(?:https?:\/\/)?(?:www\.)?/i, '').split('/')[0];
          const confirmationText = language === 'bn-IN' ? `অবশ্যই, স্যার। আপনার জন্য ${siteName} খুলছি।` : `Of course, Sir. Opening ${siteName} for you now.`;
          
          const modelMessage: Message = { role: 'model', text: confirmationText };
          setConversation(prev => [...prev, modelMessage]);
          setHistory(prev => [...prev, {role: 'model', parts: [{text: confirmationText}]}]);
          speak(confirmationText);
          window.open(url, '_blank');
          return; // End processing here
        }

        if (fc.name === 'vibrateDevice') {
          if ('vibrate' in navigator) {
            const duration = (fc.args.duration as number) || 500;
            navigator.vibrate(duration);
            const confirmationText = language === 'bn-IN' ? `আপনার আদেশ অনুযায়ী, স্যার।` : `As you wish, Sir. Vibrating now.`;
            
            const modelMessage: Message = { role: 'model', text: confirmationText };
            setConversation(prev => [...prev, modelMessage]);
            setHistory(prev => [...prev, {role: 'model', parts: [{text: confirmationText}]}]);
            speak(confirmationText);
          } else {
            const notSupportedText = language === 'bn-IN' ? `দুঃখিত, স্যার। আপনার ডিভাইসে ভাইব্রেশন সমর্থিত নয়।` : `My apologies, Sir. Your device does not support vibration.`;
            const modelMessage: Message = { role: 'model', text: notSupportedText };
            setConversation(prev => [...prev, modelMessage]);
            setHistory(prev => [...prev, {role: 'model', parts: [{text: notSupportedText}]}]);
            speak(notSupportedText);
          }
          return; // End processing here
        }

        if (fc.name === 'controlTorch') {
          const state = fc.args.state as boolean;
          const turnOn = async () => {
             if (videoTrackRef.current) {
                const alreadyOnText = language === 'bn-IN' ? `স্যার, টর্চ ইতিমধ্যেই অন আছে।` : `Sir, the torch is already on.`;
                const modelMessage: Message = { role: 'model', text: alreadyOnText };
                setConversation(prev => [...prev, modelMessage]);
                setHistory(prev => [...prev, {role: 'model', parts: [{text: alreadyOnText}]}]);
                speak(alreadyOnText);
                return;
              }

            try {
              const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
              const track = stream.getVideoTracks()[0];
              const capabilities = track.getCapabilities();

              if (!capabilities.torch) {
                const notSupportedText = language === 'bn-IN' ? `দুঃখিত, স্যার। আপনার ডিভাইসে টর্চ সমর্থিত নয়।` : `My apologies, Sir. Your device does not support the torch feature.`;
                const modelMessage: Message = { role: 'model', text: notSupportedText };
                setConversation(prev => [...prev, modelMessage]);
                setHistory(prev => [...prev, {role: 'model', parts: [{text: notSupportedText}]}]);
                speak(notSupportedText);
                track.stop();
                return;
              }

              await track.applyConstraints({ advanced: [{ torch: true }] });
              videoTrackRef.current = track;

              const confirmationText = language === 'bn-IN' ? `টর্চ অন করা হয়েছে, স্যার।` : `Torch is now on, Sir.`;
              const modelMessage: Message = { role: 'model', text: confirmationText };
              setConversation(prev => [...prev, modelMessage]);
              setHistory(prev => [...prev, {role: 'model', parts: [{text: confirmationText}]}]);
              speak(confirmationText);

            } catch (err) {
              console.error("Torch Error:", err);
              const errorText = language === 'bn-IN' ? `স্যার, টর্চ চালু করতে একটি সমস্যা হয়েছে। সম্ভবত ক্যামেরার অনুমতি দেওয়া হয়নি।` : `Sir, I encountered an issue activating the torch. It might be a permission issue.`;
              const modelMessage: Message = { role: 'model', text: errorText };
              setConversation(prev => [...prev, modelMessage]);
              setHistory(prev => [...prev, {role: 'model', parts: [{text: errorText}]}]);
              speak(errorText);
            }
          };

          const turnOff = async () => {
            if (videoTrackRef.current) {
              await videoTrackRef.current.applyConstraints({ advanced: [{ torch: false }] });
              videoTrackRef.current.stop();
              videoTrackRef.current = null;
              const confirmationText = language === 'bn-IN' ? `টর্চ বন্ধ করা হয়েছে, স্যার।` : `Torch is now off, Sir.`;
              const modelMessage: Message = { role: 'model', text: confirmationText };
              setConversation(prev => [...prev, modelMessage]);
              setHistory(prev => [...prev, {role: 'model', parts: [{text: confirmationText}]}]);
              speak(confirmationText);
            } else {
              const alreadyOffText = language === 'bn-IN' ? `স্যার, টর্চ ইতিমধ্যেই বন্ধ আছে।` : `Sir, the torch is already off.`;
              const modelMessage: Message = { role: 'model', text: alreadyOffText };
              setConversation(prev => [...prev, modelMessage]);
              setHistory(prev => [...prev, {role: 'model', parts: [{text: alreadyOffText}]}]);
              speak(alreadyOffText);
            }
          };

          if (state) {
            await turnOn();
          } else {
            await turnOff();
          }
          return; // End processing here
        }
        
        if (fc.name === 'getCurrentDateTime') {
            const now = new Date();
            const formattedDateTime = now.toLocaleString(language, {
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                hour: 'numeric', minute: 'numeric', hour12: true
            });
            functionResponse = {
                role: 'tool',
                parts: [{ functionResponse: { name: 'getCurrentDateTime', response: { dateTime: formattedDateTime } } }]
            };
        }

        if (functionResponse) {
             const historyWithToolCall = [...currentHistory, { role: 'model', parts: [{ functionCall: fc }] }, functionResponse];
             setHistory(historyWithToolCall);
             response = await getJurvisResponse(historyWithToolCall, language);
        } else {
           throw new Error(`Unrecognized function call: ${fc.name}`);
        }
      }

      // Process final text response
      const responseText = response.text;
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      const sources: Source[] = groundingChunks
          ?.map((chunk: any) => chunk.web)
          .filter(Boolean)
          .map((web: any) => ({ uri: web.uri, title: web.title }))
          .filter((source: Source, index: number, self: Source[]) => 
              self.findIndex(s => s.uri === source.uri) === index); // Deduplicate

      const modelMessage: Message = { role: 'model', text: responseText, sources };
      setConversation(prev => [...prev, modelMessage]);
      setHistory(prev => [...prev, {role: 'model', parts: [{text: responseText}]}]);
      speak(responseText);

    } catch (error) {
      console.error("Error processing command:", error);
      const errorMessage = language === 'bn-IN' ? "দুঃখিত, স্যার। আমি একটি সিস্টেম ত্রুটির সম্মুখীন হয়েছি। অনুগ্রহ করে আবার চেষ্টা করুন।" : "My apologies, Sir. I encountered a system anomaly. Please try again.";
      const modelMessage: Message = { role: 'model', text: errorMessage };
      setConversation(prev => [...prev, modelMessage]);
      setHistory(prev => [...prev, {role: 'model', parts: [{text: errorMessage}]}]);
      speak(errorMessage);
    }
  };
  
  const handleListen = () => {
    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      return;
    }

    if (!isSpeechSupported) {
      alert("Your browser does not support voice recognition.");
      return;
    }

    window.speechSynthesis.cancel(); // Stop any speaking when starting to listen
    const recognition = new SpeechRecognitionAPI();
    recognition.lang = language;
    recognition.interimResults = false;
    recognition.continuous = false; // Reverted to single utterance mode

    recognition.onstart = () => {
      setIsListening(true);
      setStatus('listening');
    };
    
    recognition.onend = () => {
      setIsListening(false);
      setStatus('idle');
      recognitionRef.current = null;
    };
    
    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error("Speech recognition error:", event.error);
    };

    recognition.onresult = (event) => {
      const finalTranscript = event.results[event.results.length - 1][0].transcript.trim().toLowerCase();
      
      if (finalTranscript) {
         processCommand(finalTranscript);
      }
    };

    recognition.start();
    recognitionRef.current = recognition;
  };

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.onend = null; // Prevent any lingering handlers
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
      if (videoTrackRef.current) {
        videoTrackRef.current.stop();
        videoTrackRef.current = null;
      }
      window.speechSynthesis.cancel();
    };
  }, []);

  if (!isAuthenticated) {
    return <PasswordProtection onSuccess={handleAuthenticationSuccess} />;
  }

  if (!isSpeechSupported) {
    return (
      <div className="h-screen bg-jarvis-gray-dark text-gray-200 flex flex-col items-center justify-center text-center p-4">
        <h1 className="text-3xl text-red-400 mb-4">Voice Recognition Not Supported</h1>
        <p className="max-w-md">My apologies, but this browser does not possess the necessary protocols for voice interaction. Please try a modern version of Chrome or Safari.</p>
      </div>
    );
  }

  return (
    <div className="h-screen bg-jarvis-gray-dark text-gray-200 flex flex-col font-sans overflow-hidden p-4">
      <header className="py-2 flex justify-center items-center px-8 relative z-10">
        <h1 className="text-5xl font-bold tracking-widest text-jarvis-blue-light">
          JURVIS
        </h1>
        <div className="absolute right-8 top-1/2 -translate-y-1/2">
            <button
                onClick={() => setLanguage(lang => lang === 'en-US' ? 'bn-IN' : 'en-US')}
                className="w-16 px-4 py-2 border border-jarvis-blue/50 rounded-lg text-jarvis-blue-light hover:bg-jarvis-blue/20 transition-colors font-sans"
            >
                {language === 'en-US' ? 'EN' : 'BN'}
            </button>
        </div>
      </header>

      <main className="w-full max-w-4xl mx-auto flex-grow flex flex-col items-center justify-end p-4 gap-8">
        <ConversationLog conversation={conversation} />
        <JurvisVisualizer status={status} />
        <div className="h-24"> {/* Spacer for button */}
          <ControlButton isListening={isListening} onClick={handleListen} />
        </div>
        <p className="text-sm text-gray-500 h-6">
          {status === 'listening' ? (language === 'bn-IN' ? 'শুনছি...' : 'Listening...') :
           status === 'thinking' ? (language === 'bn-IN' ? 'প্রসেস হচ্ছে...' : 'Processing...') :
           status === 'speaking' ? (language === 'bn-IN' ? 'বলছি...' : 'Speaking...') :
           (language === 'bn-IN' ? 'কমান্ডের জন্য প্রস্তুত।' : 'Ready for command.')}
        </p>
      </main>
    </div>
  );
};

export default App;