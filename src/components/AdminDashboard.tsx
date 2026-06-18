import React, { useState } from 'react';
import { ShieldCheck, CheckCircle2, User, Phone, MapPin, Clock, AlertTriangle, Send, Loader2, Users, Search, Check } from 'lucide-react';
import { User as UserType, Consultation, Prescription, AdherenceLog } from '../types';
import { translations } from '../translations';

interface AdminDashboardProps {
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

export default function AdminDashboard({
  currentUser,
  consultations,
  prescriptions,
  adherenceLogs,
  refreshData,
  lowBandwidth,
  audioSpeak,
  simulateRequest,
  language
}: AdminDashboardProps) {
  
  const t = translations[language];
  // Verification state/filters for DOTS tracker
  const [dotsFilterVillage, setDotsFilterVillage] = useState('');
  const [dotsSearchTerm, setDotsSearchTerm] = useState('');
  const [verifyingLogId, setVerifyingLogId] = useState<string | null>(null);

  const speakText = (text: string) => {
    if (audioSpeak && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const sentence = new SpeechSynthesisUtterance(text);
      sentence.rate = 0.95;
      window.speechSynthesis.speak(sentence);
    }
  };

  // Verify patient adherence check during field home visits
  const handleVerifyAdherence = async (logId: string) => {
    setVerifyingLogId(logId);
    speakText("Verifying directly observed treatment course correctness.");
    try {
      await simulateRequest(async () => {
        const res = await fetch("/api/adherence", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: logId,
            verifiedByWorker: true,
            verifiedWorkerId: currentUser.id,
            workerName: currentUser.name
          })
        });

        if (res.ok) {
          refreshData();
          speakText("Pill compliance check successfully verified as witnessed.");
        }
      });
    } catch (err) {
      console.error(err);
    } finally {
      setVerifyingLogId(null);
    }
  };

  // Calculate high-level stats
  const pendingTickets = consultations.filter(c => c.status !== 'completed').length;
  const completedTickets = consultations.filter(c => c.status === 'completed').length;

  return (
    <div className="space-y-6">
      
      {/* Dynamic statistical cards - elegant, professional polish bento boxes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{language === 'hi' ? 'सक्रिय परामर्श' : 'Active Consults'}</span>
            <Users className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-display text-slate-800">{pendingTickets}</span>
            <span className="text-[10px] text-amber-500 font-bold bg-amber-50 px-1 rounded">{language === 'hi' ? 'लंबित' : 'PENDING'}</span>
          </div>
          <p className="text-[10px] text-slate-450 mt-1">{language === 'hi' ? 'तुरंत प्रतिक्रिया आवश्यक' : 'Requiring immediate response'}</p>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{language === 'hi' ? 'सुलझाए गए मामले' : 'Resolved Cases'}</span>
            <CheckCircle2 className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-display text-slate-800">{completedTickets}</span>
            <span className="text-[10px] text-emerald-500 font-bold bg-emerald-50 px-1 rounded">{language === 'hi' ? 'पूर्ण' : 'COMPLETED'}</span>
          </div>
          <p className="text-[10px] text-slate-450 mt-1">{language === 'hi' ? 'सफलतापूर्वक उपचारित रोगी' : 'Successfully treated patients'}</p>
        </div>

      </div>

      {/* DOTS Active Compliance Field Tracker */}
      <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xs">
        <div className="p-5 border-b border-rose-100 bg-rose-50/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-rose-100 text-rose-700 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded">{language === 'hi' ? 'प्रत्यक्ष रूप से देखी जाने वाली चिकित्सा (DOTS)' : 'DIRECTLY OBSERVED THERAPY (DOTS)'}</span>
              <span className="text-[10px] text-slate-400 font-bold">•</span>
              <span className="text-slate-500 text-xs font-mono">{language === 'hi' ? 'आउटरीच कप्लायंस ट्रैकर' : 'Outreach Compliance'}</span>
            </div>
            <h3 className="font-display font-extrabold text-slate-800 text-base mt-1">{language === 'hi' ? 'ग्रामीण मरीजों की दवा सेवन अनुपालन सूची (DOTS)' : 'Village Patient Medication Compliance Log'}</h3>
            <p className="text-xs text-slate-500 mt-0.5">{language === 'hi' ? 'ग्रामीण स्वास्थ्य गृह दौरों के दौरान मरीज द्वारा की गई प्रविष्टियों का सत्यापन करें। प्रत्यक्ष रूप से दवा लेने की पुष्टि के लिए \'सत्यापन करें\' पर क्लिक करें।' : "Audits remote patient self-assessment logs. Click 'Verify Observed Intake' during village health home checks to certify compliance."}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-450" />
              <input
                type="text"
                placeholder={language === 'hi' ? 'मरीज का नाम खोजें...' : 'Search patient name...'}
                value={dotsSearchTerm}
                onChange={(e) => setDotsSearchTerm(e.target.value)}
                className="bg-white border border-slate-200 text-slate-700 text-xs rounded-xl pl-8 pr-3 py-1.5 focus:outline-none focus:border-red-500 w-44 font-medium"
              />
            </div>

            {/* Village Dropdown Filter */}
            <select
              value={dotsFilterVillage}
              onChange={(e) => setDotsFilterVillage(e.target.value)}
              className="bg-white border border-slate-200 text-slate-700 text-xs rounded-xl px-2 py-1.5 focus:outline-none font-medium"
            >
              <option value="">{language === 'hi' ? 'सभी गाँव' : 'All Villages'}</option>
              <option value="Dhanpur">{language === 'hi' ? 'धनपुर क्लिनिक' : 'Dhanpur Clinic'}</option>
              <option value="Bishnupur">{language === 'hi' ? 'बिष्णुपुर क्लिनिक' : 'Bishnupur Clinic'}</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto font-sans">
          {adherenceLogs.length === 0 ? (
            <p className="p-8 text-center text-slate-400 text-xs">{language === 'hi' ? 'केंद्रीय नोड में कोई दवा अनुपालन लॉग पंजीकृत नहीं है।' : 'No medication adherence logs registered in central node.'}</p>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-400 font-mono text-[9px] uppercase tracking-wider border-b border-slate-201">
                  <th className="p-3">{language === 'hi' ? 'मरीज का नाम और गाँव' : 'Patient Name & Village'}</th>
                  <th className="p-3">{language === 'hi' ? 'निर्धारित दवा विवरण' : 'Prescription & Medication'}</th>
                  <th className="p-3">{language === 'hi' ? 'निर्धारित समय' : 'Target Slot'}</th>
                  <th className="p-3">{language === 'hi' ? 'मरीज की अपनी प्रविष्टि' : 'Self-Logged State'}</th>
                  <th className="p-3">{language === 'hi' ? 'सत्यापन स्थिति (DOTS)' : 'Compliance Verification Status'}</th>
                  <th className="p-3 text-center">{language === 'hi' ? 'कार्रवाई' : 'Protocol Actions'}</th>
                </tr>
              </thead>
              <tbody className="text-xs divide-y divide-slate-100">
                {adherenceLogs
                  .filter(log => {
                    // Match Search term
                    if (dotsSearchTerm && !log.patientName?.toLowerCase().includes(dotsSearchTerm.toLowerCase())) {
                      return false;
                    }
                    // Match Village Term
                    if (dotsFilterVillage) {
                      const isDhanpur = log.patientName?.toLowerCase().includes("kumari") || log.patientName?.toLowerCase().includes("devi") || log.patientName?.toLowerCase().includes("ram");
                      const matchedVillage = isDhanpur ? "Dhanpur" : "Bishnupur";
                      if (matchedVillage !== dotsFilterVillage) return false;
                    }
                    return true;
                  })
                  .map((log) => {
                    const isVerified = log.verifiedByWorker;
                    const isTaken = log.taken;
                    const isVerifying = verifyingLogId === log.id;

                    return (
                      <tr key={log.id} className="hover:bg-slate-50/65 transition">
                        <td className="p-3">
                          <p className="font-bold text-slate-800">{log.patientName || 'Default Patient'}</p>
                          <p className="text-[10px] text-slate-404 uppercase">Ref: {log.patientId ? `#${log.patientId.slice(log.patientId.length - 4)}` : '#8112'}</p>
                        </td>

                        <td className="p-3">
                          <p className="font-bold text-slate-700">{log.medicineName}</p>
                          <p className="text-[10px] text-slate-404">Prescription Ref: #{log.prescriptionId.slice(log.prescriptionId.length - 6)}</p>
                        </td>

                        <td className="p-3">
                          <span className="inline-block px-1.5 py-0.5 bg-slate-100 rounded text-slate-600 font-mono text-[10px] font-bold">
                            {log.timeSlot === 'Morning' && language === 'hi' ? 'सुबह' : 
                             log.timeSlot === 'Noon' && language === 'hi' ? 'दोपहर' : 
                             log.timeSlot === 'Night' && language === 'hi' ? 'रात' : 
                             log.timeSlot || 'Morning'}
                          </span>
                          <span className="text-slate-450 text-[10px] block mt-0.5">{log.date}</span>
                        </td>

                        <td className="p-3">
                          <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold ${
                            isTaken ? 'text-blue-600' : 'text-slate-400'
                          }`}>
                            {isTaken ? (
                              <>
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                                {language === 'hi' ? 'मरीज ने दवा ले ली' : 'Logged Taken'}
                              </>
                            ) : (
                              language === 'hi' ? 'अभी चिह्नित नहीं किया' : 'Not marked taken yet'
                            )}
                          </span>
                        </td>

                        <td className="p-3">
                          {isVerified ? (
                            <div>
                              <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full font-bold text-[10px] uppercase">
                                ✓ {language === 'hi' ? 'सत्यापित (DOTS OK)' : 'Verified (DOTS OK)'}
                              </span>
                              <p className="text-[9px] text-slate-400 mt-1 leading-none">{language === 'hi' ? 'प्रमाणित:' : 'Witnessed by:'} {log.workerName || 'Community Worker'}</p>
                            </div>
                          ) : (
                            <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 border border-amber-250 px-2 py-0.5 rounded-full font-bold text-[10px] uppercase">
                              ⚠ {language === 'hi' ? 'प्रत्यक्ष सत्यापन लंबित' : 'Pending Observed Confirm'}
                            </span>
                          )}
                        </td>

                        <td className="p-3 text-center">
                          {!isVerified ? (
                            <button
                              type="button"
                              disabled={isVerifying}
                              onClick={() => handleVerifyAdherence(log.id)}
                              className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-bold text-[10.5px] rounded-xl transition cursor-pointer flex items-center gap-1 mx-auto"
                            >
                              {isVerifying ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <>
                                  <Check className="w-3 h-3" /> {language === 'hi' ? 'सत्यापन स्वीकृत करें' : 'Verify Observed Intake'}
                                </>
                              )}
                            </button>
                          ) : (
                            <span className="text-[11px] text-emerald-600 font-bold">✓ {language === 'hi' ? 'ऑडिट प्रक्रिया बंद' : 'Compliance Audit Closed'}</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
