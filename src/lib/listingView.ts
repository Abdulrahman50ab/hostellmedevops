export type HostelCardData = {
  id: number;
  title: string;
  area: string;
  address?: string;
  category: string;
  gender_policy: string;
  description: string;
  rent: number;
  featured?: boolean;
  rating?: number;
  review_count?: number;
  amenities?: string;
};

export function genderLabel(policy: string) {
  const value = policy.toLowerCase();
  if (value.includes("female") || value.includes("girl")) return "girls";
  if (value.includes("male") || value.includes("boy")) return "boys";
  return "mixed";
}

export function genderClass(policy: string) {
  const label = genderLabel(policy);
  if (label === "boys") return "bg-blue-100 text-blue-800";
  if (label === "girls") return "bg-pink-100 text-pink-800";
  return "bg-purple-100 text-purple-800";
}

export function amenityList(value?: string) {
  return String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function amenityKey(name: string) {
  return name.toLowerCase().replace("wi-fi", "wifi").replace("attached bath", "attached bathroom");
}

export const LAHORE_AREAS = [
  "Raiwind Road",
  "Johar Town",
  "Canal Road",
  "Gulberg III",
  "Model Town",
  "Bahria Town",
  "Township",
  "Garden Town",
  "Allama Iqbal Town",
  "DHA Phase 5",
  "Faisal Town",
  "Wapda Town",
];
