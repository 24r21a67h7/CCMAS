import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Lead {
  id: string;
  description: string;
  location?: string;
  addedAt: Date;
  broadcastedTo: string[];
}

export interface MissingChild {
  id: string;
  name: string;
  age: number;
  gender: "Male" | "Female" | "Other";
  photo: string;
  description: string;
  dressDescription: string;
  lastSeenLocation: string;
  lastSeenCity: string;
  lastSeenState: string;
  lastSeenStateCode: string;
  lastSeenLat?: number;
  lastSeenLng?: number;
  reportedAt: Date;
  contactName: string;
  contactPhone: string;
  officerBadgeNumber?: string;
  officerStation?: string;
  officerPosition?: string;
  status: "Missing" | "Found" | "Closed";
  additionalInfo?: string;
  resolutionNotes?: string;
  leads?: Lead[];
  aiReviewStatus?: "Pending" | "Passed" | "FalseReport" | "NeedsModification";
  aiReviewNotes?: string;
  aiReviewedAt?: Date;
}

export interface AlertStore {
  alerts: MissingChild[];
  dbSynced: boolean;
  saveAlert: (alert: MissingChild) => void;
  updateAlert: (id: string, updates: Partial<MissingChild>) => void;
  deleteAlert: (id: string) => void;
  addLead: (id: string, lead: Lead) => void;
  loadFromApi: () => Promise<void>;
  syncToApi: (alert: MissingChild) => Promise<void>;
  updateAlertAndSync: (id: string, updates: Partial<MissingChild>) => Promise<void>;
  syncLeadToApi: (caseId: string, lead: Lead) => Promise<void>;
  getActiveCases: () => MissingChild[];
}

const makeId = () => `case-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const h = (hours: number) => new Date(Date.now() - hours * 60 * 60 * 1000);

const childPhoto = (seed: string, gender: "Male" | "Female") => {
  const bg = gender === "Female" ? "ffd5dc" : "b6e3f4";
  return `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(seed)}&backgroundColor=${bg}&backgroundType=solid`;
};

export const SAMPLE_ALERTS: MissingChild[] = [
  {
    id: "sample-dl-1", name: "Aditya Sharma", age: 7, gender: "Male",
    photo: childPhoto("AditySharma7", "Male"),
    description: "Height: 3'6\", brown hair, fair complexion. Speaks Hindi & English. Birthmark on left cheek.",
    dressDescription: "Blue school uniform with dinosaur backpack",
    lastSeenLocation: "Delhi Central School Gate, Connaught Place", lastSeenCity: "New Delhi",
    lastSeenState: "Delhi", lastSeenStateCode: "DL", lastSeenLat: 28.6304, lastSeenLng: 77.2177,
    reportedAt: h(3), contactName: "Inspector Sharma", contactPhone: "011-23456789",
    officerBadgeNumber: "DL-4521", officerStation: "Connaught Place PS", officerPosition: "Inspector",
    status: "Missing", additionalInfo: "Last seen leaving school with unknown person. CCTV under review.", leads: [],
    aiReviewStatus: "Pending",
  },
  {
    id: "sample-mh-1", name: "Priya Patel", age: 9, gender: "Female",
    photo: childPhoto("PriyaPatel9Mumbai", "Female"),
    description: "Height: 4'2\", black braids, wheat complexion, wears glasses. Speaks Gujarati & Hindi.",
    dressDescription: "Pink dress with white shoes",
    lastSeenLocation: "Juhu Beach, near food stalls", lastSeenCity: "Mumbai",
    lastSeenState: "Maharashtra", lastSeenStateCode: "MH", lastSeenLat: 19.0979, lastSeenLng: 72.8265,
    reportedAt: h(48), contactName: "Officer Desai", contactPhone: "022-26543210",
    officerBadgeNumber: "MH-2287", officerStation: "Juhu PS", officerPosition: "Sub-Inspector",
    status: "Found", additionalInfo: "Found at friend's house in Bandra.",
    resolutionNotes: "Safely located on Carter Road. Parents notified.",
    leads: [{ id: "lead-mh-1", description: "Spotted near Carter Road with school friend", location: "Carter Road, Bandra", addedAt: h(36), broadcastedTo: ["Maharashtra"] }],
    aiReviewStatus: "Passed",
  },
  {
    id: "sample-dl-2", name: "Ravi Kumar", age: 5, gender: "Male",
    photo: childPhoto("RaviKumar5Delhi", "Male"),
    description: "Height: 3'2\", short black hair, dark complexion. Scar on right knee. Does not speak clearly.",
    dressDescription: "Red t-shirt and blue shorts",
    lastSeenLocation: "Connaught Place Market, Block A", lastSeenCity: "New Delhi",
    lastSeenState: "Delhi", lastSeenStateCode: "DL", lastSeenLat: 28.6317, lastSeenLng: 77.2195,
    reportedAt: h(6), contactName: "Officer Singh", contactPhone: "011-23357890",
    officerBadgeNumber: "DL-3301", officerStation: "Connaught Place PS", officerPosition: "Head Constable",
    status: "Missing", additionalInfo: "Separated from parents (visiting from Bihar) in crowded market.", leads: [],
    aiReviewStatus: "Pending",
  },
  {
    id: "sample-up-1", name: "Rohan Yadav", age: 8, gender: "Male",
    photo: childPhoto("RohanYadav8Lucknow", "Male"),
    description: "Height: 3'9\", curly black hair, wheatish complexion. Speaks Hindi. Has a mole near left eye.",
    dressDescription: "Green kurta with white pyjama",
    lastSeenLocation: "Hazratganj Market, near Janpath crossing", lastSeenCity: "Lucknow",
    lastSeenState: "Uttar Pradesh", lastSeenStateCode: "UP", lastSeenLat: 26.8467, lastSeenLng: 80.9462,
    reportedAt: h(10), contactName: "Inspector Yadav", contactPhone: "0522-2204567",
    officerBadgeNumber: "UP-5512", officerStation: "Hazratganj PS", officerPosition: "Inspector",
    status: "Missing", additionalInfo: "Child was shopping with mother and got separated in crowd.", leads: [],
    aiReviewStatus: "Pending",
  },
  {
    id: "sample-wb-1", name: "Meera Banerjee", age: 10, gender: "Female",
    photo: childPhoto("MeeraBanerjee10Kolkata", "Female"),
    description: "Height: 4'4\", straight black hair with braids, fair complexion. Speaks Bengali & English.",
    dressDescription: "White salwar kameez with blue dupatta",
    lastSeenLocation: "Rabindra Sarovar Lake, near south gate", lastSeenCity: "Kolkata",
    lastSeenState: "West Bengal", lastSeenStateCode: "WB", lastSeenLat: 22.5174, lastSeenLng: 88.3469,
    reportedAt: h(18), contactName: "Sub-Inspector Ghosh", contactPhone: "033-22145678",
    officerBadgeNumber: "WB-3344", officerStation: "Ballygunge PS", officerPosition: "Sub-Inspector",
    status: "Missing", additionalInfo: "Went for a walk in the park and didn't return.", leads: [],
    aiReviewStatus: "Pending",
  },
  {
    id: "sample-br-1", name: "Arjun Kumar", age: 6, gender: "Male",
    photo: childPhoto("ArjunKumar6Patna", "Male"),
    description: "Height: 3'3\", short straight hair, dark complexion. Speaks Bhojpuri & Hindi. Very shy.",
    dressDescription: "Yellow shirt, dark brown pants, no footwear",
    lastSeenLocation: "Gandhi Maidan fairground, eastern section", lastSeenCity: "Patna",
    lastSeenState: "Bihar", lastSeenStateCode: "BR", lastSeenLat: 25.6093, lastSeenLng: 85.1376,
    reportedAt: h(30), contactName: "Officer Kumar", contactPhone: "0612-2234567",
    officerBadgeNumber: "BR-1187", officerStation: "Gandhi Maidan PS", officerPosition: "Constable",
    status: "Missing", additionalInfo: "Separated from family at fairground. Family is from rural Bhojpur district.", leads: [],
    aiReviewStatus: "Pending",
  },
  {
    id: "sample-rj-1", name: "Kavya Sharma", age: 12, gender: "Female",
    photo: childPhoto("KavyaSharma12Jaipur", "Female"),
    description: "Height: 4'8\", long black hair, fair complexion. Wears glasses. Speaks Hindi & Rajasthani.",
    dressDescription: "Orange lehenga with green dupatta",
    lastSeenLocation: "Hawa Mahal tourist area, near gift shops", lastSeenCity: "Jaipur",
    lastSeenState: "Rajasthan", lastSeenStateCode: "RJ", lastSeenLat: 26.9239, lastSeenLng: 75.8267,
    reportedAt: h(5), contactName: "Inspector Sharma", contactPhone: "0141-2345678",
    officerBadgeNumber: "RJ-6623", officerStation: "Hawa Mahal PS", officerPosition: "Inspector",
    status: "Missing", additionalInfo: "Separated from school trip at tourist site. 24 other students present.", leads: [],
    aiReviewStatus: "Pending",
  },
  {
    id: "sample-ka-1", name: "Kiran Nair", age: 9, gender: "Male",
    photo: childPhoto("KiranNair9Bangalore", "Male"),
    description: "Height: 3'11\", curly hair, dark complexion. Speaks Kannada, Tamil & English.",
    dressDescription: "Blue jeans, white polo shirt, red sneakers",
    lastSeenLocation: "Lalbagh Botanical Garden, near glass house", lastSeenCity: "Bengaluru",
    lastSeenState: "Karnataka", lastSeenStateCode: "KA", lastSeenLat: 12.9495, lastSeenLng: 77.5855,
    reportedAt: h(12), contactName: "Inspector Nair", contactPhone: "080-22445566",
    officerBadgeNumber: "KA-4411", officerStation: "Lalbagh PS", officerPosition: "Inspector",
    status: "Missing", additionalInfo: "Went inside garden with cousins and got separated.", leads: [],
    aiReviewStatus: "Pending",
  },
  {
    id: "sample-tn-1", name: "Ananya Murugan", age: 7, gender: "Female",
    photo: childPhoto("AnanyaMurugan7Chennai", "Female"),
    description: "Height: 3'7\", long hair with flowers, dark complexion. Speaks Tamil. Has a small scar on forehead.",
    dressDescription: "Pink pavadai (half-saree), gold earrings",
    lastSeenLocation: "Marina Beach, near lighthouse", lastSeenCity: "Chennai",
    lastSeenState: "Tamil Nadu", lastSeenStateCode: "TN", lastSeenLat: 13.0475, lastSeenLng: 80.2824,
    reportedAt: h(8), contactName: "Sub-Inspector Murugan", contactPhone: "044-25345678",
    officerBadgeNumber: "TN-3355", officerStation: "Marina Beach PS", officerPosition: "Sub-Inspector",
    status: "Missing", additionalInfo: "Separated from family during evening walk on the beach.", leads: [],
    aiReviewStatus: "Pending",
  },
  {
    id: "sample-gj-1", name: "Raj Patel", age: 11, gender: "Male",
    photo: childPhoto("RajPatel11Ahmedabad", "Male"),
    description: "Height: 4'5\", short hair, wheatish complexion. Speaks Gujarati & Hindi. Studious child.",
    dressDescription: "Gray school uniform, red tie, black shoes",
    lastSeenLocation: "Law Garden Night Market, stall area C", lastSeenCity: "Ahmedabad",
    lastSeenState: "Gujarat", lastSeenStateCode: "GJ", lastSeenLat: 23.0225, lastSeenLng: 72.5714,
    reportedAt: h(24), contactName: "Inspector Patel", contactPhone: "079-27654321",
    officerBadgeNumber: "GJ-7712", officerStation: "Law Garden PS", officerPosition: "Inspector",
    status: "Missing", additionalInfo: "Went to buy ice cream at the market and did not return.", leads: [],
    aiReviewStatus: "Pending",
  },
  {
    id: "sample-mp-1", name: "Sunita Verma", age: 8, gender: "Female",
    photo: childPhoto("SunitaVerma8Bhopal", "Female"),
    description: "Height: 3'9\", medium-length hair, fair complexion. Speaks Hindi. Very talkative.",
    dressDescription: "Red frock with white polka dots, black sandals",
    lastSeenLocation: "Upper Lake (Bada Talaab), near boating ghat", lastSeenCity: "Bhopal",
    lastSeenState: "Madhya Pradesh", lastSeenStateCode: "MP", lastSeenLat: 23.2599, lastSeenLng: 77.4126,
    reportedAt: h(15), contactName: "Officer Verma", contactPhone: "0755-2345678",
    officerBadgeNumber: "MP-2290", officerStation: "TT Nagar PS", officerPosition: "Head Constable",
    status: "Missing", additionalInfo: "Left for playing outside and did not return. Neighbours last saw her near the lake.", leads: [],
    aiReviewStatus: "Pending",
  },
  {
    id: "sample-pb-1", name: "Harpreet Singh", age: 10, gender: "Male",
    photo: childPhoto("HarpreetSingh10Amritsar", "Male"),
    description: "Height: 4'3\", always wears pagh (turban), wheatish complexion. Speaks Punjabi & Hindi.",
    dressDescription: "Blue kurta pyjama, orange turban, white canvas shoes",
    lastSeenLocation: "Golden Temple complex, near langar hall", lastSeenCity: "Amritsar",
    lastSeenState: "Punjab", lastSeenStateCode: "PB", lastSeenLat: 31.6200, lastSeenLng: 74.8765,
    reportedAt: h(20), contactName: "Inspector Singh", contactPhone: "0183-2556789",
    officerBadgeNumber: "PB-1133", officerStation: "Golden Temple PS", officerPosition: "Inspector",
    status: "Missing", additionalInfo: "Got separated from family during langar (community meal) at the temple.", leads: [],
    aiReviewStatus: "Pending",
  },
  {
    id: "sample-ts-1", name: "Sai Reddy", age: 7, gender: "Male",
    photo: childPhoto("SaiReddy7Hyderabad", "Male"),
    description: "Height: 3'8\", short curly hair, dark complexion. Speaks Telugu. Loves cricket.",
    dressDescription: "Chennai Super Kings jersey, blue shorts, cricket cap",
    lastSeenLocation: "Hussain Sagar Lake Tankbund, near NTR statue", lastSeenCity: "Hyderabad",
    lastSeenState: "Telangana", lastSeenStateCode: "TS", lastSeenLat: 17.4239, lastSeenLng: 78.4738,
    reportedAt: h(9), contactName: "Inspector Reddy", contactPhone: "040-27890123",
    officerBadgeNumber: "TS-5544", officerStation: "Tankbund PS", officerPosition: "Inspector",
    status: "Missing", additionalInfo: "Was playing with friends near the lake. Friends returned home but he did not.", leads: [],
    aiReviewStatus: "Pending",
  },
  {
    id: "sample-od-1", name: "Priyanka Das", age: 9, gender: "Female",
    photo: childPhoto("PriyankaDas9Bhubaneswar", "Female"),
    description: "Height: 4'0\", long oiled hair, dark complexion, sharp features. Speaks Odia & Hindi.",
    dressDescription: "Yellow salwar kameez, rubber slippers",
    lastSeenLocation: "Bhubaneswar Railway Station, platform 2", lastSeenCity: "Bhubaneswar",
    lastSeenState: "Odisha", lastSeenStateCode: "OD", lastSeenLat: 20.2961, lastSeenLng: 85.8245,
    reportedAt: h(36), contactName: "Inspector Das", contactPhone: "0674-2345678",
    officerBadgeNumber: "OD-4422", officerStation: "Railway Station PS", officerPosition: "Inspector",
    status: "Missing", additionalInfo: "Travelling with grandmother who fell ill. Child was seen near platform 2 exit by station staff.", leads: [],
    aiReviewStatus: "Pending",
  },
  {
    id: "sample-kl-1", name: "Arjun Menon", age: 8, gender: "Male",
    photo: childPhoto("ArjunMenon8Kochi", "Male"),
    description: "Height: 3'10\", straight hair, fair complexion. Speaks Malayalam & English. Has a dimple on right cheek.",
    dressDescription: "White shirt, navy blue shorts, blue sandals",
    lastSeenLocation: "Marine Drive Kochi, near Children's Park", lastSeenCity: "Kochi",
    lastSeenState: "Kerala", lastSeenStateCode: "KL", lastSeenLat: 9.9312, lastSeenLng: 76.2673,
    reportedAt: h(14), contactName: "Inspector Menon", contactPhone: "0484-2345678",
    officerBadgeNumber: "KL-3311", officerStation: "Marine Drive PS", officerPosition: "Inspector",
    status: "Missing", additionalInfo: "Was last seen playing with other children at the park. Parents were sitting nearby.", leads: [],
    aiReviewStatus: "Pending",
  },
  {
    id: "sample-as-1", name: "Rina Borah", age: 11, gender: "Female",
    photo: childPhoto("RinaBorah11Guwahati", "Female"),
    description: "Height: 4'5\", waist-length straight hair, wheatish complexion. Speaks Assamese & Hindi.",
    dressDescription: "Traditional Mekhela chador (white with red border), carrying school bag",
    lastSeenLocation: "Kamakhya Temple road, near bus stand", lastSeenCity: "Guwahati",
    lastSeenState: "Assam", lastSeenStateCode: "AS", lastSeenLat: 26.1667, lastSeenLng: 91.7362,
    reportedAt: h(22), contactName: "Inspector Borah", contactPhone: "0361-2345678",
    officerBadgeNumber: "AS-2255", officerStation: "Kamakhya PS", officerPosition: "Inspector",
    status: "Missing", additionalInfo: "Was returning from school. Last seen at the Kamakhya bus stand.", leads: [],
    aiReviewStatus: "Pending",
  },
  {
    id: "sample-jh-1", name: "Rahul Oraon", age: 7, gender: "Male",
    photo: childPhoto("RahulOraon7Ranchi", "Male"),
    description: "Height: 3'6\", straight black hair, dark complexion. Speaks Oraon, Hindi. Has tribal tattoo on left arm.",
    dressDescription: "Torn brown shirt, khaki shorts, no footwear",
    lastSeenLocation: "Ranchi City Centre Mall, food court", lastSeenCity: "Ranchi",
    lastSeenState: "Jharkhand", lastSeenStateCode: "JH", lastSeenLat: 23.3441, lastSeenLng: 85.3096,
    reportedAt: h(40), contactName: "Inspector Singh", contactPhone: "0651-2345678",
    officerBadgeNumber: "JH-1188", officerStation: "City Centre PS", officerPosition: "Inspector",
    status: "Missing", additionalInfo: "Family had come to Ranchi for medical treatment. Child went outside hospital and did not return.", leads: [],
    aiReviewStatus: "Pending",
  },
  {
    id: "sample-hr-1", name: "Divya Malik", age: 9, gender: "Female",
    photo: childPhoto("DivyaMalik9Gurugram", "Female"),
    description: "Height: 4'1\", shoulder-length hair, fair complexion. Speaks Haryanvi & Hindi. Runs very fast.",
    dressDescription: "Purple churidar, pink dupatta, white sneakers",
    lastSeenLocation: "Cyber Hub Gurugram, near Phase 2 exit", lastSeenCity: "Gurugram",
    lastSeenState: "Haryana", lastSeenStateCode: "HR", lastSeenLat: 28.4595, lastSeenLng: 77.0266,
    reportedAt: h(7), contactName: "Inspector Malik", contactPhone: "0124-2345678",
    officerBadgeNumber: "HR-4499", officerStation: "DLF Phase 2 PS", officerPosition: "Inspector",
    status: "Missing", additionalInfo: "Was playing in residential complex and did not return when called. Security camera footage under review.", leads: [],
    aiReviewStatus: "Pending",
  },
  {
    id: "sample-ct-1", name: "Ankit Sahu", age: 6, gender: "Male",
    photo: childPhoto("AnkitSahu6Raipur", "Male"),
    description: "Height: 3'4\", very short hair, dark complexion. Speaks Chhattisgarhi & Hindi. Loves mangoes.",
    dressDescription: "Green half-sleeve shirt, white dhoti, no footwear",
    lastSeenLocation: "Raipur Central Bus Stand, platform area", lastSeenCity: "Raipur",
    lastSeenState: "Chhattisgarh", lastSeenStateCode: "CT", lastSeenLat: 21.2514, lastSeenLng: 81.6296,
    reportedAt: h(28), contactName: "Inspector Sahu", contactPhone: "0771-2345678",
    officerBadgeNumber: "CT-3366", officerStation: "Bus Stand PS", officerPosition: "Inspector",
    status: "Missing", additionalInfo: "Family was boarding a bus to their village. Child was with aunt who thought child was with parents.", leads: [],
    aiReviewStatus: "Pending",
  },
  {
    id: "sample-uk-1", name: "Geeta Rawat", age: 10, gender: "Female",
    photo: childPhoto("GeetaRawat10Dehradun", "Female"),
    description: "Height: 4'2\", long hair in two braids, fair complexion. Speaks Garhwali & Hindi. Very brave child.",
    dressDescription: "Blue sweater, dark jeans, brown boots",
    lastSeenLocation: "Clock Tower Dehradun, Paltan Bazaar", lastSeenCity: "Dehradun",
    lastSeenState: "Uttarakhand", lastSeenStateCode: "UK", lastSeenLat: 30.3165, lastSeenLng: 78.0322,
    reportedAt: h(16), contactName: "Inspector Rawat", contactPhone: "0135-2345678",
    officerBadgeNumber: "UK-2244", officerStation: "Paltan Bazaar PS", officerPosition: "Inspector",
    status: "Missing", additionalInfo: "Was at Paltan Bazaar with elder brother. Brother got distracted and lost sight of her.", leads: [],
    aiReviewStatus: "Pending",
  },
  {
    id: "sample-hp-1", name: "Mohan Thakur", age: 8, gender: "Male",
    photo: childPhoto("MohanThakur8Shimla", "Male"),
    description: "Height: 3'8\", short hair, very fair complexion with rosy cheeks. Speaks Pahari & Hindi.",
    dressDescription: "Warm jacket (navy), woolen cap (red), blue jeans, boots",
    lastSeenLocation: "The Ridge Shimla, near Christ Church", lastSeenCity: "Shimla",
    lastSeenState: "Himachal Pradesh", lastSeenStateCode: "HP", lastSeenLat: 31.1048, lastSeenLng: 77.1734,
    reportedAt: h(11), contactName: "Inspector Thakur", contactPhone: "0177-2345678",
    officerBadgeNumber: "HP-5577", officerStation: "The Ridge PS", officerPosition: "Inspector",
    status: "Missing", additionalInfo: "Went outside hotel to see snowfall. Parents found hotel room empty.", leads: [],
    aiReviewStatus: "Pending",
  },
  {
    id: "sample-ap-1", name: "Sneha Reddy", age: 11, gender: "Female",
    photo: childPhoto("SnehaReddy11Visakhapatnam", "Female"),
    description: "Height: 4'5\", long hair tied back, dark complexion. Speaks Telugu & English. Good singer.",
    dressDescription: "Sky blue churidar, white dupatta, silver anklets",
    lastSeenLocation: "RK Beach Visakhapatnam, near YMCA ground", lastSeenCity: "Visakhapatnam",
    lastSeenState: "Andhra Pradesh", lastSeenStateCode: "AP", lastSeenLat: 17.7231, lastSeenLng: 83.3377,
    reportedAt: h(26), contactName: "Inspector Reddy", contactPhone: "0891-2345678",
    officerBadgeNumber: "AP-6688", officerStation: "RK Beach PS", officerPosition: "Inspector",
    status: "Missing", additionalInfo: "Went to evening walk on beach with friends. Friends thought she had returned home.", leads: [],
    aiReviewStatus: "Pending",
  },
  {
    id: "sample-jk-1", name: "Aamir Khan", age: 9, gender: "Male",
    photo: childPhoto("AamirKhan9Srinagar", "Male"),
    description: "Height: 3'11\", curly hair, fair complexion with light eyes. Speaks Kashmiri & Urdu.",
    dressDescription: "Pheran (long traditional cloak, brown), white shalwar, cap",
    lastSeenLocation: "Dal Lake Boulevard, near Nishat Bagh taxi stand", lastSeenCity: "Srinagar",
    lastSeenState: "Jammu & Kashmir", lastSeenStateCode: "JK", lastSeenLat: 34.1218, lastSeenLng: 74.8423,
    reportedAt: h(32), contactName: "Inspector Ahmad", contactPhone: "0194-2345678",
    officerBadgeNumber: "JK-1199", officerStation: "Boulevard PS", officerPosition: "Inspector",
    status: "Missing", additionalInfo: "Family was on shikara ride. Child was left at shore with cousin who also lost sight.", leads: [],
    aiReviewStatus: "Pending",
  },
  {
    id: "sample-ga-1", name: "Maria D'Souza", age: 8, gender: "Female",
    photo: childPhoto("MariaDSouza8Panaji", "Female"),
    description: "Height: 3'10\", curly brown hair, fair complexion, freckles. Speaks Konkani, Portuguese & English.",
    dressDescription: "Yellow sundress with white flowers, pink sandals",
    lastSeenLocation: "Calangute Beach tourist area, Goa", lastSeenCity: "Panaji",
    lastSeenState: "Goa", lastSeenStateCode: "GA", lastSeenLat: 15.5440, lastSeenLng: 73.7551,
    reportedAt: h(4), contactName: "Inspector Fernandes", contactPhone: "0832-2345678",
    officerBadgeNumber: "GA-7733", officerStation: "Calangute PS", officerPosition: "Inspector",
    status: "Missing", additionalInfo: "Was playing near the beach shack area. Lifeguards searched the beach area.", leads: [],
    aiReviewStatus: "Pending",
  },
  {
    id: "sample-mn-1", name: "Ronika Devi", age: 7, gender: "Female",
    photo: childPhoto("RonikaDevi7Imphal", "Female"),
    description: "Height: 3'5\", straight black hair, yellowish complexion with sharp features. Speaks Meitei.",
    dressDescription: "Traditional Phanek (wrap-around skirt), white Innaphi shawl",
    lastSeenLocation: "Ima Keithel Women's Market, Imphal", lastSeenCity: "Imphal",
    lastSeenState: "Manipur", lastSeenStateCode: "MN", lastSeenLat: 24.8170, lastSeenLng: 93.9368,
    reportedAt: h(19), contactName: "Inspector Devi", contactPhone: "0385-2345678",
    officerBadgeNumber: "MN-2277", officerStation: "Ima Keithel PS", officerPosition: "Inspector",
    status: "Missing", additionalInfo: "Mother (a vendor at Ima Keithel market) turned her back for 5 minutes, child vanished.", leads: [],
    aiReviewStatus: "Pending",
  },
];

export const useAlertStore = create<AlertStore>()(
  persist(
    (set, get) => ({
      alerts: [],
      dbSynced: true,

      loadFromApi: async () => {
        try {
          const res = await fetch("/api/cases");
          if (!res.ok) throw new Error("API fetch failed");
          const data = await res.json();
          if (Array.isArray(data)) {
            set({ alerts: data, dbSynced: true });
          }
        } catch {
          // No fallback — only real, AI-verified reports are shown
        }
      },

      syncToApi: async (alert: MissingChild) => {
        const res = await fetch("/api/cases", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(alert),
        });
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          const err = new Error(body.rejectionReason || body.error || "Report rejected");
          (err as any).verification = body.verification;
          throw err;
        }
        return res.json();
      },

      updateAlertAndSync: async (id: string, updates: Partial<MissingChild>) => {
        set((state) => ({
          alerts: state.alerts.map((a) => (a.id === id ? { ...a, ...updates } : a)),
        }));
        try {
          await fetch(`/api/cases/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updates),
          });
        } catch {}
      },

      syncLeadToApi: async (caseId: string, lead: Lead) => {
        try {
          await fetch(`/api/cases/${caseId}/leads`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(lead),
          });
        } catch {}
      },

      saveAlert: (alert: MissingChild) => {
        set((state) => ({ alerts: [alert, ...state.alerts] }));
      },

      updateAlert: (id: string, updates: Partial<MissingChild>) => {
        set((state) => ({
          alerts: state.alerts.map((a) => (a.id === id ? { ...a, ...updates } : a)),
        }));
        fetch(`/api/cases/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updates),
        }).catch(() => {});
      },

      deleteAlert: (id: string) => {
        set((state) => ({ alerts: state.alerts.filter((a) => a.id !== id) }));
        fetch(`/api/cases/${id}`, { method: "DELETE" }).catch(() => {});
      },

      addLead: (id: string, lead: Lead) => {
        set((state) => ({
          alerts: state.alerts.map((a) =>
            a.id === id ? { ...a, leads: [...(a.leads || []), lead] } : a
          ),
        }));
        fetch(`/api/cases/${id}/leads`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(lead),
        }).catch(() => {});
      },

      getActiveCases: () => get().alerts.filter((a) => a.status === "Missing"),
    }),
    {
      name: "missing-child-alerts-v6",
      partialize: (state) => ({ alerts: state.alerts, dbSynced: state.dbSynced }),
    }
  )
);
