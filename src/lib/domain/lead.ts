export const LEAD_KINDS = ["report", "call", "price-drop"] as const;
export type LeadKind = (typeof LEAD_KINDS)[number];

export const SPEND_BANDS = ["Under $500", "$500 to $2,000", "$2,000 to $10,000", "$10,000 to $50,000", "Over $50,000"] as const;
