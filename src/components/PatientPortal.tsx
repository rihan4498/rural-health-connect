import React, { useState } from 'react';
import { Mail, Clock, Send, Upload, FileText, CheckCircle2, ChevronRight, User, Phone, MapPin, Loader2, Play, Volume2, AlertTriangle, ShieldCheck, Languages, Check, Eye, Video } from 'lucide-react';
import { Consultation, User as UserType, Prescription, AdherenceLog } from '../types';
import { translations } from '../translations';
import VideoCallModal from './VideoCallModal';
import PatientAdherenceDashboard from './PatientAdherenceDashboard';

interface PatientPortalProps {
  currentUser: UserType;
  consultations: Consultation[];
  prescriptions: Prescription[];
  adherenceLogs: AdherenceLog[];
  refreshData: () => void;
  lowBandwidth: boolean;
  audioSpeak: boolean;
  simulateRequest: <T>(apiCall: () => Promise<T>) => Promise<T>;
  language: 'en' | 'hi';
}

export default function PatientPortal({
  currentUser,
  consultations,
  prescriptions,
  adherenceLogs,
  refreshData,
  lowBandwidth,
  audioSpeak,
  simulateRequest,
  language
}: PatientPortalProps) {
  
  const t = translations[language];
  
  const getSymptomEmoji = (idx: number) => {
    switch (idx) {
      case 0: return "🤒";
      case 1: return "🗣️";
      case 2: return "🤢";
      case 3: return "🤰";
      default: return "🩺";
    }
  };

  const [symptoms, setSymptoms] = useState('');
  const [selectedAttachment, setSelectedAttachment] = useState<{name: string, data: string} | null>(null);
  const [uploadingReport, setUploadingReport] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTicketId, setActiveTicketId] = useState<string | null>(null);
  const [chatMessage, setChatMessage] = useState('');
  const [isSendingMsg, setIsSendingMsg] = useState(false);

  // Translation state
  const [translatedTexts, setTranslatedTexts] = useState<{[key: string]: string}>({});
  const [translatingIds, setTranslatingIds] = useState<{[key: string]: boolean}>({});
  const [selectedLangs, setSelectedLangs] = useState<{[key: string]: string}>({});

  // Pill intake logging spinner state
  const [loggingIntakeSlot, setLoggingIntakeSlot] = useState<string | null>(null);
  
  // Interactive live video session state
  const [isVideoCallOpen, setIsVideoCallOpen] = useState(false);

  const myTickets = consultations.filter(c => c.patientId === currentUser.id);
  const selectedTicket = consultations.find(c => c.id === activeTicketId) || myTickets[0];

  // Voice assist utility
  const speakText = (text: string) => {
    if (audioSpeak && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const sentence = new SpeechSynthesisUtterance(text);
      sentence.rate = 0.95;
      if (language === 'hi') {
        sentence.lang = 'hi-IN';
      } else {
        sentence.lang = 'en-US';
      }
      window.speechSynthesis.speak(sentence);
    }
  };

  // Active translations trigger
  const handleTranslate = async (id: string, textToTranslate: string, targetLangCode: string) => {
    setSelectedLangs(prev => ({ ...prev, [id]: targetLangCode }));
    if (!targetLangCode || targetLangCode === 'English') {
      setTranslatedTexts(prev => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
      return;
    }

    setTranslatingIds(prev => ({ ...prev, [id]: true }));
    try {
      await simulateRequest(async () => {
        const res = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: textToTranslate,
            targetLanguage: targetLangCode
          })
        });
        if (res.ok) {
          const data = await res.json();
          setTranslatedTexts(prev => ({ ...prev, [id]: data.translatedText }));
          speakText(targetLangCode === 'Hindi' ? "अनुवाद पूरा हुआ।" : `Translation finished into ${targetLangCode}.`);
        }
      });
    } catch (e) {
      console.error("Translation failed: ", e);
    } finally {
      setTranslatingIds(prev => ({ ...prev, [id]: false }));
    }
  };

  // Toggle compliance checker
  const handleTogglePillCheck = async (prescriptionId: string, medicineName: string, slot: 'Morning' | 'Noon' | 'Night', currentStatus: boolean) => {
    const slotKey = `${prescriptionId}-${medicineName}-${slot}`;
    setLoggingIntakeSlot(slotKey);
    
    try {
      await simulateRequest(async () => {
        const res = await fetch("/api/adherence", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prescriptionId,
            patientId: currentUser.id,
            medicineName,
            taken: !currentStatus,
            timeSlot: slot
          })
        });

        if (res.ok) {
          refreshData();
          speakText(
            language === 'hi' 
              ? `दवा की खुराक को ${!currentStatus ? 'लिया गया' : 'नहीं लिया गया'} के रूप में चिह्नित किया गया।`
              : `Pill dose marked ${!currentStatus ? 'taken' : 'not taken'}.`
          );
        }
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoggingIntakeSlot(null);
    }
  };

  // Premade symptoms templates to assist low input/literacy levels
  const presetSymptoms = language === 'hi' ? [
    { title: "अचानक तेज बुखार और कंपकंपी", desc: "शरीर में कंपकंपी और थकान के साथ गर्म/ठंडा महसूस होना।" },
    { title: "लगातार खांसी (2 सप्ताह से अधिक)", desc: "गले में सूखापन, रात में खांसी या बलगम में खून के धब्बे आना।" },
    { title: "पेट दर्द और तीव्र दस्त", desc: "ढीले दस्त लगना, पेट में तेज ऐंठन होना या बार-बार उल्टी आना।" },
    { title: "गर्भावस्था की नियमित जांच", desc: "सामान्य स्वास्थ्य संबंधी प्रश्न, आयरन की दवाएं, प्रसव पूर्व स्वास्थ्य जांच।" }
  ] : [
    { title: "Sudden High Fever & Chills", desc: "Alternating hot/cold with body shivering and fatigue." },
    { title: "Chronic Cough (> 2 weeks)", desc: "Dry throat cough, cough at night or blood flecks." },
    { title: "Stomach Ache & Diarrhea", desc: "Loose motions, severe abdominal cramps or vomiting." },
    { title: "Pregnancy Routine Checkup", desc: "General health query, iron supplements, prenatal tracker." }
  ];

  // Handle Mock File selection & conversion to Base64
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadingReport(true);
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedAttachment({
          name: file.name,
          data: reader.result as string
        });
        setUploadingReport(false);
        speakText(language === 'hi' ? "चिकित्सा रिपोर्ट सफलतापूर्वक लोड हो गई।" : "Medical report loaded successfully.");
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit Patient Ticket
  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptoms.trim()) {
      speakText("Please input symptoms first.");
      return;
    }

    setIsSubmitting(true);
    speakText("Submitting diagnosis symptoms for remote artificial intelligence medical triage.");

    try {
      await simulateRequest(async () => {
        const payload = {
          patientId: currentUser.id,
          symptoms: symptoms,
          attachments: selectedAttachment ? [{
            name: selectedAttachment.name,
            type: "image/jpeg",
            size: "Mocked (Base64)",
            base64Data: selectedAttachment.data
          }] : []
        };

        const res = await fetch("/api/consultations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

        if (!res.ok) throw new Error("API Failure");
        
        const data = await res.json() as Consultation;
        setSymptoms('');
        setSelectedAttachment(null);
        refreshData();
        setActiveTicketId(data.id);
        speakText("Symptom sheet registered! Doctor queue updated, artificial intelligence response received.");
      });
    } catch (err) {
      console.error(err);
      speakText("Failed to submit symptoms due to network issues. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Send message in existing chat
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim() || !selectedTicket) return;

    setIsSendingMsg(true);
    try {
      await simulateRequest(async () => {
        const res = await fetch(`/api/consultations/${selectedTicket.id}/messages`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sender: "patient",
            senderName: currentUser.name,
            text: chatMessage
          })
        });

        if (res.ok) {
          setChatMessage('');
          refreshData();
          speakText("Message delivered.");
        }
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsSendingMsg(false);
    }
  };

  // Quick symptom autocomplete triggers
  const applyPreset = (preset: typeof presetSymptoms[0]) => {
    setSymptoms(prev => prev ? prev + "\n" + preset.desc : preset.desc);
    speakText(language === 'hi' 
      ? `सफल चयन: ${preset.title}। विवरण: ${preset.desc}`
      : `Selected: ${preset.title}. Description: ${preset.desc}`
    );
  };

  // Return background intensity based on priority
  const getUrgencyBadge = (level: string) => {
    switch (level) {
      case 'High':
        return 'bg-red-500/10 text-red-500 border-red-500/20';
      case 'Medium':
        return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      default:
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

      {/* VILLAGER TRUST-STABILITY & QUICK AUDIO HUD BANNER */}
      <div className="lg:col-span-12 bg-indigo-950/20 border border-indigo-500/20 rounded-3xl p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center text-xl shrink-0">
            🏥
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                {language === 'hi' ? 'सुरक्षित ग्रामीण डेटा-सिंक लाइव' : 'SECURE RURAL DATA-SYNC LIVE'}
              </span>
              <span className="text-slate-400 text-xs hidden sm:inline">•</span>
              <span className="text-xs text-indigo-305 font-semibold">Bishnupur Hub</span>
            </div>
            <h3 className="font-display font-extrabold text-slate-100 text-sm mt-1">
              {language === 'hi' 
                ? 'आपका स्वास्थ्य रिकॉर्ड सुरक्षित है और आपकी आशा कार्यकर्ता (Meena Das) एवं डॉक्टरों द्वारा देखा जा रहा है।' 
                : 'Your medical records are synchronized and monitored by Sunita (Asha worker) & clinic doctors.'}
            </h3>
          </div>
        </div>

        {/* Quick Voice Prompt banner aid */}
        <div className="flex items-center gap-2.5 max-md:w-full max-md:border-t max-md:border-indigo-500/10 max-md:pt-3">
          <button
            type="button"
            onClick={() => speakText(language === 'hi' 
              ? `स्वागत है ${currentUser.name || 'मरीज'}। यह आपका कम-डेटा ग्रामीण स्वास्थ्य पोर्टल है। दवाएं समय पर लें और किसी भी तकलीफ के लिए नीचे लक्षण भेजें।`
              : `Welcome ${currentUser.name || 'patient'}. This is your offline-friendly rural medicine portal. Mark daily pills and submit symptoms below.`
            )}
            className="w-full md:w-auto bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-800 text-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-xs whitespace-nowrap"
          >
            <Volume2 className="w-4 h-4 text-emerald-400" />
            <span>{language === 'hi' ? '🔊 निर्देश सुनें' : '🔊 Listen Instructions'}</span>
          </button>
        </div>
      </div>
      
      {/* Patient Meta and Intake Form (Left Side Panels) */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        
        {/* Patient Identity Profile Column */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-slate-800 flex items-center justify-center font-display text-lg font-bold text-slate-350 border border-slate-700">
              {currentUser.name.split(' ').map(n=>n[0]).join('')}
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-slate-100 flex items-center gap-2">
                {currentUser.name} 
                <span className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full uppercase tracking-wider font-sans">
                  {language === 'hi' ? 'मरीज' : 'Patient'}
                </span>
              </h2>
              <div className="text-slate-400 text-xs mt-1 space-y-1">
                <div className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-slate-500" /> {currentUser.phone}</div>
                <div className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-slate-500" /> {language === 'hi' ? `गांव: ${currentUser.village || 'धनपुर'}` : `Village: ${currentUser.village || 'Dhanpur'}`}</div>
                <div className="text-slate-500 font-medium">
                  {language === 'hi' ? `उम्र: ${currentUser.age || 45} वर्ष • लिंग: ${currentUser.gender === 'Male' ? 'पुरुष' : currentUser.gender === 'Female' ? 'महिला' : 'अन्य'}` : `Age: ${currentUser.age || 45} yrs • Gender: ${currentUser.gender || 'Male'}`}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* New Consultation Request Form */}
        <div id="booking-panel" className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-slate-100 text-base">{t.symptomSheetTitle}</h3>
            <button 
              type="button"
              onClick={() => speakText(language === 'hi' ? "लक्षण रिपोर्ट पंजीकरण। नीचे अपने लक्षण लिखें या सहायता प्रीसेट पर टैप करें।" : "Symptom report registration. Write your symptoms below or tap helper presets.")}
              className="p-1 text-slate-400 hover:text-slate-200"
              title="Voice Assist Prompt"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmitTicket} className="space-y-4">
            <div>
              <label className="block text-slate-300 text-xs font-semibold mb-1.5 uppercase tracking-wider">
                {t.orEnterCustom}
              </label>
              
              {/* Presets - Invaluable for low-bandwidth, low typing limits */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                {presetSymptoms.map((preset, idx) => {
                  const emojis = ["🤒", "🗣️", "🤢", "🤰"];
                  const colors = [
                    "border-red-500/20 hover:border-red-500/70 bg-red-950/20",
                    "border-sky-500/20 hover:border-sky-500/70 bg-sky-950/20",
                    "border-emerald-500/20 hover:border-emerald-500/70 bg-emerald-950/20",
                    "border-pink-500/20 hover:border-pink-500/70 bg-pink-950/20"
                  ];
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      className={`p-3.5 text-left rounded-2xl border transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex items-center gap-3 shadow-xs ${colors[idx] || 'border-slate-800 bg-slate-950'}`}
                    >
                      <span className="text-2xl filter drop-shadow-sm shrink-0">{getSymptomEmoji(idx)}</span>
                      <div className="flex-grow min-w-0">
                        <div className="font-bold text-slate-105 text-xs tracking-tight leading-snug truncate">
                          {preset.title}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-1 leading-normal font-medium">
                          {preset.desc}
                        </div>
                      </div>
                      <Play className="w-3.5 h-3.5 text-slate-400 shrink-0 self-center" />
                    </button>
                  );
                })}
              </div>

              <textarea
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder={t.describeSymptomsPlaceholder}
                rows={4}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-100 text-sm focus:outline-none focus:border-slate-700"
              />
            </div>

            {/* Document/Image attachment mimicking (for medical reports and pills pictures) */}
            <div className="border border-dashed border-slate-800 bg-slate-950/40 rounded-xl p-3 text-center">
              <input
                type="file"
                id="file-upload"
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />
              <label 
                htmlFor="file-upload" 
                className="text-xs text-slate-400 hover:text-slate-250 cursor-pointer flex flex-col items-center gap-1 min-h-12 justify-center"
              >
                {uploadingReport ? (
                  <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                ) : selectedAttachment ? (
                  <div className="text-emerald-400 flex items-center gap-1 font-semibold text-[11px]">
                    <CheckCircle2 className="w-4 h-4" /> {language === 'hi' ? 'रिपोर्ट जोड़ी गई:' : 'Reports Added:'} {selectedAttachment.name.slice(0, 18)}...
                  </div>
                ) : (
                  <>
                    <Upload className="w-4 h-4 text-slate-500" />
                    <span>{language === 'hi' ? 'चिकित्सा रिपोर्ट / नुस्खा तस्वीर अपलोड करें' : 'Upload Medical Reports / Prescription Photo'}</span>
                    <span className="text-[10px] text-slate-600 block">{language === 'hi' ? 'कनेक्शन गति के लिए कैमरे की तस्वीरें अत्यधिक संकुचित की जाएंगी' : 'Camera photos will be highly compressed for low-bandwidth'}</span>
                  </>
                )}
              </label>
            </div>

            {/* In 2G optimized modes, let's inform user */}
            {lowBandwidth && (
              <div className="text-[10px] text-amber-400 bg-amber-500/10 p-2.5 rounded border border-amber-500/10">
                {t.lowBandwidthInputTip}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-slate-100 text-slate-950 font-display font-extrabold hover:bg-slate-200 transition py-3 rounded-xl shadow-sm text-sm disabled:opacity-40 flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {isSubmitting ? t.submittingSymptom : t.submitSymptomsBtn}
            </button>
          </form>
        </div>
      </div>

      {/* Ticket history list AND consultation details chat area (Right Side Panels) */}
      <div className="lg:col-span-7 flex flex-col gap-6">
        
        {/* Consultation list and selection for this user */}
        <div id="tickets-history" className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
          <h3 className="font-display font-bold text-slate-100 text-base mb-3">{t.yourConsultHistory}</h3>
          
          {myTickets.length === 0 ? (
            <p className="text-slate-500 text-sm py-4 text-center">{language === 'hi' ? 'कोई सक्रिय चिकित्सा पंजीकरण नहीं। बायीं तरफ एक नया टिकट बनाएं।' : 'No active medical registrations. Create one on the left.'}</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {myTickets.map((ticket) => {
                const isActive = selectedTicket?.id === ticket.id;
                return (
                  <button
                    key={ticket.id}
                    onClick={() => {
                      setActiveTicketId(ticket.id);
                      speakText(
                        language === 'hi'
                          ? `${ticket.symptoms.slice(0, 30)} के लिए टिकट देखा जा रहा है जिसका स्टेटस ${ticket.status === 'completed' ? 'पूरा हुआ' : 'लंबित'} है`
                          : `Showing ticket for ${ticket.symptoms.slice(0, 30)} with status ${ticket.status}`
                      );
                    }}
                    className={`p-3 text-left rounded-xl border transition flex flex-col justify-between cursor-pointer ${
                      isActive 
                        ? 'bg-slate-950 border-slate-700' 
                        : 'bg-slate-950/40 border-slate-800 hover:border-slate-800'
                    }`}
                  >
                    <div>
                      <div className="flex justify-between items-start gap-1">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full border uppercase font-medium ${getUrgencyBadge(ticket.urgency)}`}>
                          {ticket.urgency === 'High' ? (language === 'hi' ? 'उच्च' : 'High') : ticket.urgency === 'Medium' ? (language === 'hi' ? 'मध्यम' : 'Medium') : (language === 'hi' ? 'सामान्य' : 'Low')} {language === 'hi' ? 'आपातकाल' : 'Urgent'}
                        </span>
                        <span className={`text-[10px] font-bold ${
                          ticket.status === 'completed' ? 'text-emerald-400' :
                          ticket.status === 'prescribed' ? 'text-indigo-400' : 'text-amber-400'
                        }`}>
                          {ticket.status === 'completed' ? (language === 'hi' ? 'पूर्ण' : 'COMPLETED') :
                           ticket.status === 'prescribed' ? (language === 'hi' ? 'निर्धारित दवाएं' : 'PRESCRIBED') :
                           (language === 'hi' ? 'डॉक्टर का इंतजार' : 'WAITING')}
                        </span>
                      </div>
                      <p className="text-slate-200 text-xs font-semibold mt-2 line-clamp-2">{ticket.symptoms}</p>
                    </div>

                    <div className="text-[10px] text-slate-400 mt-2 flex justify-between border-t border-slate-800 pt-1.5 w-full">
                      <span>Ref: #{ticket.id.slice(ticket.id.length - 4)}</span>
                      <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Active chat-consult and prescription dashboard */}
        {selectedTicket && (
          <div id="chat-conversation" className="bg-slate-900 border border-slate-800 rounded-2xl shadow-sm flex flex-col overflow-hidden min-h-[460px]">
            {/* Consultation status header */}
            <div className="border-b border-slate-800 bg-slate-950 p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div>
                <span className="text-[10px] text-slate-500 font-mono">{language === 'hi' ? 'परामर्श संदर्भ आईडी:' : 'Consultation ID:'} {selectedTicket.id}</span>
                <h4 className="font-display font-bold text-slate-100 text-sm mt-0.5">
                  {selectedTicket.assignedDoctorName 
                    ? (language === 'hi' ? `चिकित्सक डॉ. ${selectedTicket.assignedDoctorName} से जुड़े` : `Connected to ${selectedTicket.assignedDoctorName}`) 
                    : (language === 'hi' ? 'चिकित्सक की नियुक्ति की प्रतीक्षा है' : 'Awaiting Doctor Assignment')}
                </h4>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {selectedTicket.assignedDoctorName && (
                  <button
                    type="button"
                    onClick={() => setIsVideoCallOpen(true)}
                    className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs py-2 px-3 rounded-xl transition cursor-pointer shadow-sm hover:scale-[1.03] active:scale-[0.97]"
                  >
                    <Video className="w-3.5 h-3.5 shrink-0 animate-pulse text-emerald-300" />
                    <span>{language === 'hi' ? 'वीडियो कॉल' : 'Video Call'}</span>
                  </button>
                )}
                <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span className="text-[11px] text-slate-300 font-medium">{language === 'hi' ? 'अतुल्यकालिक चिकित्सा पोस्ट' : 'Asynchronous Med-Post Clinic'}</span>
                </div>
              </div>
            </div>

            {/* Live Video Session Alert Banner */}
            {selectedTicket.videoCallActive && (
              <div className="bg-emerald-500/15 border-b border-emerald-500/25 p-3.5 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs text-emerald-400 animate-pulse font-sans font-bold">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400"></span>
                  </span>
                  <span>
                    {language === 'hi' 
                      ? `डॉ. ${selectedTicket.assignedDoctorName} लाइव टेली-परामर्श वीडियो कॉल पर आपका इंतजार कर रहे हैं!` 
                      : `Dr. ${selectedTicket.assignedDoctorName || 'Consultant'} has started an active live video call.`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsVideoCallOpen(true)}
                  className="bg-emerald-400 hover:bg-emerald-500 text-slate-950 font-black px-4 py-1.5 rounded-lg text-[10px] uppercase shadow-sm cursor-pointer transition transform hover:scale-105"
                >
                  {language === 'hi' ? 'अभी शामिल हों' : 'Join Call Now'}
                </button>
              </div>
            )}

            {/* AI triage summary highlights (highly functional, gives user simple breakdown) */}
            {selectedTicket.aiTriageSummary && !lowBandwidth && (
              <div className="p-4 bg-slate-950/70 border-b border-slate-800/80 text-xs text-slate-300 flex flex-col gap-1">
                <div className="font-bold flex items-center gap-1.5 text-slate-100">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  {t.aiInsightsHeader}
                </div>
                <p className="text-slate-400 italic text-[11px]">{selectedTicket.aiTriageSummary}</p>
                {selectedTicket.aiFirstAid && (
                  <div className="mt-1 text-[11px] font-medium text-amber-300 bg-amber-500/10 p-2 rounded-lg border border-amber-500/15">
                    💡 **{language === 'hi' ? 'तत्काल गृह देखभाल सलाह:' : 'Immediate Home Care:'}** {selectedTicket.aiFirstAid}
                  </div>
                )}
              </div>
            )}

            {/* Chat Messages Scrolling Board */}
            <div className="p-4 flex-grow flex flex-col gap-3 overflow-y-auto max-h-[300px]">
              {selectedTicket.messages.map((msg, idx) => {
                const isMyMessage = msg.sender === 'patient';
                const isAi = msg.sender === 'ai';
                return (
                  <div 
                    key={idx} 
                    className={`max-w-[85%] rounded-2xl p-3 flex flex-col gap-1.5 ${
                      isMyMessage 
                        ? 'bg-slate-100 text-slate-950 self-end rounded-br-none' 
                        : isAi 
                          ? 'bg-sky-500/10 border border-sky-500/20 text-slate-200 self-start rounded-bl-none' 
                          : 'bg-slate-850 text-slate-200 border border-slate-800 self-start rounded-bl-none'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4 border-b border-slate-800/30 pb-0.5">
                      <span className="font-display font-bold text-[10px] opacity-75">
                        {isMyMessage ? (language === 'hi' ? 'आप' : 'You') : msg.senderName}
                      </span>
                      <span className="text-[8px] opacity-50">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>

                    <p className="text-xs whitespace-pre-wrap leading-relaxed">
                      {msg.text}
                    </p>

                    {/* Speech assistant toggle */}
                    {!isMyMessage && (
                      <button 
                        onClick={() => speakText(language === 'hi' ? `${msg.senderName} ने कहा: ${msg.text}` : `${msg.senderName} says: ${msg.text}`)}
                        className="self-end p-1 text-[8px] text-slate-400 hover:text-slate-100 flex items-center gap-0.5 cursor-pointer bg-slate-950/20 rounded border border-slate-800/45"
                      >
                        <Volume2 className="w-2.5 h-2.5" /> {language === 'hi' ? 'जोर से सुनें' : 'Read Aloud'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Chat Input form */}
            {selectedTicket.status !== 'completed' ? (
              <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-800 bg-slate-950 flex gap-2">
                <input
                  type="text"
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  placeholder={t.chatPlaceholder}
                  className="flex-grow bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-150 focus:outline-none focus:border-slate-750"
                  disabled={isSendingMsg}
                />
                <button
                  type="submit"
                  disabled={isSendingMsg || !chatMessage.trim()}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-900 p-2.5 rounded-xl transition disabled:opacity-40 cursor-pointer"
                >
                  {isSendingMsg ? (
                    <Loader2 className="w-4 h-4 animate-spin text-slate-900" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </button>
              </form>
            ) : (
              <div className="p-4 bg-emerald-500/10 border-t border-slate-800 text-emerald-400 text-xs font-semibold text-center flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                {language === 'hi' ? 'यह परामर्श कतार हल कर ली गई है और इसे संपन्न के रूप में चिह्नित किया गया है। नुस्खे वितरित कर दिए गए हैं।' : 'This healthcare ticket is resolved and marked completed. Prescriptions dispensed.'}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Patient's Active Prescriptions & Pill Tracker */}
      <div className="lg:col-span-12 mt-6">
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-rose-100 pb-5 mb-5">
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-rose-50 text-rose-600 text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded">{t.compliancePortal}</span>
                <span className="text-slate-400">•</span>
                <span className="text-xs text-slate-500 font-mono">{t.dotsProgram}</span>
              </div>
              <h3 className="font-display font-extrabold text-[#0f172a] text-lg mt-1 tracking-tight">{t.complianceTitle}</h3>
              <p className="text-xs text-slate-500">{t.complianceDesc}</p>
            </div>
            
            {/* Quick Status indicators */}
            <div className="flex items-center gap-3">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <div className="text-left">
                  <p className="text-[10px] text-slate-400 font-bold uppercase leading-none">{t.todaysRecord}</p>
                  <p className="text-xs font-bold text-slate-700 mt-1">
                    {adherenceLogs.filter(lh => lh.patientId === currentUser.id && lh.date === new Date().toISOString().split('T')[0] && lh.taken).length} {t.dosesLoggedToday}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* List of matched prescriptions */}
          {prescriptions.filter(p => p.patientId === currentUser.id).length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs">
              <p>{t.noActiveMeds}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {prescriptions.filter(p => p.patientId === currentUser.id).map(rx => (
                <div key={rx.id} className="bg-slate-50 border border-slate-200 rounded-2xl p-5 relative overflow-hidden">
                  
                  {/* Prescriber header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3 mb-4 text-xs">
                    <div>
                      <p className="font-bold text-slate-800 text-sm">{t.prescribedRecordBy} {rx.doctorName}</p>
                      <p className="text-[10px] text-slate-402 mt-0.5">{t.primaryDiagnosis}: <strong className="text-slate-600">{rx.diagnosis}</strong> • {t.dateLabel}: {rx.date}</p>
                    </div>

                    {/* Translation Selector Widget */}
                    <div className="flex items-center gap-2">
                       <Languages className="w-4 h-4 text-slate-450" />
                      <label className="text-[10px] uppercase font-bold text-slate-455">{t.localTranslation}:</label>
                      <select
                        value={selectedLangs[rx.id] || 'English'}
                        onChange={(e) => handleTranslate(rx.id, rx.notes || '', e.target.value)}
                        className="bg-white border border-slate-205 text-slate-700 text-[11px] rounded px-2 py-1 focus:outline-none"
                      >
                        <option value="English">English</option>
                        <option value="Hindi">हिन्दी (Hindi)</option>
                        <option value="Bengali">বাংলা (Bengali)</option>
                        <option value="Swahili">Kiswahili (Swahili)</option>
                        <option value="Spanish">Español (Spanish)</option>
                      </select>
                    </div>
                  </div>

                  {/* Medicines Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Medicines List */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.prescribedMedicines}</p>
                        <span className="text-[10px] bg-indigo-50 text-indigo-705 px-2 py-0.5 rounded-full font-bold uppercase">
                          {language === 'hi' ? 'चिकित्सक द्वारा निर्देशित' : 'DOCTOR SIGNED'}
                        </span>
                      </div>
                      
                      {rx.medicines.map((med, itemIdx) => (
                        <div key={itemIdx} className="bg-slate-50 border border-slate-150 rounded-2xl p-4 flex items-center justify-between gap-3 text-xs shadow-xs hover:bg-slate-100/50 transition">
                          <div className="flex gap-3">
                            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-650 font-bold flex items-center justify-center text-lg shrink-0">
                              💊
                            </div>
                            <div>
                              <h5 className="font-extrabold text-slate-900 text-sm">{med.name} <span className="text-[11px] font-normal text-slate-500">({med.dosage})</span></h5>
                              <p className="text-slate-600 mt-0.5 font-medium font-sans">
                                {language === 'hi' 
                                  ? med.frequency.replace('Once Daily', 'दिन में एक बार').replace('Twice Daily', 'दिन में दो बार').replace('Thrice Daily', 'दिन में तीन बार') 
                                  : med.frequency} • {med.duration}
                              </p>
                              {med.instructions && (
                                <span className="inline-block bg-white text-slate-600 border border-slate-200 px-2 py-0.5 rounded text-[10px] font-semibold mt-1.5 shadow-2xs font-sans">
                                  💡 {med.instructions}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Beautiful audio read-aloud prompt to assist rural literacy */}
                          <button
                            type="button"
                            onClick={() => {
                              const frequencyTranslated = language === 'hi' 
                                ? med.frequency.replace('Once Daily', 'दिन में एक बार').replace('Twice Daily', 'दिन में दो बार').replace('Thrice Daily', 'दिन में तीन बार')
                                : med.frequency;
                              const prompt = language === 'hi' 
                                ? `${med.name}। मात्रा: ${med.dosage}। समय अंतराल: ${frequencyTranslated}। कुल अवधि: ${med.duration}। आवश्यक निर्देश: ${med.instructions || 'यथासंशोधित।'}`
                                : `Medicine: ${med.name}. Dosage: ${med.dosage}. Frequency: ${frequencyTranslated}. Time span: ${med.duration}. Instructions: ${med.instructions || 'None.'}`;
                              speakText(prompt);
                            }}
                            className="bg-indigo-50 hover:bg-indigo-100 text-indigo-600 p-2.5 rounded-xl transition cursor-pointer flex items-center justify-center shrink-0 border border-indigo-100 active:scale-90 shadow-2xs"
                            title={language === 'hi' ? 'खुराक की आवाज़ सुनें' : 'Listen to instructions'}
                          >
                            <Volume2 className="w-4 h-4 text-indigo-600" />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* upgrade to clinical blister pack strip UI */}
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-[10px] font-bold text-slate-450 uppercase tracking-widest flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> {t.dailyComplianceTracker}
                          </p>
                          <span className="text-[9.5px] bg-slate-200 text-slate-600 px-2 py-0.5 rounded uppercase font-extrabold tracking-wider">
                            {language === 'hi' ? 'दवा का पत्ता' : 'BLISTER PACK STRIP'}
                          </span>
                        </div>
                        
                        <p className="text-[11px] text-slate-500 mb-4 leading-relaxed font-semibold">
                          {language === 'hi' 
                            ? 'आज की खुराक दर्ज करने के लिए संबंधित स्लॉट के गोल बटन (बुलबुला) पर दबाव डालें। हरे रंग के बटन पूर्ण संपुष्टि दर्शाते हैं।'
                            : 'Tap on any capsule bubble container to record taking today\'s pill intake. Emerald green indicators verified by DOTS assistant.'}
                        </p>

                        <div className="space-y-4">
                          {rx.medicines.map((med, itemIdx) => {
                            return (
                              <div key={itemIdx} className="bg-white border border-slate-150 rounded-2xl p-3.5 shadow-2xs">
                                <div className="flex items-center justify-between mb-2.5 pb-1.5 border-b border-dashed border-slate-100">
                                  <p className="text-xs font-black text-slate-800 flex items-center gap-1">
                                    <span className="text-sm">💊</span> {med.name}
                                  </p>
                                  <span className="text-[9px] text-slate-400 font-bold uppercase font-mono">{med.dosage}</span>
                                </div>
                                
                                <div className="grid grid-cols-3 gap-2.5">
                                  {(['Morning', 'Noon', 'Night'] as const).map(slot => {
                                    // Determine current status for this prescription, medicine, and slot for today's date
                                    const todayStr = new Date().toISOString().split('T')[0];
                                    const logMatch = adherenceLogs.find(lh => 
                                      lh.patientId === currentUser.id && 
                                      lh.prescriptionId === rx.id && 
                                      lh.medicineName === med.name && 
                                      lh.timeSlot === slot && 
                                      lh.date === todayStr
                                    );
                                    const isTaken = !!logMatch?.taken;
                                    const isVerified = !!logMatch?.verifiedByWorker;
                                    const slotKey = `${rx.id}-${med.name}-${slot}`;
                                    const isLogging = loggingIntakeSlot === slotKey;

                                    // Config specific labels and icons for morning, noon, night
                                    const slotIcon = slot === 'Morning' ? '🌅' : slot === 'Noon' ? '☀️' : '🌙';
                                    const slotTimeLabel = slot === 'Morning' 
                                      ? (language === 'hi' ? 'सुबह (6 - 10 AM)' : 'Morning (6-10 AM)')
                                      : slot === 'Noon'
                                        ? (language === 'hi' ? 'दोपहर (12 - 2 PM)' : 'Noon (12-2 PM)')
                                        : (language === 'hi' ? 'रात (7 - 10 PM)' : 'Night (7-10 PM)');

                                    return (
                                      <button
                                        key={slot}
                                        type="button"
                                        disabled={isLogging}
                                        onClick={() => handleTogglePillCheck(rx.id, med.name, slot, isTaken)}
                                        className={`min-h-[70px] rounded-2xl border-2 transition-all p-2 text-center relative cursor-pointer flex flex-col items-center justify-center gap-1.5 hover:scale-[1.03] active:scale-[0.97] ${
                                          isTaken 
                                            ? isVerified
                                              ? 'bg-emerald-500/10 border-emerald-500 text-emerald-800 font-black'
                                              : 'bg-blue-50/70 border-blue-400 text-blue-900 font-black animate-pulse-slow'
                                            : 'bg-slate-50 border-dashed border-slate-300 hover:border-slate-400 text-slate-650 font-bold'
                                        }`}
                                      >
                                        {isLogging ? (
                                          <Loader2 className="w-5 h-5 animate-spin mx-auto text-blue-600" />
                                        ) : (
                                          <>
                                            <span className="text-xl filter drop-shadow-2xs">{slotIcon}</span>
                                            <div className="leading-none text-center">
                                              <span className="text-[10px] block font-black leading-snug">
                                                {slot === 'Morning' ? t.morning : slot === 'Noon' ? t.noon : t.night}
                                              </span>
                                              <span className="text-[8px] mt-0.5 text-slate-400 block font-bold truncate max-w-full">
                                                {slotTimeLabel}
                                              </span>
                                            </div>
                                            
                                            {/* Status Badge inside bubble */}
                                            <div className="absolute -top-1 px-1.5 rounded-full border text-[7.5px] font-extrabold shadow-2xs">
                                              {isTaken ? (
                                                isVerified ? (
                                                  <span className="bg-emerald-600 border-emerald-700 text-white leading-none inline-block px-1 rounded-full uppercase scale-90">
                                                    ✓ {t.dotsOk}
                                                  </span>
                                                ) : (
                                                  <span className="bg-blue-600 border-blue-700 text-white leading-none inline-block px-1 rounded-full uppercase scale-90">
                                                    {t.taken}
                                                  </span>
                                                )
                                              ) : (
                                                <span className="bg-slate-200 border-slate-300 text-slate-500 px-1 rounded-full leading-none inline-block uppercase scale-90">
                                                  {t.checkOff}
                                                </span>
                                              )}
                                            </div>
                                          </>
                                        )}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                      
                      {/* reassuring clinic sync banner */}
                      <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-400 font-bold uppercase">
                        <span>● Cache Secure: Dhanpur Clinic</span>
                        <span>Auto-Backup</span>
                      </div>
                    </div>
                  </div>

                  {/* Translator block output */}
                  {rx.notes && (
                    <div className="mt-4 pt-3.5 border-t border-slate-200">
                      <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{t.clinicalNotesAdvice}</p>
                      
                      {translatingIds[rx.id] ? (
                        <div className="flex items-center gap-2 text-slate-500 mt-1 text-xs">
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
                          <span>{language === 'hi' ? 'जेमिनी एआई द्वारा अनुवाद उत्पन्न किया जा रहा है...' : `Generating AI Translation into ${selectedLangs[rx.id] || 'Target Language'}...`}</span>
                        </div>
                      ) : translatedTexts[rx.id] ? (
                        <div className="mt-2 text-xs bg-indigo-50 border border-indigo-150 p-3 rounded-xl">
                          <p className="text-slate-800 font-semibold leading-relaxed italic text-[13px]">
                            "{translatedTexts[rx.id]}"
                          </p>
                          <div className="flex items-center justify-between text-[10px] text-slate-400 mt-2">
                            <span className="text-indigo-600 font-bold uppercase flex items-center gap-1">
                              ✦ {language === 'hi' ? `सक्रिय अनुवाद भाषा: ${selectedLangs[rx.id]} (जेमिनी एआई)` : `Active Translate to ${selectedLangs[rx.id]} (Gemini 1.5)`}
                            </span>
                            <button
                              type="button"
                              onClick={() => speakText(translatedTexts[rx.id])}
                              className="text-slate-500 hover:text-slate-800 font-black cursor-pointer flex items-center gap-1"
                            >
                              {t.readTranslationAloud}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-slate-600 text-xs mt-1 italic">
                          "{rx.notes}"
                        </p>
                      )}
                    </div>
                  )}

                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Treatment Adherence Visual Dashboard Analytics */}
      <div className="lg:col-span-12">
        <PatientAdherenceDashboard
          currentUser={currentUser}
          prescriptions={prescriptions}
          adherenceLogs={adherenceLogs}
          language={language}
        />
      </div>

      {isVideoCallOpen && selectedTicket && (
        <VideoCallModal
          isOpen={isVideoCallOpen}
          onClose={() => setIsVideoCallOpen(false)}
          consultationId={selectedTicket.id}
          callerName={currentUser.name}
          opponentName={selectedTicket.assignedDoctorName || 'Doctor Consultant'}
          role="patient"
          lowBandwidth={lowBandwidth}
          language={language}
        />
      )}
    </div>
  );
}
