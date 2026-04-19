export interface DiagnosisResult {
  plantName: string;
  scientificName: string;
  diseaseName: string;
  diseaseType: string;
  confidence: number;
  vitality: number;
  severity: 'Healthy' | 'Mild' | 'Moderate' | 'Severe' | 'Critical';
  symptoms: string[];
  causes: string[];
  organicTreatments: string[];
  chemicalTreatments: string[];
  preventionTips: string[];
  affectedArea: string;
  spreadRisk: string;
  harvestImpact: string;
  regionalContext: string;
  urgencyLevel: 'Monitor' | 'Act Soon' | 'Urgent' | 'Emergency';
  weatherAdvisory?: string;
}

export interface ScanRecord {
  id: string;
  timestamp: Date;
  imageUrl: string;
  result: DiagnosisResult;
  location?: string;
  region?: string;
}

export interface WeatherData {
  temperature: number;
  humidity: number;
  windSpeed: number;
  description: string;
  precipitation: number;
  diseaseRisk: string;
}

export type AppTab = 'scan' | 'history' | 'market' | 'weather' | 'learn';
export type ScanMode = 'camera' | 'upload';
