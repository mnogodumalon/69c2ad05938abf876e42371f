// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
export type GeoLocation = { lat: number; long: number; info?: string };

export interface Reiseplanung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    reiseziel?: string;
    land?: string;
    abreisedatum?: string; // Format: YYYY-MM-DD oder ISO String
    rueckreisedatum?: string; // Format: YYYY-MM-DD oder ISO String
    unterkunft?: string;
    geplantes_budget?: number;
    tatsaechliche_kosten?: number;
    reiseart?: LookupValue;
    notizen?: string;
  };
}

export const APP_IDS = {
  REISEPLANUNG: '69c2acf17af7427d721b5895',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  reiseplanung: {
    reiseart: [{ key: "strandurlaub", label: "Strandurlaub" }, { key: "staedtereise", label: "Städtereise" }, { key: "wanderurlaub", label: "Wanderurlaub" }, { key: "rundreise", label: "Rundreise" }],
  },
};

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'reiseplanung': {
    'reiseziel': 'string/text',
    'land': 'string/text',
    'abreisedatum': 'date/date',
    'rueckreisedatum': 'date/date',
    'unterkunft': 'string/text',
    'geplantes_budget': 'number',
    'tatsaechliche_kosten': 'number',
    'reiseart': 'lookup/radio',
    'notizen': 'string/textarea',
  },
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateReiseplanung = StripLookup<Reiseplanung['fields']>;