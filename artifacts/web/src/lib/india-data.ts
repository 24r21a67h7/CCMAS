export interface IndianState {
  code: string;
  name: string;
}

export const indianStates: IndianState[] = [
  { code: "AN", name: "Andaman and Nicobar Islands" },
  { code: "AP", name: "Andhra Pradesh" },
  { code: "AR", name: "Arunachal Pradesh" },
  { code: "AS", name: "Assam" },
  { code: "BR", name: "Bihar" },
  { code: "CH", name: "Chandigarh" },
  { code: "CG", name: "Chhattisgarh" },
  { code: "DN", name: "Dadra and Nagar Haveli" },
  { code: "DD", name: "Daman and Diu" },
  { code: "DL", name: "Delhi" },
  { code: "GA", name: "Goa" },
  { code: "GJ", name: "Gujarat" },
  { code: "HR", name: "Haryana" },
  { code: "HP", name: "Himachal Pradesh" },
  { code: "JK", name: "Jammu and Kashmir" },
  { code: "JH", name: "Jharkhand" },
  { code: "KA", name: "Karnataka" },
  { code: "KL", name: "Kerala" },
  { code: "LA", name: "Ladakh" },
  { code: "LD", name: "Lakshadweep" },
  { code: "MP", name: "Madhya Pradesh" },
  { code: "MH", name: "Maharashtra" },
  { code: "MN", name: "Manipur" },
  { code: "ML", name: "Meghalaya" },
  { code: "MZ", name: "Mizoram" },
  { code: "NL", name: "Nagaland" },
  { code: "OR", name: "Odisha" },
  { code: "PY", name: "Puducherry" },
  { code: "PB", name: "Punjab" },
  { code: "RJ", name: "Rajasthan" },
  { code: "SK", name: "Sikkim" },
  { code: "TN", name: "Tamil Nadu" },
  { code: "TG", name: "Telangana" },
  { code: "TR", name: "Tripura" },
  { code: "UP", name: "Uttar Pradesh" },
  { code: "UK", name: "Uttarakhand" },
  { code: "WB", name: "West Bengal" },
];

export const citiesByState: Record<string, string[]> = {
  DL: ["New Delhi", "North Delhi", "South Delhi", "East Delhi", "West Delhi", "Central Delhi"],
  MH: ["Mumbai", "Pune", "Nagpur", "Thane", "Nashik", "Aurangabad", "Solapur"],
  UP: ["Lucknow", "Agra", "Varanasi", "Meerut", "Kanpur", "Allahabad", "Ghaziabad"],
  TN: ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli"],
  KA: ["Bengaluru", "Mysuru", "Mangaluru", "Hubli", "Dharwad", "Belagavi"],
  GJ: ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar", "Jamnagar"],
  RJ: ["Jaipur", "Jodhpur", "Udaipur", "Kota", "Ajmer", "Bikaner"],
  WB: ["Kolkata", "Howrah", "Durgapur", "Asansol", "Siliguri", "Rajpur Sonarpur"],
  BR: ["Patna", "Gaya", "Muzaffarpur", "Bhagalpur", "Darbhanga"],
  MP: ["Bhopal", "Indore", "Jabalpur", "Gwalior", "Ujjain"],
  HR: ["Gurugram", "Faridabad", "Hisar", "Rohtak", "Ambala", "Panipat"],
  PB: ["Chandigarh", "Ludhiana", "Amritsar", "Jalandhar", "Patiala"],
  AP: ["Visakhapatnam", "Vijayawada", "Guntur", "Nellore", "Kurnool"],
  TG: ["Hyderabad", "Warangal", "Nizamabad", "Karimnagar", "Khammam"],
  KL: ["Thiruvananthapuram", "Kochi", "Kozhikode", "Thrissur", "Kollam"],
  AS: ["Guwahati", "Silchar", "Dibrugarh", "Jorhat", "Nagaon"],
  OR: ["Bhubaneswar", "Cuttack", "Rourkela", "Brahmapur", "Sambalpur"],
  JH: ["Ranchi", "Jamshedpur", "Dhanbad", "Bokaro", "Deoghar"],
  CG: ["Raipur", "Bhilai", "Bilaspur", "Durg", "Korba"],
  HP: ["Shimla", "Dharamsala", "Mandi", "Solan", "Kullu"],
};

// Get neighboring states for expansion logic
const stateNeighbors: Record<string, string[]> = {
  DL: ["UP", "HR"],
  MH: ["GJ", "MP", "CG", "TL", "KA", "GA"],
  UP: ["DL", "HR", "UK", "HP", "BR", "JH", "CG", "MP", "RJ"],
  KA: ["MH", "GA", "KL", "TN", "AP", "TG"],
  GJ: ["MH", "MP", "RJ"],
  TN: ["KL", "KA", "AP"],
  TG: ["AP", "KA", "MH", "CG", "OR"],
  WB: ["OR", "JH", "BR", "SK", "AS"],
  RJ: ["PB", "HR", "UP", "MP", "GJ"],
  MP: ["RJ", "UP", "CG", "MH", "GJ"],
};

export function getNeighboringStates(stateCode: string): string[] {
  return stateNeighbors[stateCode] || [];
}

export function getVisibleStates(stateCode: string, reportedAt: Date): string[] {
  const hoursSince = (Date.now() - new Date(reportedAt).getTime()) / (1000 * 60 * 60);
  
  const visible = [stateCode];
  
  if (hoursSince >= 12) {
    const neighbors = getNeighboringStates(stateCode);
    visible.push(...neighbors);
  }
  
  return visible;
}

export function getHoursSinceReport(reportedAt: Date): number {
  return (Date.now() - new Date(reportedAt).getTime()) / (1000 * 60 * 60);
}
