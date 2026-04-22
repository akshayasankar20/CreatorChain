export type ContentType = "music" | "art" | "photography" | "design";
export type LicenseType = "pay-per-use" | "subscription" | "full-purchase";

export interface Creator {
  id: string;
  name: string;
  bio: string;
  avatar: string;
  wallet: string;
  verified: boolean;
  totalEarnings: number;
  contentCount: number;
}

export interface ContentItem {
  id: string;
  title: string;
  description: string;
  type: ContentType;
  creator: Creator;
  thumbnail: string;
  price: number;
  royaltyPercent: number;
  sha256: string;
  pHash?: string;
  audioFingerprint?: string;
  ipfsCid: string;
  mintedNft: boolean;
  usageCount: number;
  createdAt: string;
  license: LicenseType;
  tags: string[];
}

export interface Transaction {
  id: string;
  contentId: string;
  contentTitle: string;
  buyer: string;
  amount: number;
  creatorShare: number;
  platformFee: number;
  date: string;
  type: "purchase" | "license" | "royalty";
}

export interface Notification {
  id: string;
  message: string;
  date: string;
  read: boolean;
  type: "usage" | "payment" | "system";
}

export const creators: Creator[] = [
  { id: "c1", name: "Luna Waves", bio: "Electronic music producer & sound designer", avatar: "", wallet: "0x1a2b...3c4d", verified: true, totalEarnings: 12.5, contentCount: 24 },
  { id: "c2", name: "Pixel Nomad", bio: "Digital artist exploring surreal landscapes", avatar: "", wallet: "0x5e6f...7g8h", verified: true, totalEarnings: 8.3, contentCount: 18 },
  { id: "c3", name: "Aria Lens", bio: "Street & nature photographer", avatar: "", wallet: "0x9i0j...1k2l", verified: false, totalEarnings: 3.1, contentCount: 42 },
  { id: "c4", name: "Vector Studio", bio: "Brand identity & UI design", avatar: "", wallet: "0x3m4n...5o6p", verified: true, totalEarnings: 19.7, contentCount: 31 },
];

export const contentItems: ContentItem[] = [
  { id: "ct1", title: "Neon Dreamscape", description: "A surreal digital painting of a neon-lit cityscape", type: "art", creator: creators[1], thumbnail: "", price: 0.5, royaltyPercent: 10, sha256: "a1b2c3d4e5f6", pHash: "f0e1d2c3b4a5", ipfsCid: "QmXyz...abc", mintedNft: true, usageCount: 47, createdAt: "2026-02-15", license: "pay-per-use", tags: ["surreal", "neon", "cityscape"] },
  { id: "ct2", title: "Midnight Pulse", description: "Deep electronic ambient track with modular synths", type: "music", creator: creators[0], thumbnail: "", price: 0.3, royaltyPercent: 15, sha256: "b2c3d4e5f6g7", audioFingerprint: "fp_001_midnight", ipfsCid: "QmAbc...def", mintedNft: true, usageCount: 123, createdAt: "2026-01-20", license: "subscription", tags: ["ambient", "electronic", "synth"] },
  { id: "ct3", title: "Urban Solitude", description: "Black and white street photography series", type: "photography", creator: creators[2], thumbnail: "", price: 0.15, royaltyPercent: 8, sha256: "c3d4e5f6g7h8", pHash: "a5b4c3d2e1f0", ipfsCid: "QmDef...ghi", mintedNft: false, usageCount: 89, createdAt: "2026-03-01", license: "pay-per-use", tags: ["street", "bw", "urban"] },
  { id: "ct4", title: "Geometric Brand Kit", description: "Complete brand identity with geometric patterns", type: "design", creator: creators[3], thumbnail: "", price: 1.2, royaltyPercent: 12, sha256: "d4e5f6g7h8i9", pHash: "96857a4b3c2d", ipfsCid: "QmGhi...jkl", mintedNft: true, usageCount: 34, createdAt: "2026-02-28", license: "full-purchase", tags: ["branding", "geometric", "identity"] },
  { id: "ct5", title: "Chromatic Waves", description: "Generative art piece with flowing color gradients", type: "art", creator: creators[1], thumbnail: "", price: 0.8, royaltyPercent: 10, sha256: "e5f6g7h8i9j0", pHash: "1234abcd5678", ipfsCid: "QmJkl...mno", mintedNft: true, usageCount: 62, createdAt: "2026-03-10", license: "pay-per-use", tags: ["generative", "abstract", "colorful"] },
  { id: "ct6", title: "Dawn Frequencies", description: "Atmospheric downtempo with field recordings", type: "music", creator: creators[0], thumbnail: "", price: 0.25, royaltyPercent: 15, sha256: "f6g7h8i9j0k1", audioFingerprint: "fp_002_dawn", ipfsCid: "QmMno...pqr", mintedNft: true, usageCount: 95, createdAt: "2026-03-05", license: "subscription", tags: ["downtempo", "atmospheric", "field-recording"] },
  { id: "ct7", title: "Golden Hour", description: "Landscape photography during magic hour", type: "photography", creator: creators[2], thumbnail: "", price: 0.2, royaltyPercent: 8, sha256: "g7h8i9j0k1l2", pHash: "abcdef123456", ipfsCid: "QmPqr...stu", mintedNft: false, usageCount: 156, createdAt: "2026-01-12", license: "pay-per-use", tags: ["landscape", "golden-hour", "nature"] },
  { id: "ct8", title: "Minimal UI System", description: "Clean design system with dark mode components", type: "design", creator: creators[3], thumbnail: "", price: 2.0, royaltyPercent: 12, sha256: "h8i9j0k1l2m3", pHash: "789012fedcba", ipfsCid: "QmStu...vwx", mintedNft: true, usageCount: 28, createdAt: "2026-03-18", license: "full-purchase", tags: ["ui", "minimal", "dark-mode"] },
];

export const transactions: Transaction[] = [
  { id: "t1", contentId: "ct1", contentTitle: "Neon Dreamscape", buyer: "0xaaa...bbb", amount: 0.5, creatorShare: 0.475, platformFee: 0.025, date: "2026-03-20", type: "purchase" },
  { id: "t2", contentId: "ct2", contentTitle: "Midnight Pulse", buyer: "0xccc...ddd", amount: 0.3, creatorShare: 0.285, platformFee: 0.015, date: "2026-03-19", type: "license" },
  { id: "t3", contentId: "ct4", contentTitle: "Geometric Brand Kit", buyer: "0xeee...fff", amount: 1.2, creatorShare: 1.14, platformFee: 0.06, date: "2026-03-18", type: "purchase" },
  { id: "t4", contentId: "ct2", contentTitle: "Midnight Pulse", buyer: "0xggg...hhh", amount: 0.045, creatorShare: 0.0428, platformFee: 0.0023, date: "2026-03-17", type: "royalty" },
  { id: "t5", contentId: "ct5", contentTitle: "Chromatic Waves", buyer: "0xiii...jjj", amount: 0.8, creatorShare: 0.76, platformFee: 0.04, date: "2026-03-16", type: "purchase" },
  { id: "t6", contentId: "ct6", contentTitle: "Dawn Frequencies", buyer: "0xkkk...lll", amount: 0.25, creatorShare: 0.2375, platformFee: 0.0125, date: "2026-03-15", type: "license" },
];

export const notifications: Notification[] = [
  { id: "n1", message: "Your track 'Midnight Pulse' was licensed by 0xccc...ddd", date: "2026-03-19", read: false, type: "usage" },
  { id: "n2", message: "Payment received: 0.285 ETH for 'Midnight Pulse'", date: "2026-03-19", read: false, type: "payment" },
  { id: "n3", message: "Royalty payment: 0.0428 ETH from 'Midnight Pulse' usage", date: "2026-03-17", read: true, type: "payment" },
  { id: "n4", message: "'Neon Dreamscape' was purchased by 0xaaa...bbb", date: "2026-03-20", read: false, type: "usage" },
  { id: "n5", message: "System: Your NFT for 'Chromatic Waves' has been minted", date: "2026-03-10", read: true, type: "system" },
];

export const earningsData = [
  { month: "Oct", earnings: 1.2 },
  { month: "Nov", earnings: 2.1 },
  { month: "Dec", earnings: 1.8 },
  { month: "Jan", earnings: 3.4 },
  { month: "Feb", earnings: 4.2 },
  { month: "Mar", earnings: 5.8 },
];

export const contentTypeIcons: Record<ContentType, string> = {
  music: "🎵",
  art: "🎨",
  photography: "📷",
  design: "✏️",
};
