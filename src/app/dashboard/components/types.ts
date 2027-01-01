import type { Place } from "../../../lib/weather";

export type ModuleKey = "chat" | "land" | "activities" | "profiling";

export type FarmerProfile = {
  farmerName: string;
  landSize: string;
  cropType: string;
  soilType: string;
  irrigation: string;
};

export type Activity = {
  id: string;
  type: string;
  notes: string;
  ts: number; // epoch ms
  photo?: string; // small JPEG as a data URL
};

export type Reminder = { id: string; text: string; day: string }; // day: YYYY-MM-DD

export type AreaUnit = "acre" | "hectare" | "cent" | "sqft" | "sqm";

export const unitToSqMeters: Record<AreaUnit, number> = {
  acre: 4046.8564224,
  hectare: 10000,
  cent: 40.468564224,
  sqft: 0.09290304,
  sqm: 1,
};

export type CropType = "Empty" | "Paddy" | "Banana" | "Pepper" | "Coconut" | "Other";

export type Land = {
  id: string;
  name: string; // e.g., North Field
  location: string; // gps or manual
  sizeValue: number;
  sizeUnit: AreaUnit;
  cells: string[]; // marked squares of the 10 x 10 grid, as "row-column"
  crop: CropType;
  createdAt: number;
};

export type Farm = {
  profile: FarmerProfile;
  lands: Land[];
  activities: Activity[];
  reminders: Reminder[];
  place: Place;
};
