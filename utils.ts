import { CattleStatus } from './types';

export const toJapaneseEra = (isoDate: string): string => {
  if (!isoDate) return '-';
  const d = new Date(isoDate);
  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  const day = d.getDate();

  if (year >= 2019) {
    return `R${year - 2018}年${month}月${day}日`;
  }
  if (year >= 1989) {
    return `H${year - 1988}年${month}月${day}日`;
  }
  if (year >= 1926) {
    return `S${year - 1925}年${month}月${day}日`;
  }
  return `${year}年${month}月${day}日`;
};

// Returns { era: 'R'|'H', year: number, month: number, day: number } from ISO
export const parseIsoToEra = (isoDate: string) => {
  const d = new Date(isoDate);
  const y = d.getFullYear();
  let era = 'R';
  let year = 1;
  
  if (y >= 2019) {
    era = 'R';
    year = y - 2018;
  } else if (y >= 1989) {
    era = 'H';
    year = y - 1988;
  }
  
  return { era, year, month: d.getMonth() + 1, day: d.getDate() };
};

export const toIsoFromEra = (era: string, year: number, month: number, day: number): string => {
  let gregYear = year;
  if (era === 'R') gregYear = 2018 + year;
  if (era === 'H') gregYear = 1988 + year;
  
  const m = month.toString().padStart(2, '0');
  const d = day.toString().padStart(2, '0');
  return `${gregYear}-${m}-${d}`;
};

export const getFormattedAge = (birthDate: string, status: CattleStatus): string => {
  const today = new Date();
  const birth = new Date(birthDate);
  
  if (status === CattleStatus.BREEDING) {
    const totalMonths = (today.getFullYear() - birth.getFullYear()) * 12 + (today.getMonth() - birth.getMonth());
    const adjustedTotalMonths = today.getDate() < birth.getDate() ? totalMonths - 1 : totalMonths;
    const years = Math.floor(adjustedTotalMonths / 12);
    const months = adjustedTotalMonths % 12;
    return `${years}歳${months}ヶ月`;
  }
  
  const diffTime = Math.abs(today.getTime() - birth.getTime());
  const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return `${days}日齢`;
};