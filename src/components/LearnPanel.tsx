import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, Zap } from 'lucide-react';

const DISEASES = [
  {
    name: 'Tomato Late Blight',
    pathogen: 'Phytophthora infestans',
    crop: 'Tomato',
    emoji: '🍅',
    severity: 'Critical',
    description: 'The most destructive tomato disease. Caused a historical famine in Ireland (1845). Spreads rapidly in cool, wet weather.',
    symptoms: ['Dark brown water-soaked lesions on leaves', 'White mold under leaves in humid conditions', 'Brown rot on stems and fruits', 'Entire plant collapse within days'],
    management: 'Apply copper-based fungicides preventively. Remove infected material immediately. Ensure good air circulation.',
    kenyanContext: 'Very common in Central Kenya highlands (Limuru, Kiambu, Meru) especially during long rains (March–May).',
  },
  {
    name: 'Maize Streak Virus',
    pathogen: 'Maize streak virus (MSV)',
    crop: 'Maize',
    emoji: '🌽',
    severity: 'Severe',
    description: 'Most important maize virus disease in sub-Saharan Africa. Transmitted by leafhoppers. Can cause 100% yield loss.',
    symptoms: ['Yellow streaks along leaf veins', 'Stunted plant growth', 'Smaller malformed cobs', 'Pale green to yellow banding'],
    management: 'Plant MSV-tolerant varieties (e.g., H614D). Control leafhopper vectors with imidacloprid seed dressing.',
    kenyanContext: 'Major problem in Western Kenya (Bungoma, Kakamega) and coastal regions. CIMMYT has developed tolerant varieties.',
  },
  {
    name: 'Coffee Leaf Rust',
    pathogen: 'Hemileia vastatrix',
    crop: 'Coffee',
    emoji: '☕',
    severity: 'Severe',
    description: 'The "rust" that shaped world coffee trade. Destroyed Sri Lanka\'s coffee industry in 1870s. Still a major threat today.',
    symptoms: ['Orange powdery spots under leaves', 'Yellow chlorotic patches on upper surface', 'Early defoliation', 'Reduced bean production'],
    management: 'Apply copper hydroxide or trifloxystrobin fungicides. Prune for airflow. Plant resistant Ruiru 11 or Batian varieties.',
    kenyanContext: 'Serious threat to Kenyan coffee (Mt. Kenya, Kisii, Nyanza). Coffee Research Station in Ruiru provides diagnostics.',
  },
  {
    name: 'Potato Early Blight',
    pathogen: 'Alternaria solani',
    crop: 'Potato',
    emoji: '🥔',
    severity: 'Moderate',
    description: 'Common fungal disease in all potato-growing regions. Favored by warm temperatures and high humidity.',
    symptoms: ['Dark brown spots with yellow "halo"', 'Concentric ring pattern (target-board look)', 'Lower leaves affected first', 'Defoliation in severe cases'],
    management: 'Apply mancozeb or chlorothalonil fungicides. Ensure balanced nutrition (avoid nitrogen deficiency).',
    kenyanContext: 'Common in Kinangop, Nyandarua, Meru highlands. Potatoes are a major cash crop for smallholders in these regions.',
  },
  {
    name: 'Bean Angular Leaf Spot',
    pathogen: 'Pseudocercospora griseola',
    crop: 'Beans',
    emoji: '🫘',
    severity: 'Moderate',
    description: 'Most common bean disease in East Africa. Affects both leaves and pods, reducing marketability.',
    symptoms: ['Angular water-soaked lesions on leaves', 'Reddish-brown to grey spots', 'Lesions follow leaf veins', 'Premature leaf drop'],
    management: 'Use certified clean seed. Apply mancozeb fungicides at early infection. Plant resistant varieties like Lyamungu.',
    kenyanContext: 'Very prevalent in Meru, Embu, and Mt. Kenya region bean farms. Spray during flowering stage for best results.',
  },
  {
    name: 'Tea Blister Blight',
    pathogen: 'Exobasidium vexans',
    crop: 'Tea',
    emoji: '🍵',
    severity: 'Moderate',
    description: 'Main fungal disease of tea in East Africa. Causes severe economic loss during cool, wet weather in highlands.',
    symptoms: ['Pale green translucent spots on young leaves', 'Blisters with white powdery spores beneath', 'Distorted and curled tea shoots', 'Dark brown necrotic spots'],
    management: 'Apply copper fungicides fortnightly during wet season. Ensure proper spacing for air circulation.',
    kenyanContext: 'Major problem in Kenya tea estates (Kericho, Nandi, Murang\'a). KTDA provides advisory services to smallholders.',
  },
];

const FARMING_TIPS = [
  { title: 'Integrated Pest Management (IPM)', icon: '🔄', content: 'Combine biological, cultural, and chemical controls. Use pesticides only as last resort. This reduces costs and environmental impact.' },
  { title: 'Crop Rotation', icon: '🔁', content: 'Never grow the same crop family in the same plot consecutively. Rotate legumes → cereals → root crops to break disease cycles.' },
  { title: 'Seed Selection', icon: '🌱', content: 'Always buy certified seed from registered agrovets or KEPHIS-approved suppliers. Cheap uncertified seed is the #1 source of disease in Kenya.' },
  { title: 'Soil Health', icon: '🌍', content: 'Healthy soil = healthy plants. Test your soil pH every 2 years. Most Kenya soils are acidic; lime application may be needed.' },
  { title: 'Spray Timing', icon: '⏰', content: 'Spray early morning or late evening to avoid drift and sunburn. Never spray when rain is expected within 4 hours.' },
  { title: 'Record Keeping', icon: '📓', content: 'Track what you spray, when, and at what rate. Good records help you notice patterns and make better decisions next season.' },
];

export default function LearnPanel() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'diseases' | 'tips'>('diseases');

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-white font-bold text-xl">Knowledge Base</h2>
        <p className="text-gray-400 text-sm">Learn about common Kenyan crop diseases</p>
      </div>

      <div className="flex gap-2 bg-gray-800/50 rounded-xl p-1">
        <button
          onClick={() => setActiveTab('diseases')}
          className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'diseases' ? 'bg-green-600 text-white' : 'text-gray-400 hover:text-white'
          }`}
        >
          Disease Library
        </button>
        <button
          onClick={() => setActiveTab('tips')}
          className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'tips' ? 'bg-green-600 text-white' : 'text-gray-400 hover:text-white'
          }`}
        >
          Farming Tips
        </button>
      </div>

      {activeTab === 'diseases' && (
        <div className="space-y-3">
          {DISEASES.map((disease) => {
            const isOpen = expanded === disease.name;
            const severityColor = disease.severity === 'Critical' ? 'text-red-400 bg-red-500/10 border-red-500/30'
              : disease.severity === 'Severe' ? 'text-orange-400 bg-orange-500/10 border-orange-500/30'
              : 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30';

            return (
              <div key={disease.name} className="bg-gray-800/50 border border-white/5 rounded-xl overflow-hidden">
                <button
                  onClick={() => setExpanded(isOpen ? null : disease.name)}
                  className="w-full flex items-center gap-3 p-4 text-left"
                >
                  <span className="text-2xl flex-shrink-0">{disease.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium text-sm">{disease.name}</p>
                    <p className="text-gray-400 text-xs italic">{disease.pathogen}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${severityColor} flex-shrink-0`}>
                    {disease.severity}
                  </span>
                  {isOpen ? <ChevronUp size={16} className="text-gray-400 flex-shrink-0" /> : <ChevronDown size={16} className="text-gray-400 flex-shrink-0" />}
                </button>

                {isOpen && (
                  <div className="px-4 pb-4 space-y-3 border-t border-white/5">
                    <p className="text-gray-300 text-sm leading-relaxed pt-3">{disease.description}</p>

                    <div>
                      <p className="text-gray-400 text-xs font-medium uppercase tracking-wider mb-2">Symptoms</p>
                      {disease.symptoms.map((s, i) => (
                        <div key={i} className="flex items-start gap-2 mb-1">
                          <div className="w-1.5 h-1.5 bg-orange-400 rounded-full mt-1.5 flex-shrink-0" />
                          <p className="text-gray-200 text-sm">{s}</p>
                        </div>
                      ))}
                    </div>

                    <div className="bg-green-500/5 border border-green-500/15 rounded-lg p-3">
                      <p className="text-gray-400 text-xs font-medium mb-1">💊 Management</p>
                      <p className="text-gray-200 text-sm">{disease.management}</p>
                    </div>

                    <div className="bg-blue-500/5 border border-blue-500/15 rounded-lg p-3">
                      <p className="text-gray-400 text-xs font-medium mb-1">🇰🇪 Kenya Context</p>
                      <p className="text-gray-200 text-sm">{disease.kenyanContext}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'tips' && (
        <div className="space-y-3">
          {FARMING_TIPS.map((tip, i) => (
            <div key={i} className="bg-gray-800/50 border border-white/5 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <span className="text-2xl flex-shrink-0">{tip.icon}</span>
                <div>
                  <p className="text-white font-medium text-sm mb-1">{tip.title}</p>
                  <p className="text-gray-300 text-sm leading-relaxed">{tip.content}</p>
                </div>
              </div>
            </div>
          ))}

          {/* CRISP-DM Card */}
          <div className="bg-gradient-to-r from-purple-900/30 to-indigo-900/30 border border-purple-500/20 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <Zap size={15} className="text-purple-400" />
              <span className="text-purple-300 font-semibold text-sm">How LeafWise AI Works</span>
            </div>
            <p className="text-gray-300 text-sm mb-3 leading-relaxed">
              LeafWise uses the <strong className="text-white">CRISP-DM methodology</strong> with a powerful <strong className="text-white">multimodal AI vision model</strong> to analyse your leaf image and generate Kenya-specific diagnoses:
            </p>
            <div className="space-y-2">
              {[
                { step: '1', label: 'Image Capture', desc: 'Camera or upload feeds leaf image' },
                { step: '2', label: 'Vision Analysis', desc: 'Free vision AI (Puter.js) analyzes visual patterns' },
                { step: '3', label: 'Disease Classification', desc: 'Identifies pathogen type & severity' },
                { step: '4', label: 'Treatment Generation', desc: 'Kenya-specific recommendations' },
                { step: '5', label: 'Knowledge Storage', desc: 'Local disease tracking & history' },
              ].map((item) => (
                <div key={item.step} className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-purple-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-purple-300 text-xs font-bold">{item.step}</span>
                  </div>
                  <div>
                    <span className="text-white text-xs font-medium">{item.label}: </span>
                    <span className="text-gray-400 text-xs">{item.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Loss Function Card */}
          <div className="bg-gray-800/50 border border-white/5 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <BookOpen size={14} className="text-yellow-400" />
              <span className="text-white text-sm font-medium">The Math Behind Plant AI</span>
            </div>
            <p className="text-gray-400 text-xs mb-3">The AI model minimizes Categorical Cross-Entropy loss:</p>
            <div className="bg-black/40 rounded-lg p-3 font-mono text-center">
              <p className="text-yellow-300 text-sm">L = -Σ yᵢ · log(ŷᵢ)</p>
            </div>
            <p className="text-gray-500 text-xs mt-2 text-center">Where yᵢ = true label, ŷᵢ = predicted probability</p>
          </div>
        </div>
      )}
    </div>
  );
}
