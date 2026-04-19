import { ExternalLink, ShoppingBag, Phone, MapPin, BookOpen, Globe } from 'lucide-react';

const RESOURCES = [
  {
    category: 'Government & Research',
    icon: '🏛️',
    items: [
      { name: 'KEPHIS – Kenya Plant Health Inspectorate', url: 'https://www.kephis.org', desc: 'Official plant health regulations & disease alerts', type: 'link' },
      { name: 'KARI/KALRO Research', url: 'https://www.kalro.org', desc: 'Kenya Agricultural Research, variety releases & advisories', type: 'link' },
      { name: 'CABI Plantwise Knowledge Bank', url: 'https://www.plantwise.org/knowledge-bank/', desc: 'Global plant pest & disease database with local context', type: 'link' },
    ],
  },
  {
    category: 'Pesticide & Agrovet Information',
    icon: '🧪',
    items: [
      { name: 'AgriExpert Kenya', url: 'https://agriexpert.co.ke', desc: 'Online agrovet, pesticide pricing & availability', type: 'link' },
      { name: 'Twiga Foods Platform', url: 'https://twiga.com', desc: 'B2B agri marketplace for farmers in Kenya', type: 'link' },
      { name: 'iProcure Agri-Input', url: 'https://www.iprocure.cc', desc: 'Rural agri-input distribution network Kenya', type: 'link' },
    ],
  },
  {
    category: 'Extension Services & Hotlines',
    icon: '📞',
    items: [
      { name: 'MOA Call Centre', url: 'tel:+254709819000', desc: 'Ministry of Agriculture: +254 709 819 000', type: 'phone' },
      { name: 'iShamba Farmer Helpline', url: 'tel:+254711082222', desc: '0711 082 222 – Free agri advice in Swahili & English', type: 'phone' },
      { name: 'CIMMYT Kenya Office', url: 'tel:+254206080000', desc: 'Maize & wheat research +254 20 608 0000', type: 'phone' },
    ],
  },
  {
    category: 'Weather & Market Prices',
    icon: '📊',
    items: [
      { name: 'AFA Horticultural Prices', url: 'https://www.horticulture.go.ke', desc: 'Official market prices for horticultural produce', type: 'link' },
      { name: 'FtF Market Monitor', url: 'https://feedthefuture.gov', desc: 'Feed the Future: Kenya market data & analysis', type: 'link' },
      { name: 'Open-Meteo Agriculture', url: 'https://open-meteo.com', desc: 'Free precision weather API used by LeafWise', type: 'link' },
    ],
  },
  {
    category: 'Learning Resources',
    icon: '📚',
    items: [
      { name: 'PlantVillage Dataset', url: 'https://plantvillage.psu.edu', desc: '54,000+ plant disease images used to train AI models', type: 'link' },
      { name: 'FAO e-Agriculture', url: 'https://www.fao.org/e-agriculture', desc: 'Food & Agriculture Organization digital tools', type: 'link' },
      { name: 'One Acre Fund Kenya', url: 'https://oneacrefund.org/countries/kenya', desc: 'Smallholder farmer support & training programs', type: 'link' },
    ],
  },
];

const PESTICIDE_PRICES = [
  { product: 'Ridomil Gold MZ (1kg)', category: 'Fungicide', price: 'KES 1,200–1,800', use: 'Late blight, downy mildew' },
  { product: 'Dithane M-45 (1kg)', category: 'Fungicide', price: 'KES 800–1,200', use: 'General fungal diseases' },
  { product: 'Copper Oxychloride (1kg)', category: 'Organic-ish Fungicide', price: 'KES 600–900', use: 'Bacterial diseases, blight' },
  { product: 'Karate Zeon (1L)', category: 'Insecticide', price: 'KES 1,500–2,200', use: 'Aphids, thrips, caterpillars' },
  { product: 'Neem Oil Extract (500ml)', category: 'Organic', price: 'KES 400–700', use: 'Broad-spectrum pest control' },
  { product: 'Mancozeb WP (1kg)', category: 'Fungicide', price: 'KES 700–1,100', use: 'Early blight, septoria' },
];

export default function MarketPanel() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-white font-bold text-xl">Agri Market & Resources</h2>
        <p className="text-gray-400 text-sm">Kenya agricultural tools, prices & support</p>
      </div>

      {/* Pesticide Price Guide */}
      <div className="bg-gray-800/50 rounded-xl border border-white/5 overflow-hidden">
        <div className="p-4 border-b border-white/5">
          <div className="flex items-center gap-2">
            <ShoppingBag size={15} className="text-green-400" />
            <span className="text-white text-sm font-semibold">Pesticide Price Guide (Kenya 2025)</span>
          </div>
          <p className="text-gray-500 text-xs mt-1">Approximate prices from major agrovets</p>
        </div>
        <div className="divide-y divide-white/5">
          {PESTICIDE_PRICES.map((item, i) => (
            <div key={i} className="p-3 flex items-center justify-between gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium truncate">{item.product}</p>
                <p className="text-gray-400 text-xs">{item.use}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-green-300 text-sm font-semibold">{item.price}</p>
                <p className="text-gray-500 text-xs">{item.category}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="p-3 bg-yellow-500/5 border-t border-yellow-500/10">
          <p className="text-yellow-400 text-xs">⚠️ Prices are indicative. Verify at your local agrovet or KEPHIS-registered distributor.</p>
        </div>
      </div>

      {/* Resource Links */}
      {RESOURCES.map((section) => (
        <div key={section.category} className="bg-gray-800/50 rounded-xl border border-white/5 overflow-hidden">
          <div className="p-4 border-b border-white/5">
            <h4 className="text-white text-sm font-semibold">
              {section.icon} {section.category}
            </h4>
          </div>
          <div className="divide-y divide-white/5">
            {section.items.map((item, i) => (
              <a
                key={i}
                href={item.url}
                target={item.type === 'phone' ? '_self' : '_blank'}
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 p-3 hover:bg-white/5 transition-all group"
              >
                <div className="flex items-start gap-2.5 flex-1 min-w-0">
                  <div className="w-8 h-8 bg-gray-700 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                    {item.type === 'phone' ? (
                      <Phone size={13} className="text-green-400" />
                    ) : (
                      <Globe size={13} className="text-blue-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-white text-sm font-medium group-hover:text-green-300 transition-colors truncate">{item.name}</p>
                    <p className="text-gray-400 text-xs leading-tight">{item.desc}</p>
                  </div>
                </div>
                <ExternalLink size={13} className="text-gray-600 group-hover:text-green-400 transition-colors flex-shrink-0" />
              </a>
            ))}
          </div>
        </div>
      ))}

      {/* KALRO Contact Card */}
      <div className="bg-gradient-to-r from-green-900/40 to-emerald-900/30 border border-green-500/20 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-green-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
            <BookOpen size={18} className="text-green-400" />
          </div>
          <div>
            <p className="text-green-300 font-semibold text-sm">Kenya Agricultural Advice</p>
            <p className="text-gray-400 text-xs mt-1">
              Contact your nearest <strong className="text-white">County Agricultural Office</strong> for free extension services. 
              Sub-County Agriculture Officers (SCAO) provide on-farm diagnosis and advice.
            </p>
            <div className="flex items-center gap-1.5 mt-2">
              <MapPin size={11} className="text-green-400" />
              <span className="text-green-400 text-xs">Find your SCAO at ward level</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
