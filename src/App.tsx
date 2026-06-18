import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, Volume2, ShieldCheck, Activity, Users, FileText, CheckCircle, Smartphone, Sliders, Menu, Heart, Compass, Phone } from 'lucide-react';
import { User, Consultation, Prescription, MedicineInventory, DistributionLog, AdherenceLog } from './types';
import LowBandwidthToggle from './components/LowBandwidthToggle';
import PatientPortal from './components/PatientPortal';
import DoctorPortal from './components/DoctorPortal';
import AdminDashboard from './components/AdminDashboard';
import EmergencyModal from './components/EmergencyModal';
import { translations } from './translations';

export default function App() {
  
  // --- Global Rural Optimization variables ---
  const [lowBandwidth, setLowBandwidth] = useState(false);
  const [audioSpeak, setAudioSpeak] = useState(false);
  const [latencySimulated, setLatencySimulated] = useState(false);
  const [language, setLanguage] = useState<'en' | 'hi'>('en');
  const [isEmergencyOpen, setIsEmergencyOpen] = useState(false);

  const t = translations[language];

  // --- Mock Authentication role state ---
  const [currentRole, setCurrentRole] = useState<'patient' | 'doctor' | 'admin'>('patient');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // --- Backend synchronize state lists ---
  const [usersList, setUsersList] = useState<User[]>([]);
  const [consultationTickets, setConsultationTickets] = useState<Consultation[]>([]);
  const [prescriptionList, setPrescriptionList] = useState<Prescription[]>([]);
  const [medicineInventory, setMedicineInventory] = useState<MedicineInventory[]>([]);
  const [distributionLogs, setDistributionLogs] = useState<DistributionLog[]>([]);
  const [adherenceLogs, setAdherenceLogs] = useState<AdherenceLog[]>([]);

  const [isLoading, setIsLoading] = useState(true);

  // --- Registration form state ---
  const [showRegForm, setShowRegForm] = useState(false);
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  // role specific
  const [regVillage, setRegVillage] = useState('Dhanpur');
  const [regAge, setRegAge] = useState('30');
  const [regGender, setRegGender] = useState('Female');
  const [regSpecialty, setRegSpecialty] = useState('General Medicine');
  const [regHospital, setRegHospital] = useState('District General Hospital');
  const [isRegistering, setIsRegistering] = useState(false);

  const handleRegisterUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regPhone.trim()) {
      alert(language === 'hi' ? "कृपया अपना नाम और संपर्क फोन नंबर भरें!" : "Please fill in your name and contact phone number!");
      return;
    }

    setIsRegistering(true);
    const payload: any = {
      name: regName.trim(),
      phone: regPhone.trim(),
      role: currentRole,
    };

    if (currentRole === 'patient') {
      payload.village = regVillage;
      payload.age = parseInt(regAge) || 30;
      payload.gender = regGender;
    } else if (currentRole === 'doctor') {
      payload.specialty = regSpecialty;
      payload.hospital = regHospital;
    } else if (currentRole === 'admin') {
      payload.village = regVillage + " Clinic";
    }

    try {
      const res = await fetch("/api/users/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const registered = await res.json();
        const genderLabel = language === 'hi' ? (registered.gender === 'Female' ? 'महिला' : 'पुरुष') : registered.gender;
        const msg = language === 'hi' 
          ? `सफलतापूर्वक पंजीकृत और सक्रिय किया गया ${currentRole === 'patient' ? 'मरीज' : 'चिकित्सक'}: ${registered.name}`
          : `Successfully registered and activated ${currentRole}: ${registered.name}`;
        speakText(msg);
        setRegName('');
        setRegPhone('');
        setShowRegForm(false);
        await loadPlatformData();
        setSelectedUser(registered);
      }
    } catch (err) {
      console.error("Failed to register: ", err);
    } finally {
      setIsRegistering(false);
    }
  };

  // Read voice assistance alerts
  const speakText = (text: string) => {
    if (audioSpeak && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const sentence = new SpeechSynthesisUtterance(text);
      if (language === 'hi') {
        sentence.lang = 'hi-IN';
      } else {
        sentence.lang = 'en-US';
      }
      sentence.rate = 0.95;
      window.speechSynthesis.speak(sentence);
    }
  };

  // Simulated latency helper wrapping api calls
  const simulateRequest = async <T,>(apiCall: () => Promise<T>): Promise<T> => {
    if (latencySimulated) {
      await new Promise(resolve => setTimeout(resolve, 3000));
    }
    return await apiCall();
  };

  // Sync state data from API backend server
  const loadPlatformData = async () => {
    try {
      const usersRes = await fetch("/api/users");
      const consultsRes = await fetch("/api/consultations");
      const prescriptionsRes = await fetch("/api/prescriptions");
      const inventoryRes = await fetch("/api/inventory");
      const logsRes = await fetch("/api/distribution-logs");
      const adherenceRes = await fetch("/api/adherence");

      if (usersRes.ok && consultsRes.ok && prescriptionsRes.ok && inventoryRes.ok && logsRes.ok && adherenceRes.ok) {
        const u = await usersRes.json();
        const c = await consultsRes.json();
        const r = await prescriptionsRes.json();
        const i = await inventoryRes.json();
        const l = await logsRes.json();
        const a = await adherenceRes.json();

        setUsersList(u);
        setConsultationTickets(c);
        setPrescriptionList(r);
        setMedicineInventory(i);
        setDistributionLogs(l);
        setAdherenceLogs(a);

        // Auto-assign default active user based on role simulation
        if (!selectedUser || selectedUser.role !== currentRole) {
          const match = u.find((user: User) => user.role === currentRole);
          if (match) setSelectedUser(match);
        }
      }
    } catch (e) {
      console.error("Platform API Load failed: ", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPlatformData();
  }, [currentRole]);

  // Handle active user picker inside same simulated role
  const handleUserSwap = (userId: string) => {
    const found = usersList.find(u => u.id === userId);
    if (found) {
      setSelectedUser(found);
      speakText(`Switched user access file to ${found.name}`);
    }
  };

  // Switch between roles
  const handleRolePreset = (role: 'patient' | 'doctor' | 'admin') => {
    setCurrentRole(role);
    const match = usersList.find(u => u.role === role);
    if (match) {
      setSelectedUser(match);
    }
    speakText(`Entering ${role} division viewport.`);
  };

  return (
    <div className={`min-h-screen bg-[#f8fafc] font-sans text-slate-800 flex flex-col ${lowBandwidth ? 'low-bandwidth-mode' : ''}`}>
      
      {/* Platform Header matching "Professional Polish" */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 px-4 py-3 sm:px-6 shadow-xs shrink-0">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo & Info */}
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-xs shrink-0">
              ✚
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">{t.brandName}</h1>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">{t.brandTagline}</p>
            </div>
          </div>

          {/* Quick interactive user portal role switcher */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
            <span className="text-[10px] text-slate-400 font-bold uppercase mr-1">{t.demoView}</span>
            
            <button
              id="role-patient"
              onClick={() => handleRolePreset('patient')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border flex items-center gap-1.5 ${
                currentRole === 'patient'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-slate-600 hover:bg-slate-50 border-slate-200'
              }`}
            >
              {t.patientPortal}
            </button>

            <button
              id="role-doctor"
              onClick={() => handleRolePreset('doctor')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border flex items-center gap-1.5 ${
                currentRole === 'doctor'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-slate-600 hover:bg-slate-50 border-slate-200'
              }`}
            >
              {t.doctorPanel}
            </button>

            <button
              id="role-admin"
              onClick={() => handleRolePreset('admin')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border flex items-center gap-1.5 ${
                currentRole === 'admin'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-slate-600 hover:bg-slate-50 border-slate-200'
              }`}
            >
              {t.dispenserInventory}
            </button>
          </div>

          {/* Connected Identity Info */}
          {selectedUser && (
            <div className="hidden lg:flex items-center gap-3 border-l border-slate-200 pl-4">
              <div className="text-right">
                <p className="text-xs font-bold text-slate-800">{selectedUser.name}</p>
                <p className="text-[9px] text-slate-400 uppercase font-bold tracking-wider">
                  {selectedUser.specialty ? (language === 'hi' ? 'चिकित्सक विशेष' : selectedUser.specialty) : selectedUser.village ? (language === 'hi' ? `${selectedUser.village} क्लिनिक` : selectedUser.village) : 'Community Coordinator'}
                </p>
              </div>
              <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center text-xs font-bold font-mono">
                {selectedUser.name.charAt(0)}
              </div>
            </div>
          )}

        </div>
      </header>

      {/* Network Optimizer Panel */}
      <section className="bg-slate-900 border-b border-slate-850 py-3 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <LowBandwidthToggle 
            lowBandwidth={lowBandwidth} 
            setLowBandwidth={setLowBandwidth}
            audioSpeak={audioSpeak}
            setAudioSpeak={setAudioSpeak}
            latencySimulated={latencySimulated}
            setLatencySimulated={setLatencySimulated}
            language={language}
            setLanguage={setLanguage}
          />
        </div>
      </section>

      {/* Main active platform content space */}
      <main className="flex-grow max-w-7xl w-full mx-auto p-4 sm:p-6 flex flex-col gap-6">
        
        {/* User Identity Swapper (Enables testing of multiple patient records or health workers within the selected role) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs shrink-0 flex flex-col gap-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-[10px] bg-blue-50 text-blue-700 font-bold px-2 py-0.5 rounded font-mono uppercase">{t.simulatorConsole}</span>
              <p className="text-xs text-slate-650">
                {language === 'hi' ? (
                  <>ऑफ़लाइन-प्रथम डेटाबेस सिमुलेशन में <strong className="text-slate-850 capitalize font-black">{currentRole === 'patient' ? 'मरीज' : currentRole === 'doctor' ? 'डॉक्टर' : 'स्वास्थ्य समन्वयक'}</strong> के रूप में कार्यशील। सक्रिय उपयोगकर्ता चुनें या नया उपयोगकर्ता दर्ज करें:</>
                ) : (
                  <>Operating as selected <strong className="text-slate-850 capitalize font-black">{currentRole}</strong> in the offline-first database simulation. Select active user identity or register a brand new user:</>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-slate-450 uppercase text-[10px]">{t.activeUser}</label>
                <select
                  value={selectedUser?.id || ''}
                  onChange={(e) => handleUserSwap(e.target.value)}
                  className="bg-slate-55 border border-slate-200 text-slate-750 text-xs rounded-xl p-2 focus:outline-none font-semibold cursor-pointer"
                >
                  {usersList.filter(u => u.role === currentRole).map(u => (
                    <option key={u.id} value={u.id}>
                      {u.name} {u.village ? (language === 'hi' ? `(${u.village} गांव)` : `(${u.village})`) : (u.specialty ? (language === 'hi' ? `(${u.specialty} विशेषज्ञ)` : `(${u.specialty})`) : '')}
                    </option>
                  ))}
                </select>
              </div>

              <span className="text-xs text-slate-400">{t.or}</span>

              <button
                type="button"
                onClick={() => setShowRegForm(!showRegForm)}
                className={`text-xs px-3.5 py-2 rounded-xl font-bold border transition cursor-pointer flex items-center gap-1.5 ${
                  showRegForm 
                    ? 'bg-rose-50 border-rose-200 text-rose-700' 
                    : 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100'
                }`}
              >
                {showRegForm ? t.closeForm : (currentRole === 'patient' ? t.regNewPatient : currentRole === 'doctor' ? t.regNewDoctor : t.regNewWorker)}
              </button>
            </div>
          </div>

          {/* Collapsible Registration Form for Patients, Doctors, and Outreach Workers */}
          {showRegForm && (
            <form onSubmit={handleRegisterUser} className="bg-slate-50 border border-slate-150 rounded-xl p-4 transition-all">
              <div className="border-b border-slate-200 pb-2 mb-3">
                <h4 className="font-extrabold text-[#0f172a] text-xs uppercase tracking-wide">
                  {t.regDeskTitle} ({currentRole === 'patient' ? (language === 'hi' ? 'मरीज' : 'Patient') : currentRole === 'doctor' ? (language === 'hi' ? 'डॉक्टर' : 'Doctor') : (language === 'hi' ? 'स्वास्थ्य कार्यकर्ता' : 'Health Worker')})
                </h4>
                <p className="text-[11px] text-slate-455">{t.regDeskDesc}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {/* Name */}
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-455 mb-1">{t.fullName}</label>
                  <input
                    type="text"
                    required
                    placeholder={language === 'hi' ? "उदा. सुनील देव" : "e.g. Sunil Dev"}
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-blue-500 font-semibold"
                  />
                </div>

                {/* Contact Phone */}
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-455 mb-1">{t.phoneNumber}</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 9876543210"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-blue-500 font-semibold"
                  />
                </div>

                {/* Role Specific parameters */}
                {currentRole === 'patient' && (
                  <>
                    {/* Age */}
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-455 mb-1">{t.ageYears}</label>
                      <input
                        type="number"
                        min="1"
                        max="120"
                        value={regAge}
                        onChange={(e) => setRegAge(e.target.value)}
                        className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-blue-500 font-semibold"
                      />
                    </div>

                    {/* Gender */}
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">{t.gender}</label>
                      <select
                        value={regGender}
                        onChange={(e) => setRegGender(e.target.value)}
                        className="w-full bg-white border border-slate-200 text-slate-850 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none font-semibold cursor-pointer"
                      >
                        <option value="Female">{t.genderFemale}</option>
                        <option value="Male">{t.genderMale}</option>
                        <option value="Other">{t.genderOther}</option>
                      </select>
                    </div>

                    {/* Village */}
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">{t.selectVillageCluster}</label>
                      <select
                        value={regVillage}
                        onChange={(e) => setRegVillage(e.target.value)}
                        className="w-full bg-white border border-slate-200 text-slate-850 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none font-semibold cursor-pointer"
                      >
                        <option value="Dhanpur">{language === 'hi' ? 'धनपुर (धनपुर क्लिनिक क्लस्टर)' : 'Dhanpur (Dhanpur Clinic Cluster)'}</option>
                        <option value="Bishnupur">{language === 'hi' ? 'बिष्णुपुर (बिष्णुपुर क्लिनिक क्लस्टर)' : 'Bishnupur (Bishnupur Clinic Cluster)'}</option>
                        <option value="Kalyanpur">{language === 'hi' ? 'कल्याणपुर (आउटरीच क्षेत्र)' : 'Kalyanpur (Outreach Area)'}</option>
                      </select>
                    </div>
                  </>
                )}

                {currentRole === 'doctor' && (
                  <>
                    {/* Specialty */}
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-455 mb-1">{t.clinicalSpecialty}</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Pediatrics / General Practice"
                        value={regSpecialty}
                        onChange={(e) => setRegSpecialty(e.target.value)}
                        className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-blue-500 font-semibold"
                      />
                    </div>

                    {/* Associated Hospital */}
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-455 mb-1">{t.affiliatedHospital}</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Rural Primary Clinicial Center"
                        value={regHospital}
                        onChange={(e) => setRegHospital(e.target.value)}
                        className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-blue-500 font-semibold"
                      />
                    </div>
                  </>
                )}

                {currentRole === 'admin' && (
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">{t.selectStationClinic}</label>
                    <select
                      value={regVillage}
                      onChange={(e) => setRegVillage(e.target.value)}
                      className="w-full bg-white border border-slate-200 text-slate-850 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none font-semibold cursor-pointer"
                    >
                      <option value="Dhanpur">{language === 'hi' ? 'धनपुर क्लिनिक' : 'Dhanpur Clinic'}</option>
                      <option value="Bishnupur">{language === 'hi' ? 'बिष्णुपुर क्लिनिक' : 'Bishnupur Clinic'}</option>
                    </select>
                  </div>
                )}

                {/* Submit Button */}
                <div className="sm:col-span-2 md:col-span-1 flex items-end">
                  <button
                    type="submit"
                    disabled={isRegistering}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold text-xs py-2 px-4 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    {isRegistering ? (
                      t.saving
                    ) : (
                      <>
                        {t.registerLogin}
                      </>
                    )}
                  </button>
                </div>

              </div>
            </form>
          )}
        </div>

        {/* Loading skeleton */}
        {isLoading ? (
          <div className="flex-grow flex flex-col items-center justify-center p-12 text-slate-500">
            <div className="w-8 h-8 rounded-full border-2 border-slate-300 border-t-blue-600 animate-spin mb-3"></div>
            <p className="text-sm font-semibold">Synchronizing with Regional Cloud Health Node...</p>
          </div>
        ) : (
          <div className="flex-grow">
            {currentRole === 'patient' && selectedUser && (
              <PatientPortal 
                currentUser={selectedUser} 
                consultations={consultationTickets}
                prescriptions={prescriptionList}
                adherenceLogs={adherenceLogs}
                refreshData={loadPlatformData}
                lowBandwidth={lowBandwidth}
                audioSpeak={audioSpeak}
                simulateRequest={simulateRequest}
                language={language}
              />
            )}

            {currentRole === 'doctor' && selectedUser && (
              <DoctorPortal 
                currentUser={selectedUser} 
                consultations={consultationTickets}
                prescriptions={prescriptionList}
                refreshData={loadPlatformData}
                lowBandwidth={lowBandwidth}
                audioSpeak={audioSpeak}
                simulateRequest={simulateRequest}
                language={language}
              />
            )}

            {currentRole === 'admin' && selectedUser && (
              <AdminDashboard 
                currentUser={selectedUser} 
                consultations={consultationTickets}
                prescriptions={prescriptionList}
                adherenceLogs={adherenceLogs}
                refreshData={loadPlatformData}
                lowBandwidth={lowBandwidth}
                audioSpeak={audioSpeak}
                simulateRequest={simulateRequest}
                language={language}
              />
            )}
          </div>
        )}

        {/* Low-Bandwidth Infrastructure Architecture Diagram (Minimal & Clean ASCII) */}
        {!lowBandwidth && (
          <div className="mt-8 bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 shadow-lg">
            <h4 className="font-display font-extrabold text-[#94a3b8] text-xs uppercase tracking-widest mb-3.5 flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-400" /> Low-Bandwidth Telemedicine System architecture Overview
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              
              {/* Architecture ascii flow tree description */}
              <div className="md:col-span-8 space-y-3.5 text-xs">
                <p className="text-slate-350 leading-relaxed">
                  To assure reliable clinical care in villages with severe digital literacy challenges and erratic local 2G/3G signals (latency simulator on this page replicates these conditions), the platform operates a hybrid **async payload strategy** paired with **AI-Intake Triaging**:
                </p>

                <div className="p-3 bg-slate-950/80 rounded-xl font-mono text-[11px] text-slate-300 leading-normal border border-slate-800 space-y-1">
                  <div>1. Patient submits symptoms ──▶ AI parses complaint on Node Server ──▶ Pre-fills clinical urgency cards</div>
                  <div>2. Doctor reviews case list ──▶ Transmits signed digital Rx as compact JSON payload (minimal KB weight)</div>
                  <div>3. Local Clinic Dispenser ──▶ Receives Rx offline / low-refresh list ──▶ Dispenses pills and completes transaction</div>
                </div>

                <div className="flex flex-wrap gap-4 pt-1 text-[11px] text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                    HTTPS API (Compact Payload gzip)
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                    No-Heavy-Graphics Text fallback
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                    Gemini AI Structured Triage
                  </div>
                </div>
              </div>

              {/* Server-Side Stats container */}
              <div className="md:col-span-4 bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                  <span>EDGE REFRESH STATUS</span>
                  <span className="text-emerald-400 font-bold uppercase">SECURE OK</span>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-450">Active Region:</span>
                    <span className="text-slate-200">District Primary Center</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-450">Server Frame Host:</span>
                    <span className="text-slate-200 font-mono text-[10px]">Host Port 3000 (Cloud Run)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-450">AI Triager Model:</span>
                    <span className="text-blue-400">Gemini 3.5 Flash</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800">
                  <div className="h-1.5 w-full bg-slate-850 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 w-[72%]"></div>
                  </div>
                  <p className="text-[9px] text-slate-500 mt-1 text-right">Data Payload Compression: 92% Efficiency</p>
                </div>
              </div>

            </div>
          </div>
        )}

      </main>

      {/* Platform Bottom footer / StatusBar matching "Professional Polish" */}
      <footer className="bg-white border-t border-slate-200 py-3.5 px-4 sm:px-6 mt-12 shrink-0">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] sm:text-xs text-slate-500 font-medium">
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-emerald-500" /> End-to-End SSL Cryptography</span>
            <span className="text-slate-300">|</span>
            <span>Session Ref: <span className="font-mono text-slate-800">C580B-AIS-RURAL</span></span>
            <span className="text-slate-300">|</span>
            <span>Network Latency: <span className="text-slate-800 font-semibold">{latencySimulated ? '3140ms (Rural 2G simulated)' : '120ms (Fulfillment center)'}</span></span>
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            <span>Powered by Gemini 3.5 & Node Edge Server</span>
            <span>V1.4.2-stable</span>
          </div>
        </div>
      </footer>

      {/* Floating 108/Emergency Button - Always visible, one tap */}
      <div className="fixed bottom-6 right-6 z-[90] md:bottom-8 md:right-8 flex flex-col items-end gap-2">
        <button
          id="global-sos-108-btn"
          onClick={() => setIsEmergencyOpen(true)}
          className="relative bg-rose-600 hover:bg-rose-700 text-white font-extrabold px-4 py-3 sm:px-5 sm:py-4 rounded-full shadow-2xl flex items-center justify-center gap-2 cursor-pointer transition-all duration-300 hover:scale-105 active:scale-95 border-2 border-white group"
          title={language === 'hi' ? '108 आपातकालीन सहायता दबाएं' : 'Press for 108 emergency assistance'}
        >
          {/* Animated pulse rings */}
          <span className="absolute -inset-1 rounded-full bg-rose-600 opacity-20 group-hover:opacity-40 animate-ping duration-1000"></span>
          <span className="absolute -inset-2 rounded-full bg-rose-600 opacity-10 group-hover:opacity-25 animate-ping duration-1500 delay-300"></span>
          
          <Phone className="w-5 h-5 fill-current animate-bounce shrink-0 text-white" />
          <span className="text-xs sm:text-sm uppercase tracking-wider font-sans font-black flex items-center gap-1">
            <span>SOS</span>
            <span className="bg-white/20 px-1.5 py-0.5 rounded font-mono font-black text-rose-100 border border-white/10">108</span>
          </span>
          <span className="text-[10px] sm:text-xs font-bold border-l border-rose-400/40 pl-2">
            {language === 'hi' ? 'आपातकालीन' : 'Emergency'}
          </span>
        </button>
      </div>

      {/* Global Emergency & Facility Locator Modal */}
      <EmergencyModal
        isOpen={isEmergencyOpen}
        onClose={() => setIsEmergencyOpen(false)}
        language={language}
        currentVillage={selectedUser?.village}
        audioSpeak={audioSpeak}
      />

    </div>
  );
}
