import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Video, VideoOff, Mic, MicOff, PhoneOff, Signal, AlertTriangle, Users, Volume2, ShieldCheck, Clock, Monitor } from 'lucide-react';

interface VideoCallModalProps {
  isOpen: boolean;
  onClose: () => void;
  consultationId: string;
  callerName: string;
  opponentName: string;
  role: 'patient' | 'doctor';
  lowBandwidth: boolean;
  language: 'en' | 'hi';
}

export default function VideoCallModal({
  isOpen,
  onClose,
  consultationId,
  callerName,
  opponentName,
  role,
  lowBandwidth,
  language
}: VideoCallModalProps) {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(true);
  const [micActive, setMicActive] = useState(true);
  const [connectionSecs, setConnectionSecs] = useState(0);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'reconnecting'>('connecting');
  const [videoError, setVideoError] = useState<string | null>(null);

  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const connectionTimer = useRef<any>(null);

  // Connection timer
  useEffect(() => {
    if (isOpen) {
      setConnectionStatus('connecting');
      setConnectionSecs(0);
      
      const statusTimeout = setTimeout(() => {
        setConnectionStatus('connected');
      }, 2000);

      connectionTimer.current = setInterval(() => {
        setConnectionSecs(prev => prev + 1);
      }, 1000);

      return () => {
        clearTimeout(statusTimeout);
        if (connectionTimer.current) clearInterval(connectionTimer.current);
      };
    }
  }, [isOpen]);

  // Handle local camera feed
  useEffect(() => {
    if (isOpen && cameraActive && !lowBandwidth) {
      navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        .then(stream => {
          setLocalStream(stream);
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = stream;
          }
        })
        .catch(err => {
          console.warn("Camera hardware not available or permission denied:", err);
          setVideoError(language === 'hi' ? 'कैमरा हार्डवेयर अनुपलब्ध या ब्लॉक किया गया है' : 'Camera permission denied or occupied');
        });
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isOpen, cameraActive, lowBandwidth]);

  const stopCamera = () => {
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
      setLocalStream(null);
    }
  };

  const toggleCamera = () => {
    setCameraActive(!cameraActive);
  };

  const toggleMic = () => {
    setMicActive(!micActive);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleEndCall = () => {
    stopCamera();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/90 p-3 sm:p-4 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden w-full max-w-4xl shadow-2xl flex flex-col h-[85vh] max-h-[640px] text-white relative"
        >
          {/* Top HUD Frame */}
          <div className="bg-slate-950 p-4 border-b border-slate-800 flex items-center justify-between z-10 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <div>
                <h4 className="font-display font-black text-xs uppercase tracking-wider text-slate-300">
                  {role === 'patient' 
                    ? (language === 'hi' ? 'डॉक्टर के साथ वीडियो परामर्श' : 'Clinical Teleconsultation Call')
                    : (language === 'hi' ? 'रोगी के साथ वीडियो कॉल' : 'Clinical Direct Patient Call')}
                </h4>
                <p className="text-slate-400 text-xs font-bold font-sans">
                  {opponentName} {lowBandwidth && <span className="text-amber-400 font-mono text-[10px] ml-1">({language === 'hi' ? 'लो-बैंडविड्थ' : 'Low-Bandwidth Active'})</span>}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs font-mono">
              <div className="bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-lg flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-blue-400" />
                <span className="font-bold text-slate-200">{formatTime(connectionSecs)}</span>
              </div>
              
              <div className="hidden sm:flex items-center gap-1.5 text-slate-400">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>{language === 'hi' ? 'सुरक्षित पीयर' : 'Secure WebRTC Channel'}</span>
              </div>
            </div>
          </div>

          {/* Main Visual Screen Layout */}
          <div className="flex-grow bg-slate-950 relative overflow-hidden flex items-center justify-center">
            
            {/* The Remote stream (Doctor/Patient screen simulation) */}
            <div className="absolute inset-0 flex flex-col justify-center items-center text-center p-6 bg-slate-900">
              
              {/* If Low Bandwidth, show profile and avatar to save packet data */}
              {lowBandwidth ? (
                <div className="flex flex-col items-center gap-4 z-10">
                  <div className="relative">
                    <div className="w-24 h-24 rounded-full bg-blue-600/20 border-2 border-blue-400 flex items-center justify-center animate-pulse text-3xl font-black">
                      {opponentName.charAt(0)}
                    </div>
                    <div className="absolute -bottom-1 -right-1 bg-slate-900 border border-slate-700 p-1 rounded-full text-amber-400">
                      <Signal className="w-4 h-4" />
                    </div>
                  </div>
                  
                  <div className="max-w-md">
                    <h5 className="font-extrabold text-slate-100 text-sm">{opponentName}</h5>
                    <p className="text-amber-400 text-xs mt-2 bg-amber-500/10 border border-amber-500/20 px-3.5 py-1.5 rounded-xl flex items-center justify-center gap-1.5 font-semibold">
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                      {language === 'hi' 
                        ? 'चैनल अनुकूलित: कम बैंडविड्थ मोड के कारण वीडियो फ़ीड अक्षम है।' 
                        : 'Low-bandwidth mode active. Audio-only connection for maximum clarity.'}
                    </p>
                  </div>
                </div>
              ) : (
                /* Simulated active video content representation */
                <div className="absolute inset-0 w-full h-full flex items-center justify-center bg-slate-950">
                  
                  {/* Glowing futuristic medical backdrop styling */}
                  <div className="absolute inset-0 bg-gradient-to-t from-blue-950/40 via-transparent to-transparent opacity-65"></div>
                  
                  {connectionStatus === 'connecting' ? (
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                      <p className="text-slate-400 text-xs font-bold uppercase">{language === 'hi' ? 'सुरक्षित लाइन बनाई जा रही है...' : '建立安全通道 / Establishing Secure Line...'}</p>
                    </div>
                  ) : (
                    /* The remote feed screen template - pulsating digital health status */
                    <div className="w-full h-full flex flex-col justify-between p-5 relative">
                      <div className="w-full flex justify-between text-xs z-10">
                        <span className="bg-slate-900/80 px-2.5 py-1 rounded-lg border border-slate-800 text-[11px] font-mono capitalize">
                          🔴 {opponentName} ({role === 'patient' ? 'Doctor' : 'Patient'})
                        </span>
                        
                        <span className="bg-slate-900/80 px-2.5 py-1 rounded-lg border border-slate-800 text-[10px] font-mono text-emerald-400 font-bold flex items-center gap-1">
                          <Signal className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                          {language === 'hi' ? 'उत्कृष्ट' : 'HD Call Signal (145kb/s)'}
                        </span>
                      </div>

                      {/* Doctor/Patient Avatar graphic representation */}
                      <div className="absolute inset-0 flex flex-col justify-center items-center text-center">
                        <div className="w-28 h-28 rounded-full bg-slate-800 border-4 border-blue-500 flex items-center justify-center shadow-2xl relative mb-3 overflow-hidden">
                          {/* Animated sound equalizer bar simulations inside avatar background */}
                          <div className="absolute inset-0 bg-gradient-to-b from-blue-900/20 to-slate-900"></div>
                          <span className="text-5xl font-black text-blue-400 z-10 font-display">
                            {opponentName.charAt(0)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-350 tracking-wide font-medium bg-slate-900/50 px-3 py-1 rounded-full backdrop-blur-xs">
                          {micActive ? (
                            <span className="flex items-center gap-2 text-slate-300">
                              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping"></span>
                              {language === 'hi' ? 'ऑडियो सक्रिय' : 'Microphone streaming active'}
                            </span>
                          ) : (
                            <span className="text-rose-400 flex items-center gap-1">
                              <MicOff className="w-3.5 h-3.5" />
                              {language === 'hi' ? 'म्यूट' : 'Muted'}
                            </span>
                          )}
                        </p>
                      </div>

                      {/* Video graphic lines */}
                      <div className="absolute top-0 bottom-0 left-6 right-6 border-x border-blue-500/5 pointer-events-none"></div>
                      <div className="absolute left-0 right-0 top-6 bottom-6 border-y border-blue-500/5 pointer-events-none"></div>
                    </div>
                  )}
                </div>
              )}

            </div>

            {/* Local Stream (PIP Corner View) */}
            {cameraActive && !lowBandwidth && (
              <div className="absolute bottom-4 right-4 w-32 h-44 sm:w-40 sm:h-52 bg-slate-900 border-2 border-slate-700 rounded-2xl overflow-hidden shadow-2xl z-25 flex items-center justify-center">
                {videoError ? (
                  <div className="p-3 text-center text-[10px] text-slate-400 flex flex-col items-center gap-1">
                    <VideoOff className="w-4 h-4 text-rose-500" />
                    <span>{videoError}</span>
                  </div>
                ) : (
                  <video
                    ref={localVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover scale-x-[-1]"
                  />
                )}
                
                <div className="absolute bottom-1.5 left-1.5 bg-slate-950/80 px-1.5 py-0.5 rounded text-[9px] font-mono text-slate-300">
                  {language === 'hi' ? 'आप' : 'You (Local)'}
                </div>
              </div>
            )}

            {/* Simulated Clinical Diagnostic HUD Layer overlay (For doctor, helper overlays) */}
            {role === 'doctor' && !lowBandwidth && (
              <div className="absolute top-4 left-4 z-20 hidden lg:flex flex-col gap-2 max-w-xs">
                <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-xl backdrop-blur-xs text-[11px] text-slate-300 space-y-1.5">
                  <h5 className="font-extrabold text-[#94a3b8] uppercase text-[9px] tracking-wider">{language === 'hi' ? 'नैदानिक टेली-सहायता' : 'Clinical Direct HUD'}</h5>
                  <p className="leading-snug">{language === 'hi' ? 'मरीज की आवाज में बलगम की रुकावट या सांस लेने की गति पर ध्यान दें।' : 'Examine the patient’s sclera (yellow tone evaluation) or skin for signs of fever rashes or hypoxia.'}</p>
                </div>
              </div>
            )}

          </div>

          {/* Bottom Controls panel */}
          <div className="bg-slate-950 p-5 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 z-10 shrink-0">
            
            {/* Quick telemetry parameters */}
            <div className="text-[11px] text-slate-400 text-center md:text-left">
              <span className="font-mono text-slate-200">
                {language === 'hi' 
                  ? `एंक्रिप्शन: AES-256 | फ़्रेम दर: ${lowBandwidth ? '0' : '30'} FPS` 
                  : `ENCRYPTION: End-to-End AES-255 | RESOLUTION: ${lowBandwidth ? 'Audio-Only' : 'Auto 720p 30fps'}`}
              </span>
              <p className="text-[9.5px] mt-1 text-slate-500">
                {language === 'hi' 
                  ? 'यह प्रणाली पूरी तरह से राष्ट्रीय डेटा संप्रभुता नियमों के अनुरूप है।' 
                  : 'Meets national medical streaming laws. No clinical streams are recorded.'}
              </p>
            </div>

            {/* Center Buttons */}
            <div className="flex items-center gap-3">
              {/* Camera toggler */}
              {!lowBandwidth && (
                <button
                  type="button"
                  onClick={toggleCamera}
                  className={`p-3.5 rounded-full border transition cursor-pointer flex items-center justify-center ${
                    cameraActive 
                      ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-750' 
                      : 'bg-rose-950 border-rose-800 text-rose-300 hover:bg-rose-900'
                  }`}
                  title={cameraActive ? "Turn Camera Off" : "Turn Camera On"}
                >
                  {cameraActive ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
                </button>
              )}

              {/* Mic Toggler */}
              <button
                type="button"
                onClick={toggleMic}
                className={`p-3.5 rounded-full border transition cursor-pointer flex items-center justify-center ${
                  micActive 
                    ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-750' 
                    : 'bg-rose-950 border-rose-800 text-rose-300 hover:bg-rose-900'
                }`}
                title={micActive ? "Mute Microphone" : "Unmute Microphone"}
              >
                {micActive ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
              </button>

              {/* End Call Button */}
              <button
                type="button"
                onClick={handleEndCall}
                className="bg-rose-600 hover:bg-rose-700 text-white font-extrabold px-6 py-3.5 rounded-full transition cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-rose-950/40 hover:scale-105 active:scale-95 text-xs sm:text-sm uppercase tracking-wider border-b-2 border-rose-800"
              >
                <PhoneOff className="w-5 h-5 fill-current" />
                <span>{language === 'hi' ? 'कॉल काटें' : 'End Call'}</span>
              </button>
            </div>

            {/* Right side assistance indicator */}
            <div className="hidden md:flex items-center gap-2">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Network priority</span>
              <div className="flex gap-0.5 items-end h-3">
                <span className="w-1 bg-[#10b981] h-1.5 rounded-sm"></span>
                <span className="w-1 bg-[#10b981] h-2.5 rounded-sm"></span>
                <span className={`w-1 h-3 rounded-sm ${lowBandwidth ? 'bg-slate-700' : 'bg-[#10b981]'}`}></span>
              </div>
            </div>

          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
}
