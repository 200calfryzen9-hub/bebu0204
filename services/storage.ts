import { AppData, VaccineType, Cattle, VaccinationRecord, HealthLog, BreedingRecord, Gender, CattleStatus } from '../types';
import { FAMOUS_BULLS } from '../constants';

const STORAGE_KEY = 'wagyumate_data_v3';

const DEFAULT_VACCINES: VaccineType[] = [
  { id: 'v1', name: '初乳製剤', recommendedDay: 0 },
  { id: 'v2', name: 'TSVワクチン', recommendedDay: 7 },
  { id: 'v3', name: 'バイコックス', recommendedDay: 14 },
  { id: 'v4', name: 'エクテシン', recommendedDay: 30 },
  { id: 'v5', name: 'アイボメック', recommendedDay: 60 },
];

const INITIAL_DATA: AppData = {
  cattle: [
    { 
      id: 'c1', 
      tagNumber: '1234567890', 
      fatherLineage: '福之姫',
      motherLineage: '安福久',
      motherId: '0987654321',
      gender: Gender.FEMALE, 
      birthDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 45).toISOString().split('T')[0], 
      status: CattleStatus.CALF,
      notes: '元気な子牛'
    },
    { 
      id: 'c2', 
      tagNumber: '0987654321',
      fatherLineage: '百合茂',
      motherLineage: '平茂勝',
      gender: Gender.FEMALE, // Fixed: Gender.BREEDING does not exist
      // Fixing Gender/Status mismatch in mock:
      status: CattleStatus.BREEDING,
      birthDate: '2018-05-20',
      notes: '母牛'
    },
    {
      id: 'c3',
      tagNumber: '1122334455',
      fatherLineage: '勝早桜5',
      motherLineage: 'アメリカン',
      motherId: '0987654321', // Child of c2
      gender: Gender.MALE,
      birthDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 150).toISOString().split('T')[0],
      status: CattleStatus.CALF,
      notes: ''
    }
  ],
  vaccineTypes: DEFAULT_VACCINES,
  vaccinations: [],
  healthLogs: [],
  breedingRecords: [],
  bullDictionary: FAMOUS_BULLS
};

// Fix gender type in mock above to strictly match enum
INITIAL_DATA.cattle[1].gender = Gender.FEMALE;

export const loadData = (): AppData => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      const parsed = JSON.parse(data);
      // Simple migration for old data structure if needed
      if (parsed.cattle && parsed.cattle.length > 0 && !parsed.cattle[0].fatherLineage) {
        parsed.cattle = parsed.cattle.map((c: any) => ({
          ...c,
          fatherLineage: c.fatherLineage || '未登録',
          motherLineage: c.motherLineage || '未登録',
          motherId: c.motherId || '',
        }));
      }
      // Ensure bullDictionary exists for older versions
      if (!parsed.bullDictionary) {
        parsed.bullDictionary = FAMOUS_BULLS;
      }
      return { ...INITIAL_DATA, ...parsed };
    }
    return INITIAL_DATA;
  } catch (e) {
    console.error("Failed to load data", e);
    return INITIAL_DATA;
  }
};

export const saveData = (data: AppData) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error("Failed to save data", e);
  }
};