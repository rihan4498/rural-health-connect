export interface TranslationSchema {
  // Navigation & Role presets
  brandName: string;
  brandTagline: string;
  demoView: string;
  patientPortal: string;
  doctorPanel: string;
  dispenserInventory: string;
  activeUser: string;
  or: string;
  
  // Simulator & Registration Console
  simulatorConsole: string;
  simulatorDesc: string;
  closeForm: string;
  regNewPatient: string;
  regNewDoctor: string;
  regNewWorker: string;
  regDeskTitle: string;
  regDeskDesc: string;
  fullName: string;
  phoneNumber: string;
  ageYears: string;
  gender: string;
  genderFemale: string;
  genderMale: string;
  genderOther: string;
  selectVillageCluster: string;
  clinicalSpecialty: string;
  affiliatedHospital: string;
  selectStationClinic: string;
  saving: string;
  registerLogin: string;

  // Network State (LowBandwidthToggle)
  networkState: string;
  standardMode: string;
  optimizedRural: string;
  adjustControls: string;
  textModeActive: string;
  latencySimulated: string;
  latencyOn: string;
  liveLatency: string;
  voiceGuideOn: string;
  speakUi: string;

  // Patient Portal
  triageSystem: string;
  triageSystemSub: string;
  symptomSheetTitle: string;
  symptomSheetDesc: string;
  selectPresetSymptom: string;
  orEnterCustom: string;
  describeSymptomsPlaceholder: string;
  lowBandwidthInputTip: string;
  submitSymptomsBtn: string;
  submittingSymptom: string;
  medicalChatTitle: string;
  medicalChatDesc: string;
  yourConsultHistory: string;
  noPreviousConsult: string;
  diagnosisLabel: string;
  doctorNotesLabel: string;
  medsPrescribedLabel: string;
  chatPlaceholder: string;
  sendBtn: string;
  sendingBtn: string;
  presetWarningHeader: string;
  presetWarningDesc: string;

  // Daily Compliance & Prescriptions
  compliancePortal: string;
  dotsProgram: string;
  complianceTitle: string;
  complianceDesc: string;
  todaysRecord: string;
  dosesLoggedToday: string;
  noActiveMeds: string;
  prescribedRecordBy: string;
  primaryDiagnosis: string;
  dateLabel: string;
  localTranslation: string;
  prescribedMedicines: string;
  dailyComplianceTracker: string;
  dailyComplianceInstruction: string;
  morning: string;
  noon: string;
  night: string;
  checkOff: string;
  dotsOk: string;
  taken: string;
  clinicalNotesAdvice: string;
  activeTranslateText: string;
  readTranslationAloud: string;

  // Doctor Portal
  medicalConsultationDesk: string;
  doctorDeskDesc: string;
  pendingQueue: string;
  activeTriageSymptoms: string;
  providedByPatient: string;
  aiInsightsHeader: string;
  aiSuggestedTreatment: string;
  urgencyLevel: string;
  triageQuestionsHeader: string;
  writePrescriptionTitle: string;
  medicationName: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
  clinicalAdvisoryNotes: string;
  completeConsultationBtn: string;
  consultationSaving: string;
  writeResponseChat: string;
  doctorPortalTitle: string;

  // Dispenser & Inventory (Admin Portal)
  inventoryTitle: string;
  inventoryDesc: string;
  stockpileStatus: string;
  dispenseMedsTitle: string;
  qtyToDispense: string;
  verifyObservedIntake: string;
  dotsActiveComplianceFieldTracker: string;
  outreachCompliance: string;
  villageMedicationComplianceLog: string;
  villageMedicationDesc: string;
  allVillages: string;
  patientNameVillage: string;
  prescriptionMedication: string;
  targetSlot: string;
  selfLoggedState: string;
  complianceVerificationStatus: string;
  protocolActions: string;
  noAdherenceLogs: string;
  loggedTaken: string;
  notMarkedTakenYet: string;
  verifiedDotsOk: string;
  witnessedBy: string;
  pendingObservedConfirm: string;
  complianceAuditClosed: string;
  restockStockpile: string;
}

export const translations: { en: TranslationSchema; hi: TranslationSchema } = {
  en: {
    brandName: "RuralHealth Connect",
    brandTagline: "Health-Tech Telemedicine Service / V1.0",
    demoView: "Demo View:",
    patientPortal: "👤 Patient Portal",
    doctorPanel: "🩺 Doctor Panel",
    dispenserInventory: "📦 Dispenser & Inventory",
    activeUser: "Active User:",
    or: "or",

    simulatorConsole: "SIMULATOR CONSOLE",
    simulatorDesc: "Operating as selected identity in the offline-first database simulation. Select active user identity or register a brand new user:",
    closeForm: "✕ Close Form",
    regNewPatient: "✚ Register New Patient",
    regNewDoctor: "✚ Register New Doctor",
    regNewWorker: "✚ Register New Outreach Worker",
    regDeskTitle: "New User Registration Desk",
    regDeskDesc: "Please fill out the following credentials to register in the central index.",
    fullName: "Full Name",
    phoneNumber: "Phone Number",
    ageYears: "Age (Years)",
    gender: "Gender",
    genderFemale: "Female",
    genderMale: "Male",
    genderOther: "Other",
    selectVillageCluster: "Select Village Cluster",
    clinicalSpecialty: "Clinical Specialty",
    affiliatedHospital: "Affiliated Hospital",
    selectStationClinic: "Select Station Clinic",
    saving: "Saving...",
    registerLogin: "✓ Register & Login",

    networkState: "Network State",
    standardMode: "⚡ Standard Mode",
    optimizedRural: "Optimized Rural 2G/3G",
    adjustControls: "Adjust controls to simulate remote healthcare center constraints.",
    textModeActive: "⚡ 2G Text Mode (Active)",
    latencySimulated: "3000ms Delay On",
    latencyOn: "Network delay simulation on",
    liveLatency: "⏳ Live Latency",
    voiceGuideOn: "🔊 Voice Guide ON",
    speakUi: "🔇 Speak UI",

    triageSystem: "Symptom Triage Assistant (Gemini AI Powered)",
    triageSystemSub: "Speak or fill your symptoms. The system runs on very low data.",
    symptomSheetTitle: "Your Health Symptom Sheet",
    symptomSheetDesc: "Select a typical symptom preset or type a custom description. This auto-triages with clinic doctors.",
    selectPresetSymptom: "Select a typical symptom template:",
    orEnterCustom: "Or enter custom symptom details below:",
    describeSymptomsPlaceholder: "Briefly describe how you are feeling (e.g., fever since 2 days, persistent cough, chest heaviness)...",
    lowBandwidthInputTip: "ℹ Low-bandwidth text input active. Image attachment bypassed for connection speed.",
    submitSymptomsBtn: "Submit Symptoms to Doctors",
    submittingSymptom: "Submitting to Doctor queue...",
    medicalChatTitle: "Tele-Health Medical Desk Chat",
    medicalChatDesc: "Text chat with your remote treating doctor.",
    yourConsultHistory: "Your Consultation Records & History",
    noPreviousConsult: "No previous consultations completed yet.",
    diagnosisLabel: "Diagnosis:",
    doctorNotesLabel: "Doctor Treatment Notes:",
    medsPrescribedLabel: "Medicines Prescribed:",
    chatPlaceholder: "Type your query to doctor here...",
    sendBtn: "Send",
    sendingBtn: "Sending...",
    presetWarningHeader: "Emergency Medical Advisory Alert",
    presetWarningDesc: "High key threat signatures detected! Please drink clean fluids, notify village health worker Sunita, and prepare to travel to Bishnupur Clinic immediately.",

    compliancePortal: "COMPLIANCE PORTAL",
    dotsProgram: "DOTS Program (Directly Observed Therapy)",
    complianceTitle: "Your Active Prescribed Medications & Daily Intake Log",
    complianceDesc: "Track and log your morning, noon, and evening pill doses directly. Click Languages icon to translate doctor's notes.",
    todaysRecord: "TODAY'S RECORD",
    dosesLoggedToday: "Doses Logged",
    noActiveMeds: "No active medications prescribed yet. When a doctor writes a prescription for your consult, it will appear here instantly.",
    prescribedRecordBy: "Prescribing Record by",
    primaryDiagnosis: "Primary Diagnosis",
    dateLabel: "Date",
    localTranslation: "Local Translation",
    prescribedMedicines: "Prescribed Medicines",
    dailyComplianceTracker: "Daily Compliance Tracker (Today)",
    dailyComplianceInstruction: "Mark off your medicine slots as soon as you take them. This notifies the village coordinator:",
    morning: "Morning",
    noon: "Noon",
    night: "Night",
    checkOff: "Check Off",
    dotsOk: "✓ DOTS OK",
    taken: "✓ Taken",
    clinicalNotesAdvice: "Clinical Notes / Take Advice:",
    activeTranslateText: "✦ Active Translate to Spanish/Hindi/etc. (Gemini AI)",
    readTranslationAloud: "🔊 Read Translation Aloud",

    medicalConsultationDesk: "Clinical Consultation Desk",
    doctorDeskDesc: "Review and consult tele-health triage tickets coming from rural villages. Use Gemini AI medical support insights to expedite treatment paths.",
    pendingQueue: "Pending Patient Care Queue",
    activeTriageSymptoms: "Active Triage Symptoms",
    providedByPatient: "Provided by Patient:",
    aiInsightsHeader: "Clinical Support Assistant (Gemini AI)",
    aiSuggestedTreatment: "AI Suggested Support Path",
    urgencyLevel: "Diagnostic Urgency Level",
    triageQuestionsHeader: "Intake Triage Questions (Ask Patient)",
    writePrescriptionTitle: "Write E-Prescription & Pharmacy Dispatch",
    medicationName: "Medication Name",
    dosage: "Dosage",
    frequency: "Frequency",
    duration: "Duration",
    instructions: "Instructions",
    clinicalAdvisoryNotes: "Clinical Notes & Advisories",
    completeConsultationBtn: "✓ Complete Consultation & Dispatch Prescriptions",
    consultationSaving: "Saving prescribed files...",
    writeResponseChat: "Response / Chat message to Patient:",
    doctorPortalTitle: "Treating Doctor Portal",

    inventoryTitle: "Sub-Center Stockpile Ledger",
    inventoryDesc: "Review local medicine inventories for rural sub-centers.",
    stockpileStatus: "Stockpile Status",
    dispenseMedsTitle: "Dispense Medication to Patient",
    qtyToDispense: "Qty to Dispense",
    verifyObservedIntake: "Verify Observed Intake",
    dotsActiveComplianceFieldTracker: "DIRECTLY OBSERVED THERAPY (DOTS)",
    outreachCompliance: "Outreach Compliance",
    villageMedicationComplianceLog: "Village Patient Medication Compliance Log",
    villageMedicationDesc: "Audits remote patient self-assessment logs. Click 'Verify Observed Intake' during village health home checks to certify compliance.",
    allVillages: "All Villages",
    patientNameVillage: "Patient Name & Village",
    prescriptionMedication: "Prescription & Medication",
    targetSlot: "Target Slot",
    selfLoggedState: "Self-Logged State",
    complianceVerificationStatus: "Compliance Verification Status",
    protocolActions: "Protocol Actions",
    noAdherenceLogs: "No medication adherence logs registered in central node.",
    loggedTaken: "Logged Taken",
    notMarkedTakenYet: "Not marked taken yet",
    verifiedDotsOk: "✓ Verified (DOTS OK)",
    witnessedBy: "Witnessed by:",
    pendingObservedConfirm: "⚠ Pending Observed Confirm",
    complianceAuditClosed: "✓ Compliance Audit Closed",
    restockStockpile: "Restock Stockpile"
  },
  hi: {
    brandName: "ग्रामीणस्वास्थ्य कनेक्ट",
    brandTagline: "हेल्थ-टेक टेलीमेडिसिन सेवा / V1.0",
    demoView: "डेमो व्यू:",
    patientPortal: "👤 मरीज पोर्टल (Patient)",
    doctorPanel: "🩺 डॉक्टर पैनल (Doctor)",
    dispenserInventory: "📦 दवा वितरण एवं सूची",
    activeUser: "सक्रिय उपयोगकर्ता:",
    or: "या",

    simulatorConsole: "सिम्युलेटर कंसोल",
    simulatorDesc: "ऑफ़लाइन-प्रथम डेटाबेस सिमुलेशन में चयनित पहचान के रूप में कार्य करना। सक्रिय उपयोगकर्ता चुनें या नया उपयोगकर्ता पंजीकृत करें:",
    closeForm: "✕ फॉर्म बंद करें",
    regNewPatient: "✚ नया मरीज पंजीकृत करें",
    regNewDoctor: "✚ नया डॉक्टर पंजीकृत करें",
    regNewWorker: "✚ नया स्वास्थ्य कार्यकर्ता पंजीकृत करें",
    regDeskTitle: "नया उपयोगकर्ता पंजीकरण डेस्क",
    regDeskDesc: "केंद्रीय सूचकांक (Central Index) में पंजीकरण के लिए कृपया निम्नलिखित जानकारी भरें।",
    fullName: "पूरा नाम",
    phoneNumber: "फोन नंबर",
    ageYears: "आयु (वर्ष)",
    gender: "लिंग",
    genderFemale: "महिला",
    genderMale: "पुरुष",
    genderOther: "अन्य",
    selectVillageCluster: "ग्राम क्लस्टर चुनें",
    clinicalSpecialty: "चिकित्सीय विशेषता",
    affiliatedHospital: "संबद्ध अस्पताल",
    selectStationClinic: "स्टेशन क्लिनिक चुनें",
    saving: "सहेज रहा है...",
    registerLogin: "✓ पंजीकरण और लॉगिन",

    networkState: "नेटवर्क स्थिति",
    standardMode: "⚡ मानक मोड (Standard)",
    optimizedRural: "अनुकूलित ग्रामीण 2G/3G",
    adjustControls: "दूरदराज के स्वास्थ्य केंद्र की सीमाओं का अनुकरण करने के लिए नियंत्रणों को समायोजित करें।",
    textModeActive: "⚡ 2G टेक्स्ट मोड (सक्रिय)",
    latencySimulated: "3000ms विलंब चालू",
    latencyOn: "नेटवर्क विलंब सिमुलेशन चालू",
    liveLatency: "⏳ लाइव लेटेंसी",
    voiceGuideOn: "🔊 वॉयस गाइड चालू",
    speakUi: "🔇 बोले UI",

    triageSystem: "लक्षण ट्राइएज सहायक (जेमिनी एआई द्वारा संचालित)",
    triageSystemSub: "बोलें या अपने लक्षणों को भरें। यह प्रणाली बहुत कम इंटरनेट डेटा पर चलती है।",
    symptomSheetTitle: "आपका स्वास्थ्य लक्षण पत्र",
    symptomSheetDesc: "एक सामान्य लक्षण प्रीसेट चुनें या एक कस्टम विवरण दर्ज करें। यह स्वचालित रूप से क्लिनिक डॉक्टरों के पास जाता है।",
    selectPresetSymptom: "एक सामान्य लक्षण टेम्पलेट चुनें:",
    orEnterCustom: "या नीचे कस्टम लक्षण विवरण दर्ज करें:",
    describeSymptomsPlaceholder: "संक्षेप में वर्णन करें कि आप कैसा महसूस कर रहे हैं (जैसे, 2 दिनों से बुखार, लगातार खांसी, छाती में भारीपन)...",
    lowBandwidthInputTip: "ℹ कम-बैंडविड्थ टेक्स्ट इनपुट सक्रिय। कनेक्शन की गति के लिए इमेज अटैचमेंट को छोड़ दिया गया है।",
    submitSymptomsBtn: "डॉक्टरों को लक्षण जमा करें",
    submittingSymptom: "डॉक्टर कतार में जमा किया जा रहा है...",
    medicalChatTitle: "टेली-हेल्थ मेडिकल डेस्क चैट",
    medicalChatDesc: "अपने इलाज करने वाले दूरदराज के डॉक्टर के साथ टेक्स्ट चैट करें।",
    yourConsultHistory: "आपके परामर्श रिकॉर्ड और इतिहास",
    noPreviousConsult: "अभी तक कोई पिछला परामर्श पूरा नहीं हुआ है।",
    diagnosisLabel: "निदान (Diagnosis):",
    doctorNotesLabel: "डॉक्टर के उपचार नोट्स:",
    medsPrescribedLabel: "दी गई दवाएं:",
    chatPlaceholder: "डॉक्टर के लिए अपना प्रश्न यहाँ लिखें...",
    sendBtn: "भेजें",
    sendingBtn: "भेजा जा रहा है...",
    presetWarningHeader: "आपातकालीन चिकित्सा सलाह चेतावनी",
    presetWarningDesc: "गंभीर खतरे के संकेत मिले हैं! कृपया साफ तरल पदार्थ पिएं, ग्राम स्वास्थ्य कार्यकर्ता सुनीता को सूचित करें, और तुरंत बिष्णुपुर क्लिनिक जाने की तैयारी करें।",

    compliancePortal: "अनुपालन पोर्टल (Compliance Portal)",
    dotsProgram: "डॉट्स कार्यक्रम (सीधे तौर पर देखी जाने वाली दवा चिकित्सा - DOTS)",
    complianceTitle: "आपकी सक्रिय निर्धारित दवाएं और दैनिक खुराक लॉग",
    complianceDesc: "अपनी सुबह, दोपहर और शाम की दवा की खुराक को सीधे ट्रैक और लॉग करें। डॉक्टर के नोट्स का अनुवाद करने के लिए भाषा वाले आइकन पर क्लिक करें।",
    todaysRecord: "आज का रिकॉर्ड",
    dosesLoggedToday: "खुराक दर्ज की गई",
    noActiveMeds: "अभी तक कोई सक्रिय दवाएं निर्धारित नहीं की गई हैं। जब कोई डॉक्टर आपके परामर्श के लिए नुस्खा लिखेगा, तो वह तुरंत यहां दिखाई देगा।",
    prescribedRecordBy: "दवा पर्चा चिकित्सक द्वारा",
    primaryDiagnosis: "प्राथमिक निदान",
    dateLabel: "दिनांक",
    localTranslation: "स्थानीय अनुवाद",
    prescribedMedicines: "निर्धारित दवाएं",
    dailyComplianceTracker: "दैनिक दवा अनुपालन ट्रैकर (आज)",
    dailyComplianceInstruction: "जैसे ही आप अपनी दवा लेते हैं, दवा के स्लॉट पर टिक करें। यह गांव के स्वास्थ्य समन्वयक को सूचित करता है:",
    morning: "सुबह",
    noon: "दोपहर",
    night: "रात",
    checkOff: "मार्क करें",
    dotsOk: "✓ डॉट्स OK",
    taken: "✓ ली गई",
    clinicalNotesAdvice: "चिकित्कीय नोट्स / महत्वपूर्ण सलाह:",
    activeTranslateText: "✦ स्पेनिश/हिंदी आदि में सक्रिय अनुवाद (जेमिनी एआई)",
    readTranslationAloud: "🔊 अनुवाद जोर से पढ़ें",

    medicalConsultationDesk: "चिकित्सा परामर्श डेस्क",
    doctorDeskDesc: "ग्रामीण गांवों से आने वाले टेली-हेल्थ ट्राइएज टिकटों की समीक्षा करें और परामर्श दें। उपचार में तेजी लाने के लिए जेमिनी एआई चिकित्सा सहायता अंतर्दृष्टि का उपयोग करें।",
    pendingQueue: "लंबित मरीज देखभाल कतार (Queue)",
    activeTriageSymptoms: "सक्रिय ट्राइएज लक्षण",
    providedByPatient: "मरीज द्वारा प्रदान किया गया:",
    aiInsightsHeader: "चिकित्सीय सहायता सहायक (जेमिनी एआई)",
    aiSuggestedTreatment: "एआई द्वारा सुझाया गया उपचार पथ",
    urgencyLevel: "निदान की तात्कालिकता का स्तर",
    triageQuestionsHeader: "विशेष ट्राइएज प्रश्न (मरीज से पूछने के लिए)",
    writePrescriptionTitle: "ई-प्रिस्क्रिप्शन लिखें और फार्मेसी भेजें",
    medicationName: "दवा का नाम",
    dosage: "खुराक (Dosage)",
    frequency: "फ्रीक्वेंसी",
    duration: "अवधि (Duration)",
    instructions: "विशेष निर्देश",
    clinicalAdvisoryNotes: "चिकित्सीय नोट्स और परामर्श सलाह",
    completeConsultationBtn: "✓ परामर्श पूरा करें और फार्मेसी को दवा भेजें",
    consultationSaving: "निर्धारित दवाएं सहेजी जा रही हैं...",
    writeResponseChat: "मरीज के लिए प्रतिक्रिया / चैट संदेश:",
    doctorPortalTitle: "उपचार करने वाला डॉक्टर पोर्टल",

    inventoryTitle: "उप-केंद्र दवा भंडार बही",
    inventoryDesc: "ग्रामीण उप-केंद्रों के लिए स्थानीय दवा स्टॉक की समीक्षा करें।",
    stockpileStatus: "स्टॉक की स्थिति",
    dispenseMedsTitle: "मरीज को दवा वितरित करें",
    qtyToDispense: "वितरण मात्रा",
    verifyObservedIntake: "देखी गई दवा खुराक को सत्यापित करें",
    dotsActiveComplianceFieldTracker: "सीधे देखी जाने वाली दवा (DOTS)",
    outreachCompliance: "आउटरीच अनुपालन",
    villageMedicationComplianceLog: "ग्राम मरीज दवा अनुपालन लॉग",
    villageMedicationDesc: "दूरदराज के मरीजों की दवा खुराकों की स्व-मूल्यांकन रिपोर्ट की जाँच करें। अनुपालन को सत्यापित करने के लिए गांव के घरों के दौरों के दौरान 'देखी गई दवा खुराक को सत्यापित करें' पर क्लिक करें।",
    allVillages: "सभी गांव",
    patientNameVillage: "मरीज का नाम और गांव",
    prescriptionMedication: "दवा पर्चा और चिकित्सा",
    targetSlot: "नियत समय",
    selfLoggedState: "मरीज की रिपोर्ट",
    complianceVerificationStatus: "अनुपालन सत्यापन स्थिति",
    protocolActions: "प्रोटोकॉल क्रियाएं",
    noAdherenceLogs: "कोई दवा अनुपालन लॉग पंजीकृत नहीं है।",
    loggedTaken: "ली गई दर्ज की गई",
    notMarkedTakenYet: "अभी तक नहीं ली गई",
    verifiedDotsOk: "✓ सत्यापित किया गया (DOTS OK)",
    witnessedBy: "गवाह:",
    pendingObservedConfirm: "⚠ भौतिक पुष्टि की प्रतीक्षा है",
    complianceAuditClosed: "✓ अनुपालन लेखा परीक्षा बंद है",
    restockStockpile: "स्टॉक को पुन: स्टॉक करें"
  }
};
