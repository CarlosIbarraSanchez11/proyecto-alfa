import { api } from './client';
import type {
  AccountPayload,
  AccountProfile,
  AccountStatus,
  AuthResponse,
  Client,
  ClientPayload,
  DashboardSummary,
  ProfileStatus,
  Provider,
  ProviderPayload,
  ReplacementHistory,
  StreamingAccount,
  StreamingPlatform,
  Subscription,
  SubscriptionPayload,
} from '../types';

export const authApi = {
  login: (username: string, password: string) =>
    api.post<AuthResponse>('/auth/login', { username, password }).then((r) => r.data),
  register: (username: string, password: string, fullName: string) =>
    api.post<AuthResponse>('/auth/register', { username, password, fullName }).then((r) => r.data),
  me: () => api.get<AuthResponse>('/auth/me').then((r) => r.data),
};

export const dashboardApi = {
  getSummary: () => api.get<DashboardSummary>('/dashboard').then((r) => r.data),
};

export const providersApi = {
  getAll: () => api.get<Provider[]>('/providers').then((r) => r.data),
  create: (payload: ProviderPayload) => api.post<Provider>('/providers', payload).then((r) => r.data),
  update: (id: number, payload: ProviderPayload) =>
    api.put<Provider>(`/providers/${id}`, payload).then((r) => r.data),
  delete: (id: number) => api.delete(`/providers/${id}`),
};

export const clientsApi = {
  getAll: () => api.get<Client[]>('/clients').then((r) => r.data),
  create: (payload: ClientPayload) => api.post<Client>('/clients', payload).then((r) => r.data),
  update: (id: number, payload: ClientPayload) =>
    api.put<Client>(`/clients/${id}`, payload).then((r) => r.data),
  delete: (id: number) => api.delete(`/clients/${id}`),
};

export const accountsApi = {
  getAll: () => api.get<StreamingAccount[]>('/accounts').then((r) => r.data),
  getAvailableProfiles: (platform?: StreamingPlatform) =>
    api
      .get<AccountProfile[]>('/accounts/available-profiles', {
        params: platform ? { platform } : undefined,
      })
      .then((r) => r.data),
  create: (payload: AccountPayload) => api.post<StreamingAccount>('/accounts', payload).then((r) => r.data),
  update: (id: number, payload: AccountPayload) =>
    api.put<StreamingAccount>(`/accounts/${id}`, payload).then((r) => r.data),
  updateStatus: (id: number, status: AccountStatus) =>
    api.patch<StreamingAccount>(`/accounts/${id}/status`, { status }).then((r) => r.data),
  updateProfile: (profileId: number, payload: { profileName: string; pin?: string; status?: ProfileStatus }) =>
    api.put<AccountProfile>(`/accounts/profiles/${profileId}`, payload).then((r) => r.data),
  delete: (id: number) => api.delete(`/accounts/${id}`),
};

export const subscriptionsApi = {
  getAll: () => api.get<Subscription[]>('/subscriptions').then((r) => r.data),
  create: (payload: SubscriptionPayload) => api.post<Subscription>('/subscriptions', payload).then((r) => r.data),
  replaceOneClick: (
    id: number,
    payload?: { reason?: string; markOldAccountFallen?: boolean; targetProfileId?: number }
  ) => api.post<Subscription>(`/subscriptions/${id}/replace`, payload || {}).then((r) => r.data),
  renew: (id: number, payload?: { days?: number; salePrice?: number }) =>
    api.post<Subscription>(`/subscriptions/${id}/renew`, payload || { days: 30 }).then((r) => r.data),
  cancel: (id: number) => api.patch<Subscription>(`/subscriptions/${id}/cancel`).then((r) => r.data),
  getReplacements: (id: number) =>
    api.get<ReplacementHistory[]>(`/subscriptions/${id}/replacements`).then((r) => r.data),
};
