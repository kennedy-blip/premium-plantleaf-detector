import { useState, useRef, useEffect, useCallback } from 'react';
import { X, Send, Leaf, Globe, ChevronDown, RefreshCw } from 'lucide-react';
import { generateChatResponse, Language, LANGUAGES } from '../services/aiService';
import { DiagnosisResult } from '../types';

interface Message {
  role: 'user' | 'ai';
  text: string;
  timestamp: Date;
  error?: boolean;
}

interface Props {
  diagnosis: DiagnosisResult;
  imageBase64?: string;
  initialMessage?: string;
  onClose: () => void;
}

// Quick questions per language
const QUICK_QUESTIONS: Record<Language, string[]> = {
  en: [
    'Where can I buy treatment in Kenya?',
    'How quickly does this spread?',
    'Is this safe to eat?',
    'How do I prevent this next season?',
  ],
  sw: [
    'Naweza kupata dawa wapi Kenya?',
    'Je, ugonjwa huu unaenea haraka kiasi gani?',
    'Je, mmea huu uko salama kuliwa?',
    'Ninawezaje kuzuia hili msimu ujao?',
  ],
  sheng: [
    'Naweza pata dawa wapi kwa bei poa?',
    'Ugonjwa huu unaspread haraka aje?',
    'Mboga hii iko sawa kula?',
    'Jinsi gani naprevent hii next season?',
  ],
};

const PLACEHOLDER: Record<Language, string> = {
  en:    'Ask about treatment, cost, prevention…',
  sw:    'Uliza kuhusu matibabu, gharama, kinga…',
  sheng: 'Uliza kuhusu dawa, bei, jinsi ya prevent…',
};

const GREETING: Record<Language, (plant: string, disease: string) => string> = {
  en: (plant, disease) =>
    `Hello! I'm your LeafWise AI Advisor 🌿\n\nI've analysed your **${plant}** and detected **${disease}**. Ask me anything about treatment, prevention, or where to get help in Kenya!`,
  sw: (plant, disease) =>
    `Habari! Mimi ni LeafWise AI Advisor wako 🌿\n\nNimechunguza **${plant}** yako na kugundua **${disease}**. Niulize chochote kuhusu matibabu, kinga, au mahali pa kupata msaada Kenya!`,
  sheng: (plant, disease) =>
    `Sema! Mimi ni LeafWise AI yako 🌿\n\nNimechunguza **${plant}** yako na kuona **${disease}**. Niulize chochote — dawa, bei, wapi kupata msaada, all that!`,
};

export default function ChatModal({ diagnosis, imageBase64, initialMessage, onClose }: Props) {
  const [language, setLanguage]     = useState<Language>('en');
  const [showLangPicker, setShowLangPicker] = useState(false);
  const [messages, setMessages]     = useState<Message[]>([]);
  const [input, setInput]           = useState(initialMessage || '');
  const [loading, setLoading]       = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const initialSentRef = useRef(false);

  // Build greeting message when language changes
  useEffect(() => {
    const greeting = GREETING[language](diagnosis.plantName, diagnosis.diseaseName);
    setMessages([{ role: 'ai', text: greeting, timestamp: new Date() }]);
  }, [language, diagnosis.plantName, diagnosis.diseaseName]);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Send initial message once
  useEffect(() => {
    if (initialMessage && !initialSentRef.current) {
      initialSentRef.current = true;
      // Small delay so greeting renders first
      setTimeout(() => handleSend(initialMessage), 400);
    }
  }, []); // eslint-disable-line

  const buildContext = () =>
    `Plant: ${diagnosis.plantName} (${diagnosis.scientificName}), ` +
    `Disease: ${diagnosis.diseaseName}, ` +
    `Severity: ${diagnosis.severity}, ` +
    `Urgency: ${diagnosis.urgencyLevel}, ` +
    `Organic treatments: ${diagnosis.organicTreatments.slice(0, 2).join('; ')}, ` +
    `Chemical treatments: ${diagnosis.chemicalTreatments.slice(0, 2).join('; ')}, ` +
    `Regional context: ${diagnosis.regionalContext.slice(0, 120)}`;

  const handleSend = useCallback(async (text?: string) => {
    const msg = (text ?? input).trim();
    if (!msg || loading) return;
    setInput('');

    const userMsg: Message = { role: 'user', text: msg, timestamp: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const response = await generateChatResponse(msg, buildContext(), language);
      setMessages((prev) => [...prev, { role: 'ai', text: response, timestamp: new Date() }]);
    } catch (err: any) {
      const errMsg: Message = {
        role: 'ai',
        text: language === 'sw'
          ? 'Samahani, kulikuwa na tatizo. Tafadhali jaribu tena.'
          : language === 'sheng'
          ? 'Sori sana, kuna issue fulani. Jaribu tena bana.'
          : 'Sorry, something went wrong. Please check your connection and try again.',
        timestamp: new Date(),
        error: true,
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  }, [input, loading, language, imageBase64, diagnosis]); // eslint-disable-line

  const handleRetry = useCallback(() => {
    // Remove last error message and last user message, resend
    setMessages((prev) => {
      const withoutError = prev.filter((m) => !m.error);
      const lastUser = [...withoutError].reverse().find((m) => m.role === 'user');
      if (lastUser) {
        const trimmed = withoutError.slice(0, withoutError.lastIndexOf(lastUser));
        setTimeout(() => handleSend(lastUser.text), 100);
        return trimmed;
      }
      return withoutError;
    });
  }, [handleSend]);

  const formatText = (text: string) =>
    text
      .replace(/\*\*(.*?)\*\*/g, '<strong class="text-green-300 font-semibold">$1</strong>')
      .replace(/\*(.*?)\*/g, '<em class="text-gray-300">$1</em>')
      .replace(/\n/g, '<br/>');

  const quickQuestions = QUICK_QUESTIONS[language];
  const showQuickQ = messages.length <= 1 && !loading;

  const severityColor =
    diagnosis.severity === 'Healthy' ? 'text-green-400' :
    ['Severe', 'Critical'].includes(diagnosis.severity) ? 'text-red-400' : 'text-yellow-400';

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex flex-col">

      {/* ── Header ── */}
      <div className="flex items-center justify-between px-4 py-3 bg-gray-900 border-b border-white/10 flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center shadow-lg shadow-green-500/20">
            <Leaf size={16} className="text-white" />
          </div>
          <div>
            <p className="text-white font-semibold text-sm leading-tight">LeafWise AI Advisor</p>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
              <span className="text-green-400 text-xs">Online · Free AI · No signup</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Language Picker */}
          <div className="relative">
            <button
              onClick={() => setShowLangPicker((v) => !v)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-gray-800 border border-white/10 rounded-xl text-xs text-gray-300 hover:border-green-500/40 hover:text-white transition-all"
            >
              <Globe size={12} />
              <span>{LANGUAGES[language].flag} {LANGUAGES[language].label}</span>
              <ChevronDown size={10} className={`transition-transform ${showLangPicker ? 'rotate-180' : ''}`} />
            </button>

            {showLangPicker && (
              <div className="absolute right-0 top-full mt-1 bg-gray-800 border border-white/10 rounded-xl overflow-hidden shadow-xl z-10 w-40">
                {(Object.entries(LANGUAGES) as [Language, typeof LANGUAGES[Language]][]).map(([key, cfg]) => (
                  <button
                    key={key}
                    onClick={() => { setLanguage(key); setShowLangPicker(false); }}
                    className={`w-full flex items-center gap-2 px-3 py-2.5 text-xs text-left transition-colors ${
                      language === key
                        ? 'bg-green-500/20 text-green-300'
                        : 'text-gray-300 hover:bg-gray-700'
                    }`}
                  >
                    <span className="text-base">{cfg.flag}</span>
                    <span className="font-medium">{cfg.label}</span>
                    {language === key && <span className="ml-auto text-green-400">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Close */}
          <button
            onClick={onClose}
            className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-gray-700 transition-all"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      {/* ── Context Bar ── */}
      <div className="px-4 py-2 bg-gray-900/60 border-b border-white/5 flex-shrink-0 flex items-center gap-2">
        <span className="text-xs text-gray-500">Diagnosis:</span>
        <span className="text-xs text-white font-medium">{diagnosis.plantName}</span>
        <span className="text-gray-600 text-xs">·</span>
        <span className={`text-xs font-medium ${severityColor}`}>{diagnosis.diseaseName}</span>
        <span className="ml-auto">
          <span className={`text-xs px-2 py-0.5 rounded-full border ${
            diagnosis.urgencyLevel === 'Emergency' ? 'bg-red-500/20 border-red-500/30 text-red-300' :
            diagnosis.urgencyLevel === 'Urgent'    ? 'bg-orange-500/20 border-orange-500/30 text-orange-300' :
            diagnosis.urgencyLevel === 'Act Soon'  ? 'bg-yellow-500/20 border-yellow-500/30 text-yellow-300' :
                                                    'bg-green-500/20 border-green-500/30 text-green-300'
          }`}>{diagnosis.urgencyLevel}</span>
        </span>
      </div>

      {/* ── Messages ── */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3" onClick={() => setShowLangPicker(false)}>
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>

            {msg.role === 'ai' && (
              <div className="w-7 h-7 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center flex-shrink-0 mt-1 shadow-md shadow-green-500/20">
                <Leaf size={12} className="text-white" />
              </div>
            )}

            <div className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 ${
              msg.role === 'user'
                ? 'bg-gradient-to-br from-green-600 to-emerald-700 text-white rounded-tr-sm shadow-md'
                : msg.error
                ? 'bg-red-900/30 border border-red-500/30 text-gray-200 rounded-tl-sm'
                : 'bg-gray-800/80 border border-white/5 text-gray-200 rounded-tl-sm'
            }`}>
              <p
                className="text-sm leading-relaxed"
                dangerouslySetInnerHTML={{ __html: formatText(msg.text) }}
              />
              <div className="flex items-center justify-between mt-1 gap-2">
                <p className="text-xs opacity-30 tabular-nums">
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
                {msg.error && (
                  <button
                    onClick={handleRetry}
                    className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300 transition-colors"
                  >
                    <RefreshCw size={10} />
                    {language === 'sw' ? 'Jaribu tena' : language === 'sheng' ? 'Jaribu tena' : 'Retry'}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {loading && (
          <div className="flex gap-2">
            <div className="w-7 h-7 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-md shadow-green-500/20">
              <Leaf size={12} className="text-white" />
            </div>
            <div className="bg-gray-800/80 border border-white/5 rounded-2xl rounded-tl-sm px-4 py-3">
              <div className="flex gap-1.5 items-center h-4">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: '140ms' }} />
                <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: '280ms' }} />
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* ── Quick Questions ── */}
      {showQuickQ && (
        <div className="px-4 pb-2 flex-shrink-0">
          <p className="text-gray-600 text-xs mb-2">
            {language === 'sw' ? 'Maswali ya haraka:' : language === 'sheng' ? 'Quick questions:' : 'Quick questions:'}
          </p>
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            {quickQuestions.map((q) => (
              <button
                key={q}
                onClick={() => handleSend(q)}
                className="flex-shrink-0 text-xs bg-gray-800 border border-white/10 text-gray-300 px-3 py-2 rounded-xl hover:border-green-500/40 hover:text-green-300 hover:bg-green-500/5 transition-all whitespace-nowrap"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Input ── */}
      <div className="px-4 pb-8 pt-2 bg-gray-900 border-t border-white/10 flex-shrink-0">
        <div className="flex gap-2 items-end">
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder={PLACEHOLDER[language]}
              rows={1}
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-green-500/60 transition-colors resize-none leading-relaxed"
              style={{ minHeight: '46px', maxHeight: '120px' }}
            />
          </div>
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || loading}
            className="w-11 h-11 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center text-white flex-shrink-0 disabled:opacity-40 hover:from-green-400 hover:to-emerald-500 transition-all disabled:cursor-not-allowed shadow-lg shadow-green-500/20 active:scale-95"
          >
            <Send size={16} />
          </button>
        </div>
        <p className="text-gray-700 text-xs text-center mt-2">
          🤖 Free AI · No account needed · Powered by Puter.js
        </p>
      </div>
    </div>
  );
}
