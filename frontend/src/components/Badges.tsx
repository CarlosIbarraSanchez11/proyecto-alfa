import React from 'react';
import type { AccountStatus, ProfileStatus, StreamingPlatform, SubscriptionStatus } from '../types';

const PLATFORM_STYLES: Record<StreamingPlatform, string> = {
  NETFLIX: 'bg-red-500/15 text-red-400 border-red-500/30',
  DISNEY_PLUS: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  MAX: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
  SPOTIFY: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  PRIME_VIDEO: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
  CRUNCHYROLL: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
  YOUTUBE_PREMIUM: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
  APPLE_TV: 'bg-slate-500/20 text-slate-200 border-slate-500/40',
  PARAMOUNT_PLUS: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30',
  OTHER: 'bg-zinc-500/15 text-zinc-300 border-zinc-500/30',
};

export const PlatformBadge: React.FC<{ platform: StreamingPlatform; label: string }> = ({ platform, label }) => (
  <span
    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
      PLATFORM_STYLES[platform] || PLATFORM_STYLES.OTHER
    }`}
  >
    {label}
  </span>
);

const ACCOUNT_STATUS_MAP: Record<AccountStatus, { label: string; cls: string }> = {
  ACTIVE: { label: 'Activa', cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
  FALLEN: { label: 'Caída', cls: 'bg-red-500/15 text-red-400 border-red-500/30' },
  EXPIRED: { label: 'Vencida', cls: 'bg-amber-500/15 text-amber-400 border-amber-500/30' },
  MAINTENANCE: { label: 'Mantenimiento', cls: 'bg-slate-500/20 text-slate-300 border-slate-500/30' },
};

export const AccountStatusBadge: React.FC<{ status: AccountStatus }> = ({ status }) => {
  const info = ACCOUNT_STATUS_MAP[status];
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${info.cls}`}>
      {info.label}
    </span>
  );
};

const PROFILE_STATUS_MAP: Record<ProfileStatus, { label: string; cls: string }> = {
  AVAILABLE: { label: 'Disponible', cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
  OCCUPIED: { label: 'Ocupado', cls: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30' },
  FALLEN: { label: 'Caído', cls: 'bg-red-500/15 text-red-400 border-red-500/30' },
  REPLACED: { label: 'Reemplazado', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
};

export const ProfileStatusBadge: React.FC<{ status: ProfileStatus }> = ({ status }) => {
  const info = PROFILE_STATUS_MAP[status];
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium border ${info.cls}`}>
      {info.label}
    </span>
  );
};

export const SubscriptionStatusBadge: React.FC<{
  status: SubscriptionStatus;
  daysRemaining: number;
}> = ({ status, daysRemaining }) => {
  if (status === 'CANCELLED') {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border bg-slate-500/20 text-slate-400 border-slate-600/40">
        Cancelada
      </span>
    );
  }
  if (status === 'EXPIRED' || daysRemaining < 0) {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border bg-red-500/15 text-red-400 border-red-500/30">
        Vencida ({Math.abs(daysRemaining)}d)
      </span>
    );
  }
  if (daysRemaining <= 3) {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border bg-amber-500/15 text-amber-300 border-amber-500/30">
        Por vencer ({daysRemaining}d)
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border bg-emerald-500/15 text-emerald-400 border-emerald-500/30">
      Activa ({daysRemaining}d)
    </span>
  );
};
