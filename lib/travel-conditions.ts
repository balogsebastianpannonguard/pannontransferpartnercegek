export const DEFAULT_TRAVEL_CONDITIONS = {
  minAdvanceHours: 2,
  maxAdvanceDays: 180,
  operatingHoursAirport: null,
  operatingHoursCity: {
    start: "05:00",
    end: "23:00",
  },
  maxPax: {
    standard: 9,
    executive: 7,
  },
  maxLuggagePerPax: {
    standard: 3,
    executive: 2,
  },
};

const PARTNER_TRAVEL_CONDITIONS = {
  catl: DEFAULT_TRAVEL_CONDITIONS,
  ecoproinnovation: {
    ...DEFAULT_TRAVEL_CONDITIONS,
    minAdvanceHours: 3,
  },
  ecoprobm: {
    ...DEFAULT_TRAVEL_CONDITIONS,
    minAdvanceHours: 3,
  },
  schaefflermotion: {
    ...DEFAULT_TRAVEL_CONDITIONS,
    minAdvanceHours: 4,
  },
  schaefflerdebrecen: {
    ...DEFAULT_TRAVEL_CONDITIONS,
    minAdvanceHours: 4,
  },
  ibusz: {
    ...DEFAULT_TRAVEL_CONDITIONS,
    minAdvanceHours: 4,
  },
  tama: {
    ...DEFAULT_TRAVEL_CONDITIONS,
    minAdvanceHours: 3,
    operatingHoursCity: {
      start: "05:30",
      end: "22:00",
    },
  },
  krones: {
    ...DEFAULT_TRAVEL_CONDITIONS,
    minAdvanceHours: 3,
  },
  keter: {
    ...DEFAULT_TRAVEL_CONDITIONS,
    minAdvanceHours: 3,
  },
  diehl: {
    ...DEFAULT_TRAVEL_CONDITIONS,
    minAdvanceHours: 3,
  },
  // DETKA: gyakran 20–50 fős vagy nagyobb csoportok utaznak, ezért nincs kategóriánkénti létszámkorlát
  // (a 200 csak technikai felső határ az elírások ellen).
  detka: {
    ...DEFAULT_TRAVEL_CONDITIONS,
    minAdvanceHours: 3,
    maxPax: {
      standard: 200,
      executive: 200,
    },
  },
  ni: {
    ...DEFAULT_TRAVEL_CONDITIONS,
    minAdvanceHours: 4,
    maxAdvanceDays: 210,
  },
} as const;

export function getTravelConditions(partnerKey?: string) {
  if (!partnerKey) {
    return DEFAULT_TRAVEL_CONDITIONS;
  }
  return PARTNER_TRAVEL_CONDITIONS[partnerKey as keyof typeof PARTNER_TRAVEL_CONDITIONS] || DEFAULT_TRAVEL_CONDITIONS;
}

export function isTimeInOperatingHours(
  time: string,
  operatingHours: { start: string; end: string } | null
): boolean {
  if (!operatingHours) {
    return true;
  }

  const [timeH, timeM] = time.split(':').map(Number);
  const [startH, startM] = operatingHours.start.split(':').map(Number);
  const [endH, endM] = operatingHours.end.split(':').map(Number);

  const timeMinutes = timeH * 60 + timeM;
  const startMinutes = startH * 60 + startM;
  const endMinutes = endH * 60 + endM;

  return timeMinutes >= startMinutes && timeMinutes <= endMinutes;
}
