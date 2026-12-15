export type StreamingPlatform =
  | 'NETFLIX'
  | 'DISNEY_PLUS'
  | 'MAX'
  | 'SPOTIFY'
  | 'PRIME_VIDEO'
  | 'CRUNCHYROLL'
  | 'YOUTUBE_PREMIUM'
  | 'APPLE_TV'
  | 'PARAMOUNT_PLUS'
  | 'OTHER';

export type AccountStatus = 'ACTIVE' | 'FALLEN' | 'EXPIRED' | 'MAINTENANCE';
export type ProfileStatus = 'AVAILABLE' | 'OCCUPIED' | 'FALLEN' | 'REPLACED';
export type SubscriptionStatus = 'ACTIVE' | 'EXPIRED' | 'CANCELLED';

export const PLATFORMS: { value: StreamingPlatform; label: string }[] = [
  { value: 'NETFLIX', label: 'Netflix' },
  { value: 'DISNEY_PLUS', label: 'Disney+' },
  { value: 'MAX', label: 'Max' },
  { value: 'SPOTIFY', label: 'Spotify' },
  { value: 'PRIME_VIDEO', label: 'Prime Video' },
  { value: 'CRUNCHYROLL', label: 'Crunchyroll' },
  { value: 'YOUTUBE_PREMIUM', label: 'YouTube Premium' },
  { value: 'APPLE_TV', label: 'Apple TV+' },
  { value: 'PARAMOUNT_PLUS', label: 'Paramount+' },
  { value: 'OTHER', label: 'Otra' },
];

export interface AuthResponse {
  token: string | null;
  username: string;
  fullName: string;
  role: string;
}

export interface Provider {
  id: number;
  name: string;
  contactName: string | null;
  phone: string;
  email: string | null;
  warrantyDays: number;
  notes: string | null;
  active: boolean;
  accountsCount: number;
  createdAt: string;
}

export interface ProviderPayload {
  name: string;
  contactName?: string;
  phone: string;
  email?: string;
  warrantyDays: number;
  notes?: string;
  active?: boolean;
}

export interface Client {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  notes: string | null;
  activeSubscriptionsCount: number;
  createdAt: string;
}

export interface ClientPayload {
  name: string;
  phone: string;
  email?: string;
  notes?: string;
}

export interface AccountProfile {
  id: number;
  accountId: number;
  platform: StreamingPlatform;
  platformDisplayName: string;
  accountEmail: string;
  accountPassword: string;
  accountExpirationDate: string;
  profileName: string;
  pin: string | null;
  status: ProfileStatus;
}

export interface StreamingAccount {
  id: number;
  platform: StreamingPlatform;
  platformDisplayName: string;
  email: string;
  password: string;
  providerId: number | null;
  providerName: string;
  providerPhone: string | null;
  purchaseDate: string;
  expirationDate: string;
  warrantyEndDate: string;
  underWarranty: boolean;
  warrantyDaysRemaining: number;
  costPrice: number;
  maxProfiles: number;
  availableProfilesCount: number;
  occupiedProfilesCount: number;
  status: AccountStatus;
  notes: string | null;
  profiles: AccountProfile[];
  createdAt: string;
}

export interface AccountPayload {
  platform: StreamingPlatform;
  email: string;
  password: string;
  providerId: number | null;
  purchaseDate: string;
  expirationDate: string;
  warrantyEndDate?: string;
  costPrice: number;
  maxProfiles: number;
  status?: AccountStatus;
  notes?: string;
}

export interface Subscription {
  id: number;
  clientId: number;
  clientName: string;
  clientPhone: string;
  profileId: number;
  profileName: string;
  profilePin: string | null;
  accountId: number;
  platform: StreamingPlatform;
  platformDisplayName: string;
  accountEmail: string;
  accountPassword: string;
  startDate: string;
  endDate: string;
  daysRemaining: number;
  expiringSoon: boolean;
  salePrice: number;
  status: SubscriptionStatus;
  replacementCount: number;
  lastReplacedAt: string | null;
  notes: string | null;
  createdAt: string;
}

export interface SubscriptionPayload {
  clientId: number;
  profileId: number;
  startDate: string;
  endDate: string;
  salePrice: number;
  notes?: string;
}

export interface ReplacementHistory {
  id: number;
  subscriptionId: number;
  clientName: string;
  platform: StreamingPlatform;
  platformDisplayName: string;
  oldAccountEmail: string;
  oldProfileName: string;
  newAccountEmail: string;
  newProfileName: string;
  newProfilePin: string | null;
  reason: string | null;
  replacedAt: string;
}

export interface PlatformMetric {
  platform: string;
  displayName: string;
  totalAccounts: number;
  availableProfiles: number;
  activeSubscriptions: number;
}

export interface DashboardSummary {
  activeSubscriptions: number;
  expiringSoonCount: number;
  expiredSubscriptions: number;
  totalAccounts: number;
  fallenAccounts: number;
  accountsUnderWarranty: number;
  availableProfiles: number;
  totalClients: number;
  totalProviders: number;
  activeRevenue: number;
  activeAccountsCost: number;
  estimatedProfit: number;
  platformMetrics: PlatformMetric[];
  expiringSoonSubscriptions: Subscription[];
  recentReplacements: ReplacementHistory[];
}
