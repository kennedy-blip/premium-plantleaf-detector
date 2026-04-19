import { useState, useCallback, useEffect } from 'react';
import {
  Leaf, Camera, History, ShoppingBag, CloudSun, BookOpen,
  RefreshCw, AlertCircle, MessageCircle, ChevronLeft, Sparkles, Upload,
} from 'lucide-react';
import { AppTab, DiagnosisResult, ScanRecord } from './types';
import { analyzePlantImage, waitForPuter } from './services/aiService';
import { DEMO_DIAGNOSES, getDemoImageUrl } from './data/demoData';
import { saveScanRecord, getScanHistory } from './services/localStorageService';
import CameraScanner from './components/CameraScanner';
import DiagnosisCard from './components/DiagnosisCard';
import ChatModal from './components/ChatModal';
import WeatherPanel from './components/WeatherPanel';
import HistoryPanel from './components/HistoryPanel';
import MarketPanel from './components/MarketPanel';
import LearnPanel from './components/LearnPanel';

type AiStatus = 'loading' | 'ready' | 'error';

export default function App() {
  const [activeTab, setActiveTab]       = useState<AppTab>('scan');
  const [capturedImage, setCapturedImage] = useState<{ base64: string; mimeType: string; previewUrl: string } | null>(null);
  const [isAnalyzing, setIsAnalyzing]   = useState(false);
  const [diagnosis, setDiagnosis]       = useState<DiagnosisResult | null>(null);
  const [error, setError]               = useState<string | null>(null);
  const [showChat, setShowChat]         = useState(false);
  const [chatInitMsg, setChatInitMsg]   = useState<string | undefined>();
  const [scanHistory, setScanHistory]   = useState<ScanRecord[]>([]);
  const [savedRecord, setSavedRecord]   = useState<ScanRecord | null>(null);
  const [aiStatus, setAiStatus]         = useState<AiStatus>('loading');
  const [scannerKey, setScannerKey]     = useState(0); // increment to reset CameraScanner

  // Load history & warm up Puter.js
  useEffect(() => {
    setScanHistory(getScanHistory());
    waitForPuter()
      .then(() => setAiStatus('ready'))
      .catch(() => setAiStatus('error'));
  }, []);

  const refreshHistory = useCallback(() => setScanHistory(getScanHistory()), []);

  // ── Image captured → call AI ──────────────────────────────────────────────
  const handleImageCapture = useCallback(async (
    base64: string, mimeType: string, previewUrl: string
  ) => {
    // Always reset all result state before a new analysis
    setDiagnosis(null);
    setError(null);
    setSavedRecord(null);
    setCapturedImage({ base64, mimeType, previewUrl });
    setIsAnalyzing(true);

    try {
      const result = await analyzePlantImage(base64, mimeType);
      setDiagnosis(result);
      setError(null); // clear any previous error on success

      const record: ScanRecord = {
        id:        Date.now().toString(),
        timestamp: new Date(),
        imageUrl:  previewUrl,
        result,
        region:    'Kenya',
      };
      saveScanRecord(record);
      refreshHistory();
    } catch (err: any) {
      console.error('[LeafWise] Analysis error:', err);
      setError(
        err.message ||
        'Analysis failed. Please check your internet connection and try again.'
      );
      // Keep capturedImage so user can retry with same image
    } finally {
      setIsAnalyzing(false);
    }
  }, [refreshHistory]);

  // ── Open AI chat ──────────────────────────────────────────────────────────
  const handleChat = useCallback((message: string) => {
    setChatInitMsg(message);
    setShowChat(true);
  }, []);

  // ── Load from history ─────────────────────────────────────────────────────
  const handleSelectRecord = useCallback((record: ScanRecord) => {
    setSavedRecord(record);
    setDiagnosis(record.result);
    setCapturedImage({ base64: '', mimeType: 'image/jpeg', previewUrl: record.imageUrl });
    setActiveTab('scan');
  }, []);

  // ── Reset to scan screen ──────────────────────────────────────────────────
  const handleReset = () => {
    setCapturedImage(null);
    setDiagnosis(null);
    setError(null);
    setSavedRecord(null);
    setScannerKey(k => k + 1); // force CameraScanner to clear its internal state
  };

  // ── Demo mode ─────────────────────────────────────────────────────────────
  const handleDemo = () => {
    const demo = DEMO_DIAGNOSES[Math.floor(Math.random() * DEMO_DIAGNOSES.length)];
    setError(null);
    setSavedRecord(null);
    setIsAnalyzing(false);
    setCapturedImage({ base64: '', mimeType: 'image/jpeg', previewUrl: getDemoImageUrl() });
    setDiagnosis(demo);
  };

  const tabs: { id: AppTab; icon: typeof Leaf; label: string }[] = [
    { id: 'scan',    icon: Camera,      label: 'Scan'    },
    { id: 'history', icon: History,     label: 'History' },
    { id: 'weather', icon: CloudSun,    label: 'Weather' },
    { id: 'market',  icon: ShoppingBag, label: 'Market'  },
    { id: 'learn',   icon: BookOpen,    label: 'Learn'   },
  ];

  const isScanEmpty  = !diagnosis && !isAnalyzing && !capturedImage && !error;
  const showScanner  = !diagnosis && !savedRecord;   // show scanner until a result is displayed
  const showBackBtn  = !!(diagnosis || savedRecord);  // back button only when showing results

  return (
    <div className="min-h-screen bg-gray-950 text-white font-['Inter']">
      <div className="max-w-md mx-auto min-h-screen flex flex-col relative">

        {/* ── Header ── */}
        <header className="flex items-center justify-between px-4 pt-12 pb-3 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/25">
              <Leaf size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-xl leading-none font-['Space_Grotesk']">LeafWise</h1>
              <p className="text-green-400 text-xs tracking-wide">AI Plant Pathologist</p>
            </div>
          </div>

          {/* AI status pill */}
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-all ${
            aiStatus === 'ready'
              ? 'bg-green-500/10 border-green-500/20 text-green-400'
              : aiStatus === 'loading'
              ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400'
              : 'bg-red-500/10 border-red-500/20 text-red-400'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${
              aiStatus === 'ready'   ? 'bg-green-400 animate-pulse' :
              aiStatus === 'loading' ? 'bg-yellow-400 animate-pulse' :
                                      'bg-red-400'
            }`} />
            {aiStatus === 'ready'   ? 'AI Ready'      :
             aiStatus === 'loading' ? 'Connecting…'   :
                                     'Check Connection'}
          </div>
        </header>

        {/* ── Main Content ── */}
        <main className="flex-1 overflow-y-auto px-4 pb-28">

          {/* ════ SCAN TAB ════ */}
          {activeTab === 'scan' && (
            <div className="space-y-4">

              {/* Hero — only on empty state */}
              {isScanEmpty && (
                <div className="relative rounded-2xl overflow-hidden h-44">
                  <img
                    src="/images/leaf-hero.jpg"
                    alt="LeafWise Hero"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/60 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <h2 className="text-white font-bold text-xl leading-tight font-['Space_Grotesk']">
                      Diagnose Any Leaf
                    </h2>
                    <p className="text-gray-300 text-sm mt-0.5">
                      Snap or upload a photo for instant AI disease detection
                    </p>
                  </div>
                </div>
              )}

              {/* ← New Scan back button */}
              {showBackBtn && (
                <button
                  onClick={handleReset}
                  className="flex items-center gap-1.5 text-gray-400 hover:text-white transition-colors text-sm py-1"
                >
                  <ChevronLeft size={16} />
                  <span>New Scan</span>
                </button>
              )}

              {/* Camera / Upload — visible until a result is displayed */}
              {showScanner && (
                <CameraScanner
                  onImageCapture={handleImageCapture}
                  isAnalyzing={isAnalyzing}
                  resetKey={scannerKey}
                />
              )}

              {/* Error banner (sits below scanner so user can just pick a new image) */}
              {error && !isAnalyzing && (
                <div className="bg-red-500/10 border border-red-500/25 rounded-2xl p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle size={18} className="text-red-400 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-red-300 font-semibold text-sm">Analysis Failed</p>
                      <p className="text-red-400/80 text-xs mt-1 leading-relaxed">{error}</p>
                      <div className="flex flex-wrap gap-2 mt-3">
                        {capturedImage?.base64 && (
                          <button
                            onClick={() => {
                              if (capturedImage?.base64) {
                                handleImageCapture(
                                  capturedImage.base64,
                                  capturedImage.mimeType,
                                  capturedImage.previewUrl
                                );
                              }
                            }}
                            className="flex items-center gap-1.5 text-xs text-red-300 border border-red-500/30 px-3 py-1.5 rounded-xl hover:bg-red-500/10 transition-all"
                          >
                            <RefreshCw size={11} />
                            Retry Same Image
                          </button>
                        )}
                        <button
                          onClick={() => { setError(null); setScannerKey(k => k + 1); }}
                          className="flex items-center gap-1.5 text-xs text-yellow-300 border border-yellow-500/30 px-3 py-1.5 rounded-xl hover:bg-yellow-500/10 transition-all"
                        >
                          <Upload size={11} />
                          Try New Image
                        </button>
                        <button
                          onClick={() => { setError(null); handleDemo(); }}
                          className="flex items-center gap-1.5 text-xs text-green-300 border border-green-500/30 px-3 py-1.5 rounded-xl hover:bg-green-500/10 transition-all"
                        >
                          <Sparkles size={11} />
                          Try Demo
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Diagnosis Result */}
              {diagnosis && capturedImage && (
                <>
                  <DiagnosisCard
                    result={diagnosis}
                    imageUrl={capturedImage.previewUrl}
                    onChat={handleChat}
                  />

                  {/* Floating chat button */}
                  <button
                    onClick={() => setShowChat(true)}
                    className="fixed bottom-24 right-4 w-14 h-14 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full shadow-xl shadow-green-500/30 flex items-center justify-center z-30 hover:scale-105 active:scale-95 transition-transform"
                  >
                    <MessageCircle size={22} className="text-white" />
                  </button>
                </>
              )}

              {/* Empty-state info cards */}
              {isScanEmpty && (
                <>
                  {/* Quick stats */}
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { label: 'Scans Done',    value: scanHistory.length || '0', icon: '🔬' },
                      { label: 'Diseases Known', value: '38+',                    icon: '📚' },
                      { label: 'Kenya Crops',    value: '14+',                    icon: '🌾' },
                    ].map((s) => (
                      <div key={s.label} className="bg-gray-800/40 border border-white/5 rounded-2xl p-3.5 text-center">
                        <div className="text-2xl mb-1">{s.icon}</div>
                        <div className="text-white font-bold text-lg">{s.value}</div>
                        <div className="text-gray-400 text-xs">{s.label}</div>
                      </div>
                    ))}
                  </div>

                  {/* How it works */}
                  <div className="bg-gray-800/30 border border-white/5 rounded-2xl p-4">
                    <p className="text-white text-sm font-semibold mb-3">How LeafWise Works</p>
                    <div className="space-y-3">
                      {[
                        { n: '1', icon: '📷', text: 'Take or upload a photo of a leaf' },
                        { n: '2', icon: '🤖', text: 'AI vision model analyses the image' },
                        { n: '3', icon: '🌿', text: 'Get diagnosis + Kenya treatment plan' },
                        { n: '4', icon: '💬', text: 'Chat with AI in English, Swahili or Sheng' },
                      ].map((step) => (
                        <div key={step.n} className="flex items-center gap-3">
                          <div className="w-6 h-6 bg-green-500/20 border border-green-500/30 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-green-400 text-xs font-bold">{step.n}</span>
                          </div>
                          <span className="text-gray-300 text-sm">{step.icon} {step.text}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Demo button */}
                  <button
                    onClick={handleDemo}
                    className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-green-600/20 to-emerald-600/20 border border-green-500/20 rounded-2xl text-green-300 text-sm font-medium hover:from-green-600/30 hover:to-emerald-600/30 transition-all"
                  >
                    <Sparkles size={15} />
                    Try a Demo Diagnosis
                  </button>

                  {/* Feature tags */}
                  <div className="flex flex-wrap gap-2 pb-2">
                    {[
                      '🇰🇪 Kenya-Specific',
                      '📷 Live Camera',
                      '🌦️ Weather Alerts',
                      '💬 Swahili & Sheng',
                      '💊 Treatment Plans',
                      '🆓 100% Free',
                    ].map((f) => (
                      <span key={f} className="text-xs px-3 py-1.5 bg-gray-800/60 border border-white/8 rounded-full text-gray-300">
                        {f}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ════ OTHER TABS ════ */}
          {activeTab === 'history' && (
            <HistoryPanel
              records={scanHistory}
              onRefresh={refreshHistory}
              onSelectRecord={handleSelectRecord}
            />
          )}
          {activeTab === 'weather' && <WeatherPanel />}
          {activeTab === 'market'  && <MarketPanel />}
          {activeTab === 'learn'   && <LearnPanel />}
        </main>

        {/* ── Bottom Navigation ── */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-gray-900/95 backdrop-blur-xl border-t border-white/8 z-20">
          <div className="flex safe-area-inset-bottom">
            {tabs.map(({ id, icon: Icon, label }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`flex-1 flex flex-col items-center gap-1 py-3 transition-all relative ${
                    active ? 'text-green-400' : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  {active && (
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-green-400 rounded-full" />
                  )}
                  <Icon
                    size={21}
                    className={active ? 'drop-shadow-[0_0_8px_rgba(34,197,94,0.7)]' : ''}
                  />
                  <span className="text-xs font-medium">{label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* ── AI Chat Modal ── */}
        {showChat && diagnosis && (
          <ChatModal
            diagnosis={diagnosis}
            imageBase64={capturedImage?.base64}
            initialMessage={chatInitMsg}
            onClose={() => { setShowChat(false); setChatInitMsg(undefined); }}
          />
        )}
      </div>
    </div>
  );
}
