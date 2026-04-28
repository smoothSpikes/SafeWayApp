
export enum IncidentType {
  ROAD_CLOSURE = 'Road Closure',
  HEAVY_SNOW = 'Heavy Snow',
  FLOODING = 'Flooding',
  ACCIDENT = 'Accident',
  CONSTRUCTION = 'Construction',
  ICY_ROADS = 'Icy Roads',
  GENDARMERIE_CHECKPOINT = 'Gendarmerie Checkpoint'
}

export enum ReportStatus {
  PENDING = 'Pending',
  VERIFIED = 'Verified',
  REJECTED = 'Rejected'
}

export enum UserRole {
  USER = 'User',
  ADMIN = 'Admin'
}

export interface Location {
  lat: number;
  lng: number;
}

export interface IncidentReport {
  id: string;
  type: IncidentType;
  description: string;
  location: Location;
  timestamp: number;
  reporterId: string;
  status: ReportStatus;
  confirmations: number;
  isVerified: boolean;
  isOfficial?: boolean;
}

export type Language = 'en' | 'fr' | 'ar';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  password?: string;
  phoneNumber?: string;
  photoUrl?: string;
  role: UserRole;
  balance: number;
  lockedBalance: number; 
  reportsCount: number;
  rewardedReportsToday: number;
  lastRewardTimestamp: number;
  isPremium: boolean;
  isTrial: boolean; 
  language: Language;
  defaultRegion?: string;
  autoRenew: boolean;
  savedPaymentLast4?: string;
  nextBillingDate?: number;
  pciToken?: string;
  analyticsConsent?: boolean;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  timestamp: number;
  isRead: boolean;
  type: 'alert' | 'reward' | 'system';
}

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  date: number;
  type: 'Premium_Subscription' | 'Reward_Payout' | 'Cash_Out';
  status: 'Completed' | 'Pending';
}

export interface EmergencyContact {
  name: string;
  phone: string;
  type: 'Medical' | 'Police' | 'Fire' | 'Roadside';
}
