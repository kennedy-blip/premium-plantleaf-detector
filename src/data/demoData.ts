import { DiagnosisResult } from '../types';

export const DEMO_DIAGNOSES: DiagnosisResult[] = [
  {
    plantName: 'Tomato',
    scientificName: 'Solanum lycopersicum',
    diseaseName: 'Late Blight',
    diseaseType: 'Fungal (Oomycete)',
    confidence: 94,
    vitality: 38,
    severity: 'Severe',
    symptoms: [
      'Dark water-soaked lesions on leaves with irregular brown patches',
      'White powdery sporulation visible under leaves in humid conditions',
      'Rapid browning and collapse of infected tissue',
      'Dark brown lesions on stems near soil line',
    ],
    causes: [
      'Phytophthora infestans oomycete pathogen',
      'Cool temperatures (10–25°C) combined with high humidity (>90%)',
      'Poor air circulation and dense planting',
      'Infected seed or transplant material',
    ],
    organicTreatments: [
      'Spray diluted copper sulfate solution (2g/L) every 7 days preventively',
      'Apply wood ash around plant base to alter pH and reduce spore germination',
      'Use neem oil extract (10ml/L) spray at early infection stage',
      'Remove and destroy all infected plant material immediately – do not compost',
    ],
    chemicalTreatments: [
      'Ridomil Gold MZ (metalaxyl + mancozeb) – 2.5g/L, apply every 10–14 days',
      'Dithane M-45 (mancozeb) – 2g/L water, preventive spray',
      'Acrobat MZ – effective after infection established',
    ],
    preventionTips: [
      'Plant certified blight-tolerant varieties (e.g., Shangi F1, Kilele F1)',
      'Ensure proper spacing (60cm between plants) for air circulation',
      'Water at base of plants, avoid wetting foliage',
      'Rotate tomatoes with non-Solanaceous crops every 2 seasons',
    ],
    affectedArea: '45% of leaf surface',
    spreadRisk: 'Very High – can spread to entire field within 3–5 days in wet weather',
    harvestImpact: '60–100% yield loss if untreated. Can destroy entire crop within 2 weeks.',
    regionalContext:
      'Late blight is extremely common in Limuru, Kiambu, and Meru highlands during March–May long rains. KEPHIS has registered Ridomil Gold MZ for use in Kenya. Consult your nearest County Agricultural Officer or call the iShamba helpline: 0711 082 222.',
    urgencyLevel: 'Urgent',
    weatherAdvisory:
      'Current cool, wet highland weather is highly favorable for late blight spread. Begin protective spraying immediately and inspect crops daily. Avoid spraying when rain is expected.',
  },
  {
    plantName: 'Maize',
    scientificName: 'Zea mays',
    diseaseName: 'Healthy Plant',
    diseaseType: 'Healthy',
    confidence: 91,
    vitality: 87,
    severity: 'Healthy',
    symptoms: ['Deep green coloration across all leaf surfaces', 'Strong upright plant structure with no lesions', 'Normal venation patterns with no discoloration'],
    causes: [],
    organicTreatments: ['Continue current management practices', 'Apply compost mulch to maintain soil moisture'],
    chemicalTreatments: ['No treatment required', 'Continue routine foliar nutrition if part of your program'],
    preventionTips: [
      'Maintain weed-free environment to reduce pest habitat',
      'Scout regularly for fall armyworm egg masses on young leaves',
      'Ensure adequate spacing for good air circulation',
    ],
    affectedArea: 'None – plant appears healthy',
    spreadRisk: 'N/A – healthy plant',
    harvestImpact: 'No current impact. Expected good yield if management continues.',
    regionalContext: 'Healthy maize plants in Kenya should be scouted regularly for Fall Armyworm (FAW), which is now endemic across all maize-growing areas. Report FAW outbreaks to your local extension officer.',
    urgencyLevel: 'Monitor',
    weatherAdvisory: 'Current conditions are suitable for maize growth. Watch for dry spells that could trigger aphid outbreaks.',
  },
];

export const getDemoImageUrl = () => '/images/leaf-hero.jpg';
