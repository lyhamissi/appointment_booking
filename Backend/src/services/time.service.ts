export const BUSINESS_OPEN = '08:00';
export const BUSINESS_CLOSE = '18:00';
export const SLOT_INTERVAL = 30;

export const toMinutes = (time: string): number => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

export const fromMinutes = (minutes: number): string =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

export const addDuration = (time: string, durationMinutes: number): string =>
  fromMinutes(toMinutes(time) + durationMinutes);

export const generateSlots = (duration: number): string[] => {
  const slots: string[] = [];
  const open = toMinutes(BUSINESS_OPEN);
  const close = toMinutes(BUSINESS_CLOSE);
  for (let m = open; m + duration <= close; m += SLOT_INTERVAL) slots.push(fromMinutes(m));
  return slots;
};

export const rangesOverlap = (aStart: string, aEnd: string, bStart: string, bEnd: string) =>
  toMinutes(aStart) < toMinutes(bEnd) && toMinutes(bStart) < toMinutes(aEnd);
