export enum Gender {
  MALE = 'オス',
  FEMALE = 'メス',
  CASTRATED = '去勢'
}

export enum CattleStatus {
  CALF = '子牛', // 育成中
  FATTENING = '肥育', // セリ前
  BREEDING = '繁殖', // 自家保留
  SOLD = '出荷済',
  DECEASED = '死亡'
}

export enum HealthStatus {
  HEALTHY = '健康',
  SICK = '病気',
  OBSERVATION = '要観察'
}

export interface VaccineType {
  id: string;
  name: string;
  recommendedDay?: number;
}

export interface VaccinationRecord {
  id: string;
  cattleId: string;
  vaccineId: string;
  vaccineName: string;
  date: string;
  completed: boolean;
}

export interface HealthLog {
  id: string;
  cattleId: string;
  date: string;
  status: HealthStatus;
  temperature?: number;
  symptoms: string[];
  notes?: string;
}

export interface BreedingRecord {
  id: string;
  cattleId: string;
  inseminationDate: string; // ISO
  bullName?: string;
  bullCode?: string; // Optional code
  expectedDate?: string; // ISO
  result?: 'pregnant' | 'failed' | 'delivered';
  notes?: string;
}

export interface AuctionRecord {
  cattleId: string;
  marketDate: string; // YYYY-MM
  price?: number;
  weight?: number;
  buyer?: string; // 購買者
  dayAgeAtSale?: number; // 日齢
  rank?: string;
}

export interface Cattle {
  id: string;
  // Name removed as per requirement
  tagNumber: string; // 個体識別番号 (10 digits)
  fatherLineage: string; // 父牛の血統
  motherLineage: string; // 母牛の血統
  motherId?: string; // Links to another Cattle.id or just text if not in system? Using this as Mother Tag Number (text) for simplicity if mother not registered, but ideally ID. Let's store the TAG NUMBER here if external, or ID if internal. Given the prompt "Mother ID is Mother Tag Number", we treat this as the Tag Number string.
  
  gender: Gender;
  birthDate: string; // ISO Date
  status: CattleStatus;
  notes?: string;
  marketTargetDate?: string; // YYYY-MM
  auctionResult?: AuctionRecord;
}

export interface AppData {
  cattle: Cattle[];
  vaccineTypes: VaccineType[];
  vaccinations: VaccinationRecord[];
  healthLogs: HealthLog[];
  breedingRecords: BreedingRecord[];
  bullDictionary: string[]; // List of famous/custom bulls
}