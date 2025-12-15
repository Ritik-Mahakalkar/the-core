import { saveToLocalStorage, getFromLocalStorage } from './storageUtils';

export interface SeasonPricing {
  id: string;
  name: string;
  startDate: string; // MM-DD format
  endDate: string; // MM-DD format
  multiplier: number; // 1.0 = normal, 1.5 = 50% increase, 0.8 = 20% discount
  isActive: boolean;
}

const defaultSeasons: SeasonPricing[] = [
  {
    id: 'peak-summer',
    name: 'Peak Summer',
    startDate: '04-01',
    endDate: '06-30',
    multiplier: 1.5,
    isActive: true
  },
  {
    id: 'peak-winter',
    name: 'Peak Winter (Holidays)',
    startDate: '12-15',
    endDate: '01-10',
    multiplier: 1.75,
    isActive: true
  },
  {
    id: 'off-peak',
    name: 'Off-Peak Monsoon',
    startDate: '07-01',
    endDate: '09-30',
    multiplier: 0.8,
    isActive: true
  }
];

export const getSeasonPricing = (): SeasonPricing[] => {
  const stored = getFromLocalStorage('seasonPricing');
  if (stored) {
    return stored as SeasonPricing[];
  }
  saveToLocalStorage('seasonPricing', defaultSeasons);
  return defaultSeasons;
};

export const saveSeasonPricing = (seasons: SeasonPricing[]): boolean => {
  return saveToLocalStorage('seasonPricing', seasons);
};

export const getSeasonMultiplier = (date: Date): { multiplier: number; seasonName: string | null } => {
  const seasons = getSeasonPricing().filter(s => s.isActive);
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const dateStr = `${month}-${day}`;
  
  for (const season of seasons) {
    // Handle seasons that cross year boundary (e.g., Dec 15 - Jan 10)
    if (season.startDate > season.endDate) {
      if (dateStr >= season.startDate || dateStr <= season.endDate) {
        return { multiplier: season.multiplier, seasonName: season.name };
      }
    } else {
      if (dateStr >= season.startDate && dateStr <= season.endDate) {
        return { multiplier: season.multiplier, seasonName: season.name };
      }
    }
  }
  
  return { multiplier: 1.0, seasonName: null };
};

export const calculateSeasonalPrice = (basePrice: number, checkIn: Date, checkOut: Date): { 
  totalPrice: number; 
  averageMultiplier: number;
  breakdown: { date: Date; multiplier: number; seasonName: string | null }[] 
} => {
  const breakdown: { date: Date; multiplier: number; seasonName: string | null }[] = [];
  let totalMultiplier = 0;
  let nights = 0;
  
  const currentDate = new Date(checkIn);
  while (currentDate < checkOut) {
    const { multiplier, seasonName } = getSeasonMultiplier(currentDate);
    breakdown.push({ date: new Date(currentDate), multiplier, seasonName });
    totalMultiplier += multiplier;
    nights++;
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  const averageMultiplier = nights > 0 ? totalMultiplier / nights : 1;
  const totalPrice = basePrice * nights * averageMultiplier;
  
  return { totalPrice: Math.round(totalPrice), averageMultiplier, breakdown };
};
