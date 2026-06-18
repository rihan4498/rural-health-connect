import React, { useState } from 'react';
import { ShieldCheck, CheckCircle2, User, Phone, MapPin, Clock, AlertTriangle, Send, Loader2, Plus, Trash2, FileText, LayoutList, Video } from 'lucide-react';
import { Consultation, PrescriptionItem, User as UserType, Prescription } from '../types';
import { translations } from '../translations';
import VideoCallModal from './VideoCallModal';

interface DoctorPortalProps {
  currentUser: UserType;
  consultations: Consultation[];
  prescriptions: Prescription[];
  refreshData: () => void;
  lowBandwidth: boolean;
  audioSpeak: boolean;
  simulateRequest: <T>(apiCall: () => Promise<T>) => Promise<T>;
  language: 'en' | 'hi';
}

export default function DoctorPortal({
  currentUser,
  consultations,
  prescriptions,
  refreshData,
  lowBandwidth,
  audioSpeak,
  simulateRequest,
  language
}: DoctorPortalProps) {
  
  const t = translations[language];
  const [activeTicketId, setActiveTicketId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [isSendingMsg, setIsSendingMsg] = useState(false);

  // New Prescription Form state
  const [diagnosis, setDiagnosis] = useState('');
  const [medName, setMedName] = useState('');
  const [medDosage, setMedDosage] = useState('');
  const [medFrequency, setMedFrequency] = useState('Once daily');
  const [medDuration, setMedDuration] = useState('5 days');
  const [medInstructions, setMedInstructions] = useState('After meals');
  const [prescriptionItems, setPrescriptionItems] = useState<PrescriptionItem[]>([]);
  const [isCommitingRx, setIsCommitingRx] = useState(false);
  const [rxNotes, setRxNotes] = useState('');

  // Interactive Live Video states
  const [isVideoCallOpen, setIsVideoCallOpen] = useState(false);
  const [isUpdatingVideoCall, setIsUpdatingVideoCall] = useState(false);

  // Selected Consultation ticket
  const activeTicket = consultations.find(c => c.id === activeTicketId) || consultations[0];

  // Initiate / terminate real-time streaming video-consult line
  const handleToggleVideoCall = async (active: boolean) => {
    if (!activeTicket) return;
    setIsUpdatingVideoCall(true);
    try {
      await simulateRequest(async () => {
        const roomId = active ? 'VROOM-' + Math.floor(1000 + Math.random() * 9000) : '';
        const res = await fetch(`/api/consultations/${activeTicket.id}/video-call`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ active, roomId })
        });
        if (res.ok) {
          refreshData();
          setIsVideoCallOpen(active);
          speakText(active 
            ? "Live clinical video call channel initialized with your patient." 
            : "Video session ended."
          );
        }
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdatingVideoCall(false);
    }
  };

  const speakText = (text: string) => {
    if (audioSpeak && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const sentence = new SpeechSynthesisUtterance(text);
      sentence.rate = 0.95;
      window.speechSynthesis.speak(sentence);
    }
  };

  // Assign Doctor to ticket
  const handleClaimTicket = async (ticketId: string) => {
    try {
      await simulateRequest(async () => {
        const res = await fetch(`/api/consultations/${ticketId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            assignedDoctorId: currentUser.id,
            assignedDoctorName: currentUser.name,
            status: "pending_doctor"
          })
        });
        if (res.ok) {
          refreshData();
          speakText("You have claimed this consultation case.");
        }
      });
    } catch (err) {
      console.error(err);
    }
  };

  // Add individual medicine to prescription list
  const handleAddMedicine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!medName.trim()) return;

    const newItem: PrescriptionItem = {
      name: medName,
      dosage: medDosage || "N/A",
      frequency: medFrequency,
      duration: medDuration,
      instructions: medInstructions
    };

    setPrescriptionItems([...prescriptionItems, newItem]);
    setMedName('');
    setMedDosage('');
    speakText(`Added medicine ${newItem.name} to prescriber list.`);
  };

  // Remove medicine from prescription list
  const handleRemoveMedicine = (idx: number) => {
    const next = [...prescriptionItems];
    next.splice(idx, 1);
    setPrescriptionItems(next);
  };

  // Send message/reply in consultation chat
  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !activeTicket) return;

    setIsSendingMsg(true);
    try {
      await simulateRequest(async () => {
        const res = await fetch(`/api/consultations/${activeTicket.id}/messages`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sender: "doctor",
            senderName: currentUser.name,
            text: replyText
          })
        });

        if (res.ok) {
          setReplyText('');
          refreshData();
          speakText("Reply posted to patient.");
        }
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsSendingMsg(false);
    }
  };

  // Submit and transmit clinical prescription to village post
  const handleTransmitRx = async () => {
    if (!activeTicket) return;
    if (!diagnosis.trim()) {
      speakText("Diagnosis details must not be empty.");
      return;
    }
    if (prescriptionItems.length === 0) {
      speakText("Add at least one medicine item before transmitting.");
      return;
    }

    setIsCommitingRx(true);
    try {
      await simulateRequest(async () => {
        const res = await fetch("/api/prescriptions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            consultationId: activeTicket.id,
            diagnosis,
            medicines: prescriptionItems,
            notes: rxNotes
          })
        });

        if (res.ok) {
          setDiagnosis('');
          setPrescriptionItems([]);
          setRxNotes('');
          refreshData();
          speakText("Prescription generated! Signed digitally and transmitted safely to local rural health provider.");
        }
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsCommitingRx(false);
    }
  };

  // Quick Autocomplete Preset prescriptions to boost clinical throughput
  const applyClinicalPreset = (name: string, dose: string, freq: string, dur: string) => {
    setMedName(name);
    setMedDosage(dose);
    setMedFrequency(freq);
    setMedDuration(dur);
    speakText(`Prefilled medication form with ${name}`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm min-h-[640px]">
      
      {/* LEFT COLUMN: Patient queue */}
      <div className="lg:col-span-4 border-r border-slate-200 flex flex-col bg-slate-50/50">
        <div className="p-4 bg-slate-50 border-b border-slate-200">
          <h3 className="font-display font-bold text-sm text-slate-800 flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-blue-600 rounded-full animate-pulse"></span>
            {language === 'hi' ? `रिमोट रोगी परामर्श कतार (${consultations.length})` : `Remote Patient Consultation Queue (${consultations.length})`}
          </h3>
        </div>

        <div className="flex-1 overflow-y-auto max-h-[580px] p-2 space-y-2">
          {consultations.map((ticket) => {
            const isSelected = activeTicket?.id === ticket.id;
            const isAssignedToMe = ticket.assignedDoctorId === currentUser.id;
            return (
              <div
                key={ticket.id}
                onClick={() => {
                  setActiveTicketId(ticket.id);
                  speakText(language === 'hi' 
                    ? `${ticket.patientName} की केस फ़ाइल देख रहे हैं, लक्षण: ${ticket.symptoms.slice(0, 30)}` 
                    : `Viewing case file for ${ticket.patientName}, symptoms: ${ticket.symptoms.slice(0, 30)}`);
                }}
                className={`p-3.5 rounded-xl border text-left transition relative cursor-pointer ${
                  isSelected 
                    ? 'bg-blue-50/70 border-blue-200 shadow-xs' 
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex justify-between items-start mb-1">
                  <h4 className="font-display font-bold text-xs text-slate-800 mb-0.5">{ticket.patientName}</h4>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                    ticket.urgency === 'High' ? 'bg-red-50 text-red-700 border border-red-200' :
                    ticket.urgency === 'Medium' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                    'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  }`}>
                    {ticket.urgency === 'High' ? (language === 'hi' ? 'उच्च' : 'High') :
                     ticket.urgency === 'Medium' ? (language === 'hi' ? 'मध्यम' : 'Medium') :
                     (language === 'hi' ? 'सामान्य' : 'Low')}
                  </span>
                </div>
                
                <p className="text-[11px] text-slate-650 line-clamp-1 mb-2">{ticket.symptoms}</p>
                
                <div className="flex items-center justify-between text-[10px] text-slate-500 border-t border-slate-100 pt-2">
                  <span>{language === 'hi' ? 'गांव' : 'Village'}: {ticket.patientVillage}</span>
                  <span className="font-medium text-slate-700">
                    {ticket.assignedDoctorId 
                      ? (isAssignedToMe 
                          ? (language === 'hi' ? '👤 मेरा सक्रिय मामला' : '👤 My Active Case') 
                          : `👤 ${ticket.assignedDoctorName}`) 
                      : (language === 'hi' ? '⚠️ अभी आवंटित नहीं' : '⚠️ Unassigned')}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* CENTER & RIGHT COLUMN: Active Patient Case Evaluation */}
      <div className="lg:col-span-8 flex flex-col bg-white">
        {activeTicket ? (
          <div className="flex flex-col h-full">
            {/* Case Patient Header info */}
            <div className="p-5 border-b border-slate-200 bg-slate-50/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <p className="text-[10px] font-mono text-slate-400">{language === 'hi' ? 'ग्रामीण रोगी फ़ाइल' : 'Rural Patient File'} #{activeTicket.id.slice(-6)}</p>
                <h3 className="font-display font-bold text-lg text-slate-800 flex items-center gap-2">
                  {activeTicket.patientName}
                  <span className="text-xs bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full font-sans font-medium">
                    {activeTicket.patientAge} {language === 'hi' ? 'वर्ष' : 'Years'}, {language === 'hi' && activeTicket.patientGender === 'Female' ? 'महिला' : language === 'hi' && activeTicket.patientGender === 'Male' ? 'पुरुष' : activeTicket.patientGender}
                  </span>
                </h3>
                <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" /> {language === 'hi' ? 'ग्रामीण स्वास्थ्य केंद्र' : 'Village Health Hub'}: **{activeTicket.patientVillage}**
                </p>
              </div>

              <div className="flex items-center gap-2">
                {!activeTicket.assignedDoctorId ? (
                  <button
                    onClick={() => handleClaimTicket(activeTicket.id)}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-2 px-4 rounded-lg shadow-xs transition cursor-pointer"
                  >
                    {language === 'hi' ? 'परामर्श केस का दावा करें' : 'Claim Consultation Case'}
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    {activeTicket.assignedDoctorId === currentUser.id && activeTicket.status !== 'completed' && (
                      <button
                        type="button"
                        onClick={() => {
                          if (activeTicket.videoCallActive) {
                            setIsVideoCallOpen(true);
                          } else {
                            handleToggleVideoCall(true);
                          }
                        }}
                        disabled={isUpdatingVideoCall}
                        className={`text-xs font-extrabold py-1.5 px-3 rounded-lg flex items-center gap-1.5 transition cursor-pointer shadow-sm disabled:opacity-50 ${
                          activeTicket.videoCallActive
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white animate-pulse'
                            : 'bg-blue-600 hover:bg-blue-700 text-white hover:scale-[1.03] active:scale-[0.97]'
                        }`}
                        title={activeTicket.videoCallActive ? "Join active session" : "Initialize video call line"}
                      >
                        <Video className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {activeTicket.videoCallActive
                            ? (language === 'hi' ? 'कॉल से जुड़ें' : 'Join Call')
                            : (language === 'hi' ? 'वीडियो कॉल शुरू करें' : 'Start Video Call')}
                        </span>
                      </button>
                    )}

                    <div className="bg-slate-200 text-slate-700 text-xs font-bold py-1.5 px-3 rounded-lg border border-slate-300">
                      {language === 'hi' ? 'स्थिति:' : 'Status:'} <span className="uppercase text-blue-700 font-extrabold">
                        {language === 'hi' && activeTicket.status === 'triage' ? 'ट्राइएज' :
                         language === 'hi' && activeTicket.status === 'pending_doctor' ? 'परामर्श लंबित' :
                         language === 'hi' && activeTicket.status === 'completed' ? 'संपन्न' :
                         activeTicket.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Split evaluation: Left is chat logs + reports, Right is write digital prescription */}
            <div className="grid grid-cols-1 md:grid-cols-12 flex-1">
              
              {/* Chat & Clinical Intake File Details */}
              <div className="md:col-span-6 p-4 border-r border-slate-200 flex flex-col justify-between max-h-[500px]">
                <div className="overflow-y-auto space-y-4 flex-1 pr-1">
                  
                  {/* Symptoms Card */}
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">{language === 'hi' ? 'मुख्य लक्षण विवरण' : 'Chief Symptoms Narrative'}</p>
                    <p className="text-xs text-slate-800 leading-relaxed font-semibold">"{activeTicket.symptoms}"</p>
                    
                    {/* Attachments rendering */}
                    {activeTicket.attachments && activeTicket.attachments.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-slate-200">
                        <p className="text-[9px] text-slate-400 font-bold uppercase mb-1">{language === 'hi' ? 'अपलोड की गई रिपोर्ट / तस्वीरें' : 'Uploaded Bio-reports / Photos'}</p>
                        {activeTicket.attachments.map((att, index) => (
                          <div key={index} className="flex items-center gap-2 p-1.5 bg-white border border-slate-200 rounded-lg">
                            <div className="w-8 h-8 rounded bg-blue-100 flex items-center justify-center text-blue-600">
                              📷
                            </div>
                            <div className="text-[10px] text-left">
                              <p className="text-slate-700 font-bold truncate max-w-40">{att.name}</p>
                              <p className="text-slate-400">{att.size}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* AI Triage Diagnosis insights */}
                  {activeTicket.aiTriageSummary && !lowBandwidth && (
                    <div className="p-3 bg-blue-50/60 border border-blue-100 rounded-xl text-xs space-y-1">
                      <div className="font-bold text-slate-800 flex items-center gap-1.5 text-[11px]">
                        💡 {t.aiInsightsHeader}:
                      </div>
                      <p className="text-slate-650 italic text-[11px] font-medium">{activeTicket.aiTriageSummary}</p>
                      {activeTicket.aiFirstAid && (
                        <p className="text-[10px] text-slate-500 bg-white p-1.5 rounded-md border border-slate-100">
                          <strong>{language === 'hi' ? 'सुझाई गई तत्काल गृह देखभाल:' : 'Suggested Rural Self-care:'}</strong> {activeTicket.aiFirstAid}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Chat messages */}
                  <div className="space-y-2 pt-2">
                    <p className="text-[10px] font-bold uppercase text-slate-400">{language === 'hi' ? 'संवाद इतिहास / लॉग' : 'Interaction Log'}</p>
                    {activeTicket.messages.map((m, idx) => (
                      <div key={idx} className={`p-2.5 rounded-xl text-xs ${
                        m.sender === 'doctor' 
                          ? 'bg-blue-600 text-white ml-6' 
                          : m.sender === 'ai' 
                            ? 'bg-slate-100 text-slate-700' 
                            : 'bg-slate-50 border border-slate-200 text-slate-900 mr-6'
                      }`}>
                        <div className="flex justify-between items-center opacity-75 text-[9px] mb-1 font-mono">
                          <span>{m.senderName}</span>
                          <span>{new Date(m.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                        </div>
                        <p className="leading-relaxed">{m.text}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Doctor chat input */}
                {activeTicket.status !== 'completed' && (
                  <form onSubmit={handleSendReply} className="pt-3 border-t border-slate-100 flex gap-1.5">
                    <input
                      type="text"
                      placeholder={language === 'hi' ? 'मरीज या ग्रामीण स्वास्थ्य कार्यकर्ता के लिए मार्गदर्शन संदेश लिखें...' : 'Type guidance message to patient or health worker...'}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:outline-none focus:border-slate-350"
                    />
                    <button
                      type="submit"
                      disabled={isSendingMsg || !replyText.trim()}
                      className="bg-blue-600 text-white rounded-lg px-3 hover:bg-blue-700 transition cursor-pointer font-bold text-xs"
                    >
                      {isSendingMsg ? <Loader2 className="w-4.5 h-4.5 animate-spin" /> : (language === 'hi' ? 'भेजें' : 'Send')}
                    </button>
                  </form>
                )}
              </div>

              {/* Digital Prescription Drawer */}
              <div className="md:col-span-6 p-4 flex flex-col justify-between bg-slate-50/30">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">{t.writePrescriptionTitle}</h4>
                    <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">{t.primaryDiagnosis}</label>
                    <input
                      type="text"
                      placeholder={language === 'hi' ? 'उदा. मलेरिया की पुष्टि, तीव्र ब्रोंकाइटिस...' : 'e.g. malaria confirmation, acute bronchitis...'}
                      value={diagnosis}
                      onChange={(e) => setDiagnosis(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-blue-500 mb-3"
                    />
                  </div>

                  {/* Add Medicament Segment */}
                  <form onSubmit={handleAddMedicine} className="bg-white p-3 rounded-xl border border-slate-200 space-y-2">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{language === 'hi' ? 'दवा जोड़ें' : 'Add Medicament'}</p>
                    
                    {/* Quick clinical presets */}
                    <div className="flex flex-wrap gap-1 mb-2">
                      {[
                        { id: "p1", name: "Paracetamol 500mg" },
                        { id: "p2", name: "Amoxicillin 250mg" },
                        { id: "p3", name: "Chloroquine 250mg" },
                        { id: "p4", name: "Cetirizine 10mg" },
                        { id: "p5", name: "Albendazole 400mg" },
                        { id: "p6", name: "ORS Sachet" }
                      ].map(med => (
                        <button
                          key={med.id}
                          type="button"
                          onClick={() => applyClinicalPreset(med.name, "1 tablet", language === 'hi' ? "दिन में तीन बार" : "Three times a day", "5 days")}
                          className="text-[9px] bg-slate-100 hover:bg-slate-200 hover:border-slate-300 border border-slate-200 text-slate-700 px-1.5 py-0.5 rounded transition cursor-pointer"
                        >
                          {med.name}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[8px] text-slate-400 font-bold uppercase">{t.medicationName}</label>
                        <input
                          type="text"
                          value={medName}
                          onChange={(e) => setMedName(e.target.value)}
                          placeholder="e.g. Paracetamol"
                          className="w-full bg-slate-50 border border-slate-200 rounded p-1 text-xs"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[8px] text-slate-400 font-bold uppercase">{language === 'hi' ? 'खुराक की ताकत' : 'Dosage Strength'}</label>
                        <input
                          type="text"
                          value={medDosage}
                          onChange={(e) => setMedDosage(e.target.value)}
                          placeholder="e.g. 500mg"
                          className="w-full bg-slate-50 border border-slate-200 rounded p-1 text-xs"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[8px] text-slate-400 font-bold uppercase">{t.frequency}</label>
                        <select
                          value={medFrequency}
                          onChange={(e) => setMedFrequency(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded p-1 text-xs"
                        >
                          <option value="Once daily">{language === 'hi' ? 'दिन में एक बार (1-0-0)' : 'Once daily (1-0-0)'}</option>
                          <option value="Twice daily">{language === 'hi' ? 'दिन में दो बार (1-0-1)' : 'Twice daily (1-0-1)'}</option>
                          <option value="Three times daily">{language === 'hi' ? 'दिन में तीन बार (1-1-1)' : 'Three times daily (1-1-1)'}</option>
                          <option value="As needed">{language === 'hi' ? 'आवश्यकतानुसार (SOS)' : 'As needed (SOS)'}</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[8px] text-slate-400 font-bold uppercase">{t.duration}</label>
                        <input
                          type="text"
                          value={medDuration}
                          onChange={(e) => setMedDuration(e.target.value)}
                          placeholder="e.g. 5 days"
                          className="w-full bg-slate-50 border border-slate-200 rounded p-1 text-xs"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-slate-800 hover:bg-slate-900 text-white text-[10px] font-bold py-1.5 rounded transition cursor-pointer"
                    >
                      {language === 'hi' ? '+ दवा सूची में जोड़ें' : '+ Add Medicament to Bill'}
                    </button>
                  </form>

                  {/* Active list of medicines about to be prescribed */}
                  <div className="border border-dashed border-slate-350 bg-white rounded-xl p-2.5 max-h-[140px] overflow-y-auto space-y-1.5">
                    <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">{language === 'hi' ? 'निर्धारित चिकित्सा सूची' : 'Clinical Prescription List'}</p>
                    {prescriptionItems.length === 0 ? (
                      <p className="text-[10px] text-slate-400 italic text-center py-2">{language === 'hi' ? 'अभी तक कोई दवाएं सूचीबद्ध नहीं हैं।' : 'No medicines listed yet.'}</p>
                    ) : (
                      prescriptionItems.map((item, index) => (
                        <div key={index} className="flex justify-between items-center bg-slate-50 p-1.5 rounded border border-slate-150 text-[11px]">
                          <div>
                            <span className="font-bold text-slate-800">{item.name}</span> <span className="text-slate-500">({item.dosage})</span>
                            <div className="text-[9px] text-slate-400">{item.frequency} • {item.duration}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveMedicine(index)}
                            className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 space-y-2">
                  <input
                    type="text"
                    placeholder={language === 'hi' ? 'दवा सेवन संबंधी विशेष निर्देश (उदा. गर्म पानी के साथ लें, बुखार की स्थिति जांचें)' : 'Prescriber compliance notes (e.g. take after water, watch fever)'}
                    value={rxNotes}
                    onChange={(e) => setRxNotes(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none text-slate-700"
                  />
                  
                  <button
                    onClick={handleTransmitRx}
                    disabled={isCommitingRx || prescriptionItems.length === 0 || !diagnosis}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-750 text-white text-xs font-bold rounded-lg shadow transition disabled:opacity-45 cursor-pointer uppercase tracking-widest"
                  >
                    {isCommitingRx ? (language === 'hi' ? 'हस्ताक्षरित संदेश भेजा जा रहा है...' : 'Transmitting Signed Rx...') : (language === 'hi' ? '⚡ प्रिस्क्रिप्शन अधिकृत करें और भेजें' : '⚡ AUTHORIZE & TRANSMIT PRESCRIPTION')}
                  </button>
                </div>
              </div>

            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8 h-full">
            <LayoutList className="w-12 h-12 text-slate-300 stroke-1 mb-2" />
            <p className="font-display font-medium text-slate-600 text-center">{language === 'hi' ? 'कृपया बाईं कतार से एक सक्रिय परामर्श फ़ाइल चुनें।' : 'Please select an active consultation file from the left queue.'}</p>
            <p className="text-xs text-slate-500 mt-1 text-center">{language === 'hi' ? 'यदि कतार खाली है, तो सामुदायिक स्वास्थ्य कार्यकर्ता के अलर्ट की प्रतीक्षा करें।' : 'If the queue is empty, wait for community health worker alerts.'}</p>
          </div>
        )}
      </div>

      {isVideoCallOpen && activeTicket && (
        <VideoCallModal
          isOpen={isVideoCallOpen}
          onClose={() => handleToggleVideoCall(false)}
          consultationId={activeTicket.id}
          callerName={currentUser.name}
          opponentName={activeTicket.patientName}
          role="doctor"
          lowBandwidth={lowBandwidth}
          language={language}
        />
      )}
    </div>
  );
}
