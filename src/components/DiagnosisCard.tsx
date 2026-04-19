import { useState } from 'react';
import {
  Leaf, AlertTriangle, CheckCircle, XCircle, Droplets,
  Beaker, ShieldCheck, MapPin, CloudRain, MessageCircle,
  ChevronDown, ChevronUp, Activity
} from 'lucide-react';
import { DiagnosisResult } from '../types';

interface Props {
  result: DiagnosisResult;
  imageUrl: string;
  onChat: (message: string) => void;
}

const severityConfig = {
  Healthy: { color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/30', icon: CheckCircle },
  Mild: { color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', icon: AlertTriangle },
  Moderate: { color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/30', icon: AlertTriangle },
  Severe: { color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/30', icon: XCircle },
  Critical: { color: 'text-red-500', bg: 'bg-red-600/10', border: 'border-red-600/30', icon: XCircle },
};

const urgencyConfig = {
  Monitor: { color: 'text-blue-300', bg: 'bg-blue-500/10', label: 'Monitor' },
  'Act Soon': { color: 'text-yellow-300', bg: 'bg-yellow-500/10', label: 'Act Soon' },
  Urgent: { color: 'text-orange-300', bg: 'bg-orange-500/10', label: 'Urgent' },
  Emergency: { color: 'text-red-300', bg: 'bg-red-500/10', label: 'Emergency' },
};

const QUICK_QUESTIONS = [
  'Where can I buy this treatment in Kenya?',
  'Is this disease contagious to nearby crops?',
  'What organic remedy can I make at home?',
  'When should I start seeing improvement?',
];

export default function DiagnosisCard({ result, imageUrl, onChat }: Props) {
  const [expanded, setExpanded] = useState<string | null>('symptoms');
  const [chatInput, setChatInput] = useState('');

  const severity = severityConfig[result.severity];
  const SeverityIcon = severity.icon;
  const urgency = urgencyConfig[result.urgencyLevel];
  const vitality = result.vitality;
  const vitalityColor = vitality > 70 ? '#22c55e' : vitality > 40 ? '#eab308' : '#ef4444';

  const toggleSection = (s: string) => setExpanded(exp => exp === s ? null : s);

  return (
    <div className="space-y-4">
      {/* Hero Card */}
      <div className={`rounded-2xl border ${severity.border} ${severity.bg} overflow-hidden`}>
        <div className="flex gap-4 p-4">
          <div className="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0 border border-white/10">
            <img src={imageUrl} alt="Scanned leaf" className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h3 className="text-white font-bold text-base leading-tight">{result.plantName}</h3>
              <span className={`text-xs px-2 py-0.5 rounded-full ${urgency.bg} ${urgency.color} font-medium flex-shrink-0`}>
                {urgency.label}
              </span>
            </div>
            <p className="text-gray-400 text-xs italic mb-1">{result.scientificName}</p>
            <div className={`flex items-center gap-1.5 ${severity.color}`}>
              <SeverityIcon size={14} />
              <span className="text-sm font-semibold">{result.diseaseName}</span>
            </div>
            <p className="text-gray-500 text-xs mt-0.5">{result.diseaseType}</p>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-px bg-white/5">
          <div className="bg-gray-900/80 px-3 py-2.5 text-center">
            <p className="text-gray-400 text-xs mb-0.5">Confidence</p>
            <p className="text-white font-bold text-lg">{result.confidence}%</p>
          </div>
          <div className="bg-gray-900/80 px-3 py-2.5 text-center">
            <p className="text-gray-400 text-xs mb-0.5">Vitality</p>
            <p className="font-bold text-lg" style={{ color: vitalityColor }}>{vitality}%</p>
          </div>
          <div className="bg-gray-900/80 px-3 py-2.5 text-center">
            <p className="text-gray-400 text-xs mb-0.5">Affected</p>
            <p className="text-white font-bold text-sm leading-tight">{result.affectedArea}</p>
          </div>
        </div>
      </div>

      {/* Vitality Gauge */}
      <div className="bg-gray-800/50 rounded-xl p-4 border border-white/5">
        <div className="flex items-center gap-2 mb-3">
          <Activity size={14} className="text-green-400" />
          <span className="text-white text-sm font-medium">Plant Vitality Index</span>
        </div>
        <div className="relative">
          <div className="h-3 bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-1000"
              style={{
                width: `${vitality}%`,
                background: `linear-gradient(90deg, #ef4444 0%, #eab308 50%, #22c55e 100%)`,
                maxWidth: `${vitality}%`,
              }}
            />
          </div>
          <div className="flex justify-between mt-1">
            <span className="text-red-400 text-xs">Critical</span>
            <span className="text-green-400 text-xs">Healthy</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 mt-3">
          <div className="text-xs">
            <span className="text-gray-400">Spread Risk: </span>
            <span className="text-white">{result.spreadRisk}</span>
          </div>
          <div className="text-xs">
            <span className="text-gray-400">Harvest Impact: </span>
            <span className="text-white">{result.harvestImpact}</span>
          </div>
        </div>
      </div>

      {/* Collapsible Sections */}
      {/* Symptoms */}
      <div className="bg-gray-800/50 rounded-xl border border-white/5 overflow-hidden">
        <button
          onClick={() => toggleSection('symptoms')}
          className="w-full flex items-center justify-between p-4"
        >
          <div className="flex items-center gap-2">
            <Leaf size={15} className="text-yellow-400" />
            <span className="text-white text-sm font-medium">Symptoms & Causes</span>
          </div>
          {expanded === 'symptoms' ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
        </button>
        {expanded === 'symptoms' && (
          <div className="px-4 pb-4 space-y-3">
            <div>
              <p className="text-gray-400 text-xs font-medium mb-2 uppercase tracking-wider">Observed Symptoms</p>
              {result.symptoms.map((s, i) => (
                <div key={i} className="flex items-start gap-2 mb-1.5">
                  <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full mt-1.5 flex-shrink-0" />
                  <p className="text-gray-200 text-sm">{s}</p>
                </div>
              ))}
            </div>
            {result.causes.length > 0 && (
              <div>
                <p className="text-gray-400 text-xs font-medium mb-2 uppercase tracking-wider">Root Causes</p>
                {result.causes.map((c, i) => (
                  <div key={i} className="flex items-start gap-2 mb-1.5">
                    <div className="w-1.5 h-1.5 bg-orange-400 rounded-full mt-1.5 flex-shrink-0" />
                    <p className="text-gray-200 text-sm">{c}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Organic Treatments */}
      <div className="bg-gray-800/50 rounded-xl border border-white/5 overflow-hidden">
        <button
          onClick={() => toggleSection('organic')}
          className="w-full flex items-center justify-between p-4"
        >
          <div className="flex items-center gap-2">
            <Droplets size={15} className="text-green-400" />
            <span className="text-white text-sm font-medium">Organic Treatments</span>
          </div>
          {expanded === 'organic' ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
        </button>
        {expanded === 'organic' && (
          <div className="px-4 pb-4">
            {result.organicTreatments.map((t, i) => (
              <div key={i} className="flex items-start gap-2 mb-2 p-2.5 bg-green-500/5 border border-green-500/15 rounded-lg">
                <div className="w-5 h-5 bg-green-500/20 rounded flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-green-400 text-xs font-bold">{i + 1}</span>
                </div>
                <p className="text-gray-200 text-sm">{t}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Chemical Treatments */}
      <div className="bg-gray-800/50 rounded-xl border border-white/5 overflow-hidden">
        <button
          onClick={() => toggleSection('chemical')}
          className="w-full flex items-center justify-between p-4"
        >
          <div className="flex items-center gap-2">
            <Beaker size={15} className="text-blue-400" />
            <span className="text-white text-sm font-medium">Chemical Treatments</span>
          </div>
          {expanded === 'chemical' ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
        </button>
        {expanded === 'chemical' && (
          <div className="px-4 pb-4">
            <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-2.5 mb-3">
              <p className="text-orange-300 text-xs">⚠️ Always follow label instructions and wear protective gear. Consult local agronomist.</p>
            </div>
            {result.chemicalTreatments.map((t, i) => (
              <div key={i} className="flex items-start gap-2 mb-2 p-2.5 bg-blue-500/5 border border-blue-500/15 rounded-lg">
                <div className="w-5 h-5 bg-blue-500/20 rounded flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Beaker size={10} className="text-blue-400" />
                </div>
                <p className="text-gray-200 text-sm">{t}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Prevention */}
      <div className="bg-gray-800/50 rounded-xl border border-white/5 overflow-hidden">
        <button
          onClick={() => toggleSection('prevention')}
          className="w-full flex items-center justify-between p-4"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck size={15} className="text-purple-400" />
            <span className="text-white text-sm font-medium">Prevention Tips</span>
          </div>
          {expanded === 'prevention' ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
        </button>
        {expanded === 'prevention' && (
          <div className="px-4 pb-4">
            {result.preventionTips.map((t, i) => (
              <div key={i} className="flex items-start gap-2 mb-1.5">
                <ShieldCheck size={12} className="text-purple-400 mt-1 flex-shrink-0" />
                <p className="text-gray-200 text-sm">{t}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Regional Context */}
      {result.regionalContext && (
        <div className="bg-gradient-to-r from-green-900/30 to-emerald-900/30 border border-green-500/20 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <MapPin size={14} className="text-green-400" />
            <span className="text-green-300 text-sm font-medium">Kenya Local Context</span>
          </div>
          <p className="text-gray-300 text-sm leading-relaxed">{result.regionalContext}</p>
        </div>
      )}

      {/* Weather Advisory */}
      {result.weatherAdvisory && (
        <div className="bg-blue-900/20 border border-blue-500/20 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <CloudRain size={14} className="text-blue-400" />
            <span className="text-blue-300 text-sm font-medium">Weather Advisory</span>
          </div>
          <p className="text-gray-300 text-sm leading-relaxed">{result.weatherAdvisory}</p>
        </div>
      )}

      {/* AI Chat */}
      <div className="bg-gray-800/50 rounded-xl border border-white/5 p-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <MessageCircle size={15} className="text-green-400" />
            <span className="text-white text-sm font-medium">Ask the AI Advisor</span>
          </div>
          <span className="text-xs px-2 py-0.5 bg-green-500/10 border border-green-500/20 text-green-300 rounded-full">EN · SW · Sheng</span>
        </div>
        <div className="grid grid-cols-2 gap-2 mb-3">
          {QUICK_QUESTIONS.map((q, i) => (
            <button
              key={i}
              onClick={() => onChat(q)}
              className="text-left p-2 bg-gray-700/50 border border-white/5 rounded-lg text-gray-300 text-xs hover:bg-gray-700 hover:border-green-500/30 transition-all leading-tight"
            >
              {q}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && chatInput.trim()) {
                onChat(chatInput.trim());
                setChatInput('');
              }
            }}
            placeholder="Ask anything about this diagnosis..."
            className="flex-1 bg-gray-700/50 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-green-500"
          />
          <button
            onClick={() => { if (chatInput.trim()) { onChat(chatInput.trim()); setChatInput(''); } }}
            className="px-3 py-2.5 bg-green-600 rounded-lg text-white text-sm font-medium hover:bg-green-500 transition-all"
          >
            Ask
          </button>
        </div>
      </div>

      {/* AI Attribution Footer */}
      <div className="bg-gray-900/50 border border-white/5 rounded-xl p-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
            <span className="text-white text-xs">🤖</span>
          </div>
          <div>
            <p className="text-gray-300 text-xs font-medium">LeafWise AI · Powered by Puter.js</p>
            <p className="text-gray-600 text-xs">100% free · No signup required</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-green-400 text-xs font-medium">🌍 Kenya-optimized</p>
          <p className="text-gray-600 text-xs">KEPHIS-aligned advice</p>
        </div>
      </div>
    </div>
  );
}
