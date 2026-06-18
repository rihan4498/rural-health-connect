import React from 'react';
import { Wifi, WifiOff, Volume2, Globe } from 'lucide-react';
import { translations } from '../translations';

interface LowBandwidthToggleProps {
  lowBandwidth: boolean;
  setLowBandwidth: (val: boolean) => void;
  audioSpeak: boolean;
  setAudioSpeak: (val: boolean) => void;
  latencySimulated: boolean;
  setLatencySimulated: (val: boolean) => void;
  language: 'en' | 'hi';
  setLanguage: (val: 'en' | 'hi') => void;
}

export default function LowBandwidthToggle({
  lowBandwidth,
  setLowBandwidth,
  audioSpeak,
  setAudioSpeak,
  latencySimulated,
  setLatencySimulated,
  language,
  setLanguage
}: LowBandwidthToggleProps) {
  
  const t = translations[language];

  // Voice Assist Utility helper
  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const sentence = new SpeechSynthesisUtterance(text);
      if (language === 'hi') {
        sentence.lang = 'hi-IN';
      } else {
        sentence.lang = 'en-US';
      }
      sentence.rate = 0.95; // slightly slower for better understandability
      window.speechSynthesis.speak(sentence);
    }
  };

  const toggleBandwidth = () => {
    const nextState = !lowBandwidth;
    setLowBandwidth(nextState);
    if (audioSpeak) {
      speakText(nextState ? 
        (language === 'hi' ? "कम बैंडविड्थ नेटवर्क मोड सक्रिय। केवल पाठ लोड हो रहा है।" : "Low bandwidth network optimization active. Loading text only. Images and animations disabled.") : 
        (language === 'hi' ? "मानक नेटवर्क मोड सक्रिय। समृद्ध ग्राफिक्स सक्षम।" : "Standard network mode active. Rich layout graphics enabled.")
      );
    }
  };

  const toggleVoice = () => {
    const nextState = !audioSpeak;
    setAudioSpeak(nextState);
    if (nextState) {
      speakText(language === 'hi' ? "वॉयस गाइड मोड सक्रिय है। मैं निर्देशों को स्पष्ट रूप से बोलूंगा।" : "Voice Assist Mode Active. I will speak instructions clearly to help.");
    }
  };

  return (
    <div className="bg-slate-900 text-slate-100 py-2.5 px-4 rounded-xl flex flex-col md:flex-row items-center justify-between gap-3 text-xs border border-slate-800 shadow-md">
      <div className="flex items-center gap-2.5">
        <div className={`p-1.5 rounded-lg ${lowBandwidth ? 'bg-amber-500/15 text-amber-500' : 'bg-emerald-500/15 text-emerald-400'}`}>
          {lowBandwidth ? <WifiOff className="w-4 h-4" /> : <Wifi className="w-4 h-4" />}
        </div>
        <div>
          <div className="font-display font-bold flex items-center gap-1.5">
            {t.networkState}: {lowBandwidth ? (language === 'hi' ? 'अनुकूलित ग्रामीण 2G/3G' : 'Optimized Rural 2G/3G') : (language === 'hi' ? 'मानक 4G/ब्रॉडबैंड' : 'Standard 4G/Broadband')}
            {lowBandwidth && <span className="text-[10px] bg-amber-500/20 text-amber-300 px-1 rounded uppercase">{language === 'hi' ? '90% तेज' : '90% faster'}</span>}
          </div>
          <p className="text-slate-400 text-[10px]">{t.adjustControls}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {/* Language Switcher */}
        <button
          id="toggle-language"
          type="button"
          onClick={() => {
            const nextLang = language === 'en' ? 'hi' : 'en';
            setLanguage(nextLang);
            setTimeout(() => {
              if (audioSpeak) {
                speakText(nextLang === 'hi' ? "हिंदी भाषा सक्रिय की गई।" : "English language activated.");
              }
            }, 100);
          }}
          className="px-3 py-1.5 rounded-lg font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
        >
          <Globe className="w-3.5 h-3.5" />
          {language === 'en' ? 'हिन्दी (Hindi)' : 'English (अंग्रेज़ी)'}
        </button>

        {/* Low Bandwidth Selector */}
        <button
          id="toggle-low-bandwidth"
          onClick={toggleBandwidth}
          className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer flex items-center gap-1 ${
            lowBandwidth 
              ? 'bg-amber-500 text-slate-950 font-bold' 
              : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
          }`}
        >
          {lowBandwidth ? (language === 'hi' ? '⚡ 2G टेक्स्ट मोड (सक्रिय)' : '⚡ 2G Text Mode (Active)') : t.standardMode}
        </button>

        {/* Latency Simulator Selector */}
        <button
          id="toggle-latency"
          onClick={() => {
            const next = !latencySimulated;
            setLatencySimulated(next);
            if (audioSpeak) {
              speakText(next ? (language === 'hi' ? "नेटवर्क विलंब सिमुलेशन चालू" : "Network delay simulation on") : (language === 'hi' ? "नेटवर्क विलंब सिमुलेशन बंद" : "Network delay simulation off"));
            }
          }}
          className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
            latencySimulated 
              ? 'bg-sky-500 text-slate-950 font-bold' 
              : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
          }`}
        >
          {latencySimulated ? (language === 'hi' ? '⏳ 3000ms विलंब सक्रिय' : '⏳ 3000ms Delay On') : t.liveLatency}
        </button>

        {/* Audio Literacy Assistant Selector */}
        <button
          id="toggle-audio-guide"
          onClick={toggleVoice}
          className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
            audioSpeak 
              ? 'bg-emerald-500 text-slate-950 font-bold' 
              : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
          }`}
        >
          <Volume2 className="w-3.5 h-3.5" />
          {audioSpeak ? t.voiceGuideOn : t.speakUi}
        </button>
      </div>
    </div>
  );
}
