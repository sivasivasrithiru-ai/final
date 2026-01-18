
export interface PlantDiseaseResult {
  plantName: string;
  diseaseName: string;
  diseaseCode: string;
  healthStatus: 'Healthy' | 'Infected' | 'Unknown';
  confidence: number;
  description: string;
  symptoms: string[];
  causes: string[];
  recommendations: string[];
}

export interface ScanHistoryItem {
  id: string;
  timestamp: number;
  image: string;
  result: PlantDiseaseResult;
}
