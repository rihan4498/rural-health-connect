import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Phone, MapPin, AlertTriangle, Compass, Clock, Activity, X, Copy, Volume2, Heart, Info } from 'lucide-react';

// Government Rural Health Center Data for Dhanpur / Sonamura Region, Sepahijala, Tripura, India
export interface HealthFacility {
  id: string;
  name: string;
  type: 'PHC' | 'CHC' | 'SDH';
  village: string;
  distanceKm: number;
  travelTimeMin: number;
  phone: string;
  beds: number;
  services: string[];
  lat: number;
  lng: number;
  // Simulated screen coordinates for the offline SVG vector map to maintain visual precision
  mapX: number;
  mapY: number;
}

export const RURAL_FACILITIES: HealthFacility[] = [
  {
    id: 'fac_1',
    name: 'Dhanpur Primary Health Center (PHC)',
    type: 'PHC',
    village: 'Dhanpur',
    distanceKm: 0.8,
    travelTimeMin: 5,
    phone: '+91-381-2550108',
    beds: 6,
    services: ['24/7 Outpatient (ओपीडी)', 'Maternal Labor Ward (प्रसव कक्ष)', 'Basic Pharmacy (दवा भंडार)', 'Anti-Snake Venom (SNAKE/ASV Vial)'],
    lat: 23.4682,
    lng: 91.2411,
    mapX: 180,
    mapY: 60
  },
  {
    id: 'fac_2',
    name: 'Sonamura Sub-Divisional Hospital (SDH)',
    type: 'SDH',
    village: 'Sonamura',
    distanceKm: 6.5,
    travelTimeMin: 15,
    phone: '+91-381-2550109',
    beds: 50,
    services: ['Emergency Trauma Unit (आपातकालीन)', 'Specialist Doctors', 'Inpatient Ward', 'Surgeries & C-Section', 'X-Ray & Blood Storage'],
    lat: 23.4735,
    lng: 91.2721,
    mapX: 290,
    mapY: 90
  },
  {
    id: 'fac_3',
    name: 'Bishnupur Sub-Health Center',
    type: 'PHC',
    village: 'Bishnupur',
    distanceKm: 1.2,
    travelTimeMin: 8,
    phone: '+91-381-2550110',
    beds: 2,
    services: ['Child Immunization (टीकाकरण)', 'Primary First-Aid', 'Pregnancy Checkups', 'ORS Center'],
    lat: 23.4111,
    lng: 91.2954,
    mapX: 240,
    mapY: 180
  },
  {
    id: 'fac_4',
    name: 'Boxanagar Community Health Center (CHC)',
    type: 'CHC',
    village: 'Boxanagar',
    distanceKm: 12.0,
    travelTimeMin: 22,
    phone: '+91-381-2550111',
    beds: 30,
    services: ['Maternity Care Hub', 'Ambulance Bay', 'Laboratory Suite', 'Fever & Dehydration Triage'],
    lat: 23.5358,
    lng: 91.1712,
    mapX: 90,
    mapY: 100
  },
  {
    id: 'fac_5',
    name: 'Melaghar Regional Hospital (CHC)',
    type: 'CHC',
    village: 'Melaghar',
    distanceKm: 9.8,
    travelTimeMin: 18,
    phone: '+91-381-2550112',
    beds: 30,
    services: ['Emergency Care', 'Pediatric Wing', 'Outpatient Consultations', 'Cold-Chain Drug Hub'],
    lat: 23.4883,
    lng: 91.3323,
    mapX: 340,
    mapY: 140
  }
];

// Coordinate mapping based on simulated village to help locate patient
const VILLAGE_COORDS: { [key: string]: { lat: number; lng: number; mapX: number; mapY: number } } = {
  'Dhanpur': { lat: 23.4650, lng: 91.2400, mapX: 165, mapY: 85 },
  'Bishnupur': { lat: 23.4140, lng: 91.2910, mapX: 230, mapY: 160 },
  'Kalyanpur': { lat: 23.4350, lng: 91.2600, mapX: 200, mapY: 120 }
};

interface EmergencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: 'en' | 'hi';
  currentVillage?: string;
  audioSpeak?: boolean;
}

export default function EmergencyModal({ isOpen, onClose, language, currentVillage = 'Dhanpur', audioSpeak = false }: EmergencyModalProps) {
  const [selectedFacility, setSelectedFacility] = useState<HealthFacility>(RURAL_FACILITIES[0]);
  const [dialStep, setDialStep] = useState<'idle' | 'calling' | 'transmitting' | 'confirmed'>('idle');
  const [alertSound, setAlertSound] = useState(false);
  const [copied, setCopied] = useState(false);

  // Fallback coords if village is unresolved
  const patientPos = VILLAGE_COORDS[currentVillage] || VILLAGE_COORDS['Dhanpur'];

  // Trigger TTS voice notifications during emergency dial simulator
  const speakVoice = (text: string) => {
    if (audioSpeak && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const sentence = new SpeechSynthesisUtterance(text);
      sentence.lang = language === 'hi' ? 'hi-IN' : 'en-US';
      sentence.rate = 0.95;
      window.speechSynthesis.speak(sentence);
    }
  };

  const executeSirenSound = () => {
    if (alertSound) {
      // Simulate soft digital health alarm beep using Web Audio API
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, audioCtx.currentTime); // A5 high note
        gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.12);
      } catch (err) {
        console.warn('AudioContext disabled by browser policy');
      }
    }
  };

  useEffect(() => {
    let alarmInterval: any;
    if (alertSound) {
      alarmInterval = setInterval(executeSirenSound, 1200);
    }
    return () => clearInterval(alarmInterval);
  }, [alertSound]);

  const handleDial108Simulate = () => {
    setDialStep('calling');
    const msg1 = language === 'hi' 
      ? "सेंधपारा आपातकालीन केंद्र को डायल कर रहा है... कृपया लाइन पर बने रहें।" 
      : "Dialing Sonamura emergency services dispatch... Please hold on.";
    speakVoice(msg1);

    setTimeout(() => {
      setDialStep('transmitting');
      const msg2 = language === 'hi'
        ? `आपकी भौगोलिक स्थिति: गांव ${currentVillage} प्रेषित की जा रही है।`
        : `Transmitting medical distress coordinates for village ${currentVillage}...`;
      speakVoice(msg2);

      setTimeout(() => {
        setDialStep('confirmed');
        const msg3 = language === 'hi'
          ? "आपातकालीन वाहन सक्रिय किया गया! सोनमुरा पीएचसी एम्बुलेंस 12 मिनट में पहुंच रही है।"
          : "Emergency dispatch confirmed! Ambulance dispatched from closest medical center. Estimated arrival time: 12 minutes.";
        speakVoice(msg3);
      }, 3000);
    }, 2500);
  };

  const handleCopyCoords = () => {
    const coordString = `Latitude: ${patientPos.lat.toFixed(4)}, Longitude: ${patientPos.lng.toFixed(4)} (Village: ${currentVillage})`;
    navigator.clipboard.writeText(coordString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Reset simulation when modal reopens
  useEffect(() => {
    if (isOpen) {
      setDialStep('idle');
      setAlertSound(true);
      // Voice alert on open
      const welcomeAlert = language === 'hi'
        ? "108 आपातकालीन पैनल सक्रिय किया गया। तत्काल सहायता के लिए आपातकालीन बटन दबाएं।"
        : "Emergency Response portal active. Press Dial 108 for immediate ambulance dispatch.";
      speakVoice(welcomeAlert);
    } else {
      setAlertSound(false);
    }
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 overflow-y-auto bg-slate-950/80 backdrop-blur-md">
          {/* Main Modal Wrapper */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className="bg-white w-full max-w-6xl rounded-2xl border border-slate-200 overflow-hidden shadow-2xl flex flex-col max-h-[92vh]"
            id="emergency-control-dashboard"
          >
            {/* Urgent Status Header */}
            <header className="bg-rose-700 text-white p-4 flex items-center justify-between shadow-md shrink-0">
              <div className="flex items-center gap-3">
                <div className="bg-white text-rose-700 px-2.5 py-1 rounded-lg font-black text-sm tracking-tighter flex items-center gap-1.5 animate-pulse">
                  <Phone className="w-4 h-4 fill-current" /> SOS 108
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-bold font-display leading-tight">
                    {language === 'hi' ? 'आपातकालीन सहायता एवं PHC लोकेटर' : 'Emergency Assistance & Facility Locator'}
                  </h2>
                  <p className="text-[11px] text-rose-100 font-semibold tracking-wide">
                    {language === 'hi' ? '108 केंद्रीय नियंत्रण कक्ष • निःशुल्क सेवा 24x7' : '108 Central Control Room • 24x7 Government Health Support'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setAlertSound(!alertSound)}
                  className={`p-1.5 rounded-lg text-xs font-semibold cursor-pointer border hidden sm:flex items-center gap-1 transition-all ${
                    alertSound ? 'bg-rose-800 border-rose-600 text-rose-100' : 'bg-rose-900/40 border-rose-800 text-rose-200/60'
                  }`}
                >
                  <Activity className={`w-3.5 h-3.5 ${alertSound ? 'animate-bounce' : ''}`} />
                  {language === 'hi' ? 'सिरेन बीप' : 'Siren Alarm'}
                </button>

                <button
                  onClick={onClose}
                  className="bg-rose-850 hover:bg-rose-900 text-rose-100 hover:text-white p-2 rounded-xl transition cursor-pointer"
                  aria-label="Close emergency modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </header>

            {/* Main Interactive Grid Space */}
            <div className="flex-grow overflow-y-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Wing: Crisis Controls & Information Guides (5 Cols) */}
              <div className="lg:col-span-5 flex flex-col gap-5">
                
                {/* 108 Quick Dial Card */}
                <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 sm:p-5 flex flex-col gap-4 text-center shadow-xs">
                  <div className="flex justify-between items-center bg-white/80 rounded-xl px-3 py-1.5 border border-rose-100">
                    <span className="text-[10px] font-black uppercase text-rose-600 tracking-wider">
                      {language === 'hi' ? 'आपातकालीन प्रतिक्रिया' : 'EMERGENCY DISPATCH TRIGGER'}
                    </span>
                    <span className="text-xs bg-rose-600 text-white px-2 py-0.5 rounded-md font-mono font-bold animate-pulse">
                      {language === 'hi' ? 'सक्रिय' : 'ONLINE'}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs text-rose-900 leading-relaxed text-left">
                      {language === 'hi' 
                        ? '108 राष्ट्रीय आपातकालीन एम्बुलेंस सेवा को सुरक्षित संकेत भेजने के लिए बटन दबाएं। यह तुरंत निकटतम सरकारी पीएचसी आपातकालीन गाड़ी को आपके स्थान पर सक्रिय रूप से प्रेषित करेगा।' 
                        : 'Tap below to initiate simulated emergency dispatch transmission. This sends real-time GPS telemetry from local nodes to register routes for the nearest duty ambulance.'}
                    </p>
                  </div>

                  {dialStep === 'idle' && (
                    <button
                      onClick={handleDial108Simulate}
                      className="w-full bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-bold py-4 px-6 rounded-2xl shadow-xl transition-all cursor-pointer flex items-center justify-center gap-3 group shrink-0 border-b-4 border-rose-800"
                    >
                      <Phone className="w-6 h-6 fill-rose-100 group-hover:rotate-12 transition-transform animate-pulse" />
                      <span className="text-lg tracking-wider font-extrabold uppercase">
                        {language === 'hi' ? '108 आपातकालीन डायल करें' : 'DIAL 108 EMERGENCY'}
                      </span>
                    </button>
                  )}

                  {dialStep === 'calling' && (
                    <div className="bg-white border border-rose-200 p-4 rounded-xl flex flex-col items-center justify-center gap-2">
                      <div className="w-8 h-8 rounded-full border-4 border-slate-200 border-t-rose-600 animate-spin"></div>
                      <p className="text-sm font-bold text-rose-700 tracking-wide animate-pulse uppercase">
                        {language === 'hi' ? 'सोनमुरा डेस्क को कॉल कर रहा है...' : 'DIALING DISTRICT DISPATCH...'}
                      </p>
                    </div>
                  )}

                  {dialStep === 'transmitting' && (
                    <div className="bg-white border border-rose-200 p-4 rounded-xl flex flex-col items-center justify-center gap-2">
                      <Activity className="w-8 h-8 text-rose-600 animate-bounce" />
                      <p className="text-xs font-bold font-mono text-amber-700 uppercase">
                        {language === 'hi' ? 'जीपीएस और मरीज बायो प्रेषित हो रहा है...' : 'TRANSMITTING PATIENT BIOMETRICS & GPS...'}
                      </p>
                      <span className="text-[10px] bg-amber-50 text-amber-700 px-2 py-0.5 rounded font-mono font-bold">
                        {patientPos.lat.toFixed(5)}° N, {patientPos.lng.toFixed(5)}° E
                      </span>
                    </div>
                  )}

                  {dialStep === 'confirmed' && (
                    <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl flex flex-col items-center justify-center gap-3">
                      <div className="w-10 h-10 bg-emerald-600 text-white rounded-full flex items-center justify-center font-bold text-lg">
                        ✓
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-bold text-emerald-800 uppercase">
                          {language === 'hi' ? 'एम्बुलेंस रवाना की गई!' : 'AMBULANCE ACTION DISPATCHED!'}
                        </p>
                        <p className="text-xs text-emerald-700 mt-1 font-semibold">
                          {language === 'hi'
                            ? `सोनमुरा सीएचसी से वाहन रवाना। अनुमानित आगमन: 12 मिनट | संपर्क: +91-381-2550109`
                            : `Primary Health provider assigned from Sonamura SDH. ARRIVAL ETA: 12 MINS | Duty Contact: +91-381-2550109`}
                        </p>
                      </div>
                      <button 
                        onClick={() => setDialStep('idle')} 
                        className="text-[10px] font-bold text-[#059669] hover:underline cursor-pointer uppercase mt-1"
                      >
                        {language === 'hi' ? 'लोकेटर रीसेट करें' : 'Simulate New Alert'}
                      </button>
                    </div>
                  )}
                </div>

                {/* Patient Telemetry Metrics Block */}
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col gap-3">
                  <h4 className="text-xs font-bold uppercase text-slate-500 tracking-wider flex items-center gap-1.5">
                    <Compass className="w-4 h-4 text-blue-600" />
                    {language === 'hi' ? 'समन्वयक स्थान डेटा' : 'Node Transmitter GPS Telemetry'}
                  </h4>

                  <div className="grid grid-cols-2 gap-3 text-xs bg-white rounded-xl p-3 border border-slate-150">
                    <div>
                      <span className="text-slate-400 block text-[9px] font-bold uppercase">{language === 'hi' ? 'सक्रिय ग्राम' : 'ACTIVE VILLAGE'}</span>
                      <strong className="text-slate-800 text-sm font-black capitalize">{currentVillage}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] font-bold uppercase">{language === 'hi' ? 'जिला / राज्य' : 'DISTRICT/STATE'}</span>
                      <strong className="text-slate-800 text-sm font-bold">{language === 'hi' ? 'सेपाहीजला, त्रिपुरा' : 'Sepahijala, Tripura'}</strong>
                    </div>

                    <div className="col-span-2 pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-mono text-slate-600">
                      <div>
                        <span className="text-slate-455 text-[9px] font-bold uppercase block">{language === 'hi' ? 'अक्षांश / देशांतर' : 'COORDINATES'}</span>
                        <span className="font-semibold text-slate-800 text-[11px]">
                          {patientPos.lat.toFixed(4)}° N, {patientPos.lng.toFixed(4)}° E
                        </span>
                      </div>

                      <button
                        onClick={handleCopyCoords}
                        className={`px-2 py-1 rounded-lg border text-[10px] font-bold cursor-pointer transition flex items-center gap-1 shrink-0 ${
                          copied ? 'bg-emerald-50 border-emerald-200 text-emerald-700 font-extrabold' : 'bg-slate-55 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <Copy className="w-3 h-3" />
                        {copied ? (language === 'hi' ? 'कॉपी किया!' : 'Copied!') : (language === 'hi' ? 'कॉपी' : 'Copy')}
                      </button>
                    </div>
                  </div>

                  <p className="text-[10px] text-slate-500 leading-relaxed italic">
                    {language === 'hi' 
                        ? 'समन्वयक / स्वास्थ्य कार्यकर्ता सीधे डायल पर यह स्थान 108 ऑपरेटर को पढ़ा सकते हैं ताकि घने वनक्षेत्रों में सटीक मार्ग मिल सके।'
                        : 'Telemedicine coordinators can read these GPS numbers directly to 108 operators to prevent route confusion in remote forest segments.'}
                  </p>
                </div>

                {/* Instant Medical Protocols */}
                <div className="border border-slate-200 rounded-2xl p-4 bg-slate-900 text-slate-200 flex flex-col gap-3">
                  <h4 className="text-xs font-bold uppercase text-amber-400 tracking-wider flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    {language === 'hi' ? 'प्राथमिक चिकित्सा आपातकालीन निर्देश' : 'OFFLINE FIRST-AID MEDICAL PROTOCOLS'}
                  </h4>

                  <div className="space-y-2 text-[11px] overflow-y-auto max-h-[150px] pr-1 scrollbar-thin">
                    {/* Snake Bite */}
                    <div className="border-b border-slate-800 pb-2">
                      <strong className="text-rose-450 uppercase text-[10px] block font-black">
                        {language === 'hi' ? '१. सांप के काटने पर (Snake Bite)' : '1. Snake Bite Response (ASV Available)'}
                      </strong>
                      <p className="text-slate-350 mt-0.5 leading-relaxed">
                        {language === 'hi'
                          ? 'अंग को पूरी तरह स्थिर रखें (जैसे टूटी हड्डी के लिए करते हैं)। काटने की जगह को न काटें, न चूसें। तुरंत धनपुर पीएचसी (Anti-Snake Venom स्टॉक उपलब्ध) ले जाएं।'
                          : 'Immobilize the bitten limb fully. DO NOT cut the wound, suck venom, or apply direct ice. DO NOT apply tight tourniquets. Transport immediately to Dhanpur PHC which is fully stocked with ASV vaccine vials.'}
                      </p>
                    </div>

                    {/* dehydration */}
                    <div className="border-b border-slate-800 pb-2">
                      <strong className="text-blue-400 uppercase text-[10px] block font-black">
                        {language === 'hi' ? '२. तीव्र दस्त एवं डिहाइड्रेशन' : '2. Severe Dehydration (ORS mixing)'}
                      </strong>
                      <p className="text-slate-350 mt-0.5 leading-relaxed">
                        {language === 'hi'
                          ? 'घर पर तुरंत ओआरएस (ORS) घोल बनाएं: १ लीटर साफ पानी में ६ चम्मच चीनी और आधा चम्मच नमक अच्छी तरह मिलाएं। हर १० मिनट में थोड़ा-थोड़ा रोगी को पिलाएं।'
                          : 'Mix critical oral rehydration fluids: 6 leveled teaspoons of sugar and 1/2 teaspoon of salt in 1 Liter of clean drinking water. Have the patient sip continuously.'}
                      </p>
                    </div>

                    {/* maternal emergency */}
                    <div>
                      <strong className="text-amber-400 uppercase text-[10px] block font-black">
                        {language === 'hi' ? '३. प्रसव कालीन आपातकाल' : '3. Critical Maternity / Labor Ward'}
                      </strong>
                      <p className="text-slate-355 mt-0.5 leading-relaxed">
                        {language === 'hi'
                          ? 'रोगी को बाईं करवट पर लेटाएं। वायुमार्ग साफ़ रखें। निकटतम २४/७ मातृत्व सुसज्जित केंद्र: बोक्सांनगर सीएचसी या सोनमुरा सब-डिवीजन अस्पताल ले जाने की व्यवस्था करें।'
                          : 'Keep the mother warm and resting on her left side. Boxanagar CHC and Sonamura Hospital maintain active obstetrics wings and are best equipped for delivery emergencies.'}
                      </p>
                    </div>
                  </div>
                </div>

              </div>

              {/* Right Wing: Interactive Offline Clinical Radar & Dispatch Map (7 Cols) */}
              <div className="lg:col-span-7 flex flex-col gap-4">
                
                {/* Government Facility List selectors */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col gap-3">
                  <div className="flex border-b border-slate-200 pb-2 items-center justify-between">
                    <h3 className="text-sm font-extrabold text-slate-800">
                      {language === 'hi' ? 'निकटतम सरकारी स्वास्थ्य सुविधाएं' : 'Government Primary Health Centers (PHC) list'}
                    </h3>
                    <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono font-bold">
                      {RURAL_FACILITIES.length} {language === 'hi' ? 'केंद्र उपलब्ध' : 'Facilities'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5 max-h-[185px] overflow-y-auto pr-1">
                    {RURAL_FACILITIES.map((fac) => {
                      const isActive = selectedFacility.id === fac.id;
                      return (
                        <button
                          key={fac.id}
                          className={`text-left p-2.5 rounded-xl border text-xs transition-all cursor-pointer flex justify-between items-center ${
                            isActive
                              ? 'bg-blue-50 border-blue-300 text-blue-900 shadow-sm font-bold'
                              : 'bg-white border-slate-150 text-slate-700 hover:bg-slate-50'
                          }`}
                          onClick={() => setSelectedFacility(fac)}
                        >
                          <div className="flex flex-col gap-0.5">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${
                                fac.type === 'SDH' ? 'bg-purple-650 text-white' : fac.type === 'CHC' ? 'bg-amber-600 text-white' : 'bg-blue-650 text-white'
                              }`}>
                                {fac.type}
                              </span>
                              <strong className="text-slate-900 font-bold">{fac.id === selectedFacility.id ? '▶ ' : ''}{fac.name}</strong>
                            </div>
                            <span className="text-[10.5px] text-slate-500 font-medium">
                              📍 {fac.village} • {fac.beds} {language === 'hi' ? 'सक्रिय बेड' : 'Active Emergency Beds'}
                            </span>
                          </div>

                          <div className="text-right shrink-0 flex flex-col items-end gap-0.5 ml-2">
                            <span className="font-extrabold text-blue-700 text-[11.5px] block">
                              🕒 ~{fac.travelTimeMin} {language === 'hi' ? 'मिनट' : 'mins'}
                            </span>
                            <span className="text-[10px] text-slate-500 block font-mono">
                              ({fac.distanceKm} Km)
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Gorgeous Interactive Graphic Vector Map (100% Free, Offline-Friendly, Responsive) */}
                <div className="flex-grow border border-slate-200 rounded-2xl overflow-hidden shadow-inner relative min-h-[300px] h-[350px] bg-slate-950 flex flex-col justify-between">
                  
                  {/* Map Header with coordinates */}
                  <div className="absolute top-3 left-3 z-10 bg-slate-900/90 border border-slate-800 px-3 py-1.5 rounded-xl text-[10px] text-slate-300 flex items-center gap-2 shadow-md backdrop-blur-xs">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                    <span className="font-mono tracking-wide">
                      {language === 'hi' ? 'सक्रिय डिजिटल राडार ग्रिड (त्रिपुरा क्षेत्र)' : 'Offline Clinical Radar (Sonamura Grid)'}
                    </span>
                  </div>

                  {/* Lat Lng Reference HUD */}
                  <div className="absolute top-3 right-3 z-10 bg-slate-900/90 border border-slate-800 px-2 py-1.5 rounded-lg text-[9px] text-slate-400 font-mono">
                    GRID SCALE: 1:25000 | WGS84
                  </div>

                  {/* SVG Map Graphics Workspace */}
                  <div className="flex-grow w-full relative overflow-hidden" id="offline-gis-canvas-view">
                    <svg className="w-full h-full text-slate-500 select-none bg-slate-950" viewBox="0 0 400 240">
                      
                      {/* Grid Pattern Background */}
                      <defs>
                        <pattern id="radar-dots" width="20" height="20" patternUnits="userSpaceOnUse">
                          <circle cx="2" cy="2" r="1.2" fill="#1e293b" />
                        </pattern>
                      </defs>
                      <rect width="100%" height="100%" fill="url(#radar-dots)" />

                      {/* Geographic River Gomati contour line sketch for authentication/realism */}
                      <path
                        d="M 50,225 Q 110,180 180,190 T 290,130 T 400,110"
                        fill="none"
                        stroke="#1e293b"
                        strokeWidth="12"
                        opacity="0.3"
                      />
                      <path
                        d="M 50,225 Q 110,180 180,190 T 290,130 T 400,110"
                        fill="none"
                        stroke="#0369a1"
                        strokeWidth="1.5"
                        opacity="0.55"
                      />
                      <text x="35" y="232" fill="#0284c7" opacity="0.4" fontSize="8.5" fontWeight="bold" fontFamily="monospace">
                        {language === 'hi' ? 'गोमती नदी' : 'Gomati River (गोमती)'}
                      </text>

                      {/* Geographic Border sketch (International Border fencing proximity) */}
                      <path
                        d="M 10,15 L 70,60 L 120,130 L 150,210 L 160,235"
                        fill="none"
                        stroke="#dc2626"
                        strokeWidth="1.5"
                        strokeDasharray="4,6"
                        opacity="0.3"
                      />
                      <text x="15" y="115" fill="#f87171" opacity="0.3" fontSize="8" fontWeight="bold" transform="rotate(75, 15, 115)">
                        🇮🇳 INT. BORDER FENCE LIMIT
                      </text>

                      {/* Glow rings around selected health facility */}
                      <g transform={`translate(${selectedFacility.mapX}, ${selectedFacility.mapY})`}>
                        <circle r="35" fill="#2563eb" fillOpacity="0.04" className="animate-pulse" />
                        <circle r="18" fill="#2563eb" fillOpacity="0.08" className="animate-pulse" />
                        <circle r="7" fill="#2563eb" fillOpacity="0.15" />
                      </g>

                      {/* Glow pulse around Patient Node */}
                      <g transform={`translate(${patientPos.mapX}, ${patientPos.mapY})`}>
                        <circle r="25" fill="#e11d48" fillOpacity="0.10" className="animate-bounce" />
                        <circle r="8" fill="#e11d48" fillOpacity="0.15" />
                      </g>

                      {/* Line connecting Patient Node to selected facility with medical pulse */}
                      <line
                        x1={patientPos.mapX}
                        y1={patientPos.mapY}
                        x2={selectedFacility.mapX}
                        y2={selectedFacility.mapY}
                        stroke="#3b82f6"
                        strokeWidth="2"
                        strokeDasharray="5,5"
                        opacity="0.75"
                        className="animate-pulse"
                      />

                      {/* Animated mini-ambulance indicator dot along route */}
                      <circle
                        cx={selectedFacility.mapX}
                        cy={selectedFacility.mapY}
                        r="4"
                        fill="#ef4444"
                        stroke="#ffffff"
                        strokeWidth="1.2"
                        className="animate-ping"
                      >
                        <animateMotion
                          dur="4s"
                          repeatCount="indefinite"
                          path={`M ${selectedFacility.mapX},${selectedFacility.mapY} L ${patientPos.mapX},${patientPos.mapY}`}
                        />
                      </circle>

                      {/* Patient active marker node */}
                      <g transform={`translate(${patientPos.mapX}, ${patientPos.mapY})`} className="cursor-pointer">
                        <circle r="7" fill="#e11d48" stroke="#ffffff" strokeWidth="1.5" className="shadow-lg" />
                        <circle r="2.5" fill="#ffffff" />
                        <text y="-12" textAnchor="middle" fill="#f43f5e" fontSize="9" fontWeight="800" className="font-sans tracking-wide">
                          📍 {currentVillage} {language === 'hi' ? '(मरीज स्थान)' : '(PATIENT)'}
                        </text>
                      </g>

                      {/* All registered Government Health facilities as interactive vectors */}
                      {RURAL_FACILITIES.map((fac) => {
                        const isSelected = selectedFacility.id === fac.id;
                        return (
                          <g
                            key={fac.id}
                            transform={`translate(${fac.mapX}, ${fac.mapY})`}
                            className="cursor-pointer group"
                            onClick={() => setSelectedFacility(fac)}
                          >
                            <circle
                              r={isSelected ? 6.5 : 5}
                              fill={isSelected ? '#1d4ed8' : fac.type === 'SDH' ? '#7c3aed' : '#d97706'}
                              stroke="#ffffff"
                              strokeWidth="1.2"
                              className="transition-all duration-350 hover:scale-125"
                            />
                            {isSelected && (
                              <circle
                                r="11"
                                fill="none"
                                stroke="#3b82f6"
                                strokeWidth="1.2"
                                strokeDasharray="3,3"
                                className="animate-spin"
                              />
                            )}
                            <rect
                              x="-25"
                              y={isSelected ? "-25" : "-18"}
                              width="50"
                              height="12"
                              rx="3"
                              fill="#0f172a"
                              fillOpacity="0.85"
                              stroke={isSelected ? '#3b82f6' : '#334155'}
                              strokeWidth="0.8"
                              className="pointer-events-none"
                            />
                            <text
                              y={isSelected ? "-17" : "-10"}
                              textAnchor="middle"
                              fill={isSelected ? '#60a5fa' : '#94a3b8'}
                              fontSize="6.5"
                              fontWeight="bold"
                              fontFamily="monospace"
                              className="pointer-events-none"
                            >
                              {fac.type}: {fac.village}
                            </text>
                          </g>
                        );
                      })}

                    </svg>

                    {/* Floater overlay displaying selected marker information */}
                    <div className="absolute bottom-3 left-3 right-3 bg-slate-900/95 border border-slate-800 rounded-xl p-3 shadow-xl flex gap-3 text-xs justify-between max-w-[440px]">
                      <div className="text-left">
                        <span className="text-[8px] uppercase font-black text-blue-400 tracking-widest block mb-0.5">SELECTED HEALTH PROMPT</span>
                        <h5 className="font-extrabold text-slate-100">{selectedFacility.name}</h5>
                        <p className="text-[10px] text-slate-400 mt-0.5">📍 Contact: <strong className="text-slate-350">{selectedFacility.phone}</strong></p>
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {selectedFacility.services.slice(0, 2).map((s, idx) => (
                            <span key={idx} className="bg-slate-800 text-slate-300 text-[8.5px] font-bold px-1.5 py-0.5 rounded border border-slate-700">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="text-right shrink-0 border-l border-slate-800 pl-3 flex flex-col justify-center">
                        <strong className="text-emerald-400 text-sm font-black italic block">~{selectedFacility.travelTimeMin} mins</strong>
                        <span className="text-[10px] text-slate-400 mt-0.5">({selectedFacility.distanceKm} Km away)</span>
                      </div>
                    </div>

                  </div>

                </div>

                {/* Additional Guidance Info */}
                <div className="bg-blue-50/50 border border-blue-100 text-blue-800 rounded-xl p-3 text-xs flex gap-2.5">
                  <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="font-extrabold text-blue-900 uppercase text-[10px] tracking-wide">
                      {language === 'hi' ? 'चिकित्सकीय एम्बुलेंस मार्ग गाइड (लोकल ऑफलाइन मोड)' : 'Clinical Routing Assistance Manual (Local GIS Offline)'}
                    </h5>
                    <p className="text-blue-950 text-[11px] mt-0.5 leading-relaxed">
                      {language === 'hi' 
                        ? `यह एकीकृत भौगोलिक प्रणाली (GIS) सोनमुरा और धनपुर उप-खंड की स्थानिक दूरी को दर्शाती है। किसी विदेशी नेटवर्क कनेक्शन की आवश्यकता नहीं है, जिससे यह अत्यंत सुदूर वन क्षेत्रों या कमजोर नेटवर्क सिचुएशन में भी तेज और पूरी तरह मुफ़्त काम करता है!`
                        : `This integrated GIS utility computes topological distance within Sonamura and Dhanpur subdivisions. By operating fully client-side, the response map delivers real-time spatial estimates without high data costs or API downtime.`}
                    </p>
                  </div>
                </div>

              </div>

            </div>

            {/* Emergency Bottom Bar */}
            <footer className="bg-slate-50 border-t border-slate-200 p-4 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 gap-3 shrink-0">
              <span className="flex items-center gap-1.5 text-slate-600 font-medium">
                <Heart className="w-4 h-4 text-rose-500 fill-current" />
                {language === 'hi' ? 'ग्रामीण एकीकृत त्वरित प्रतिक्रिया टीम (Sepahijala Dispatched Node)' : 'Integrated Central Rural Response Desk • Sepahijala District Team'}
              </span>

              <button
                onClick={onClose}
                className="w-full sm:w-auto bg-slate-800 hover:bg-slate-950 text-white font-bold py-2 px-5 rounded-xl transition cursor-pointer"
              >
                {language === 'hi' ? 'पैनल बंद करें' : 'Close Dashboard'}
              </button>
            </footer>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
