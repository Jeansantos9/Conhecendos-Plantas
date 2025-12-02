export enum IdentificationStatus {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export interface PlantCare {
  light: string;
  water: string;
  humidity: string;
  soil: string;
  temperature: string;
}

export interface PlantSafety {
  toxicity: string;
  petSafe: boolean;
}

export interface PlantData {
  isPlant: boolean;
  commonName: string;
  scientificName: string;
  description: string;
  family: string;
  origin: string;
  care: PlantCare;
  safety: PlantSafety;
  funFact: string;
}
