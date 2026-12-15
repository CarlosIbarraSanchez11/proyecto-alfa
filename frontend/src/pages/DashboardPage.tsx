import React, { useEffect, useState } from 'react';
import {
  Repeat,
  AlertTriangle,
  Tv,
  ShieldCheck,
  DollarSign,
  TrendingUp,
  MessageCircle,
  RefreshCw,
  ArrowRightLeft,
} from 'lucide-react';
import { dashboardApi } from '../api/services';
import { extractErrorMessage } from '../api/client';
import type { DashboardSummary } from '../types';
import { PlatformBadge, SubscriptionStatusBadge } from '../components/Badges';
import { getRenewalReminderWhatsAppUrl } from '../utils/whatsapp';
import type { NavTab } from '../components/Layout';

interface DashboardPageProps {
  onNavigate: (tab: NavTab) => void;
  onNotify: (type: 'success' | 'error', text: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate, onNotify }) => {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await dashboardApi.getSummary();
      setData(res);
    } catch (err) {
      onNotify('error', extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400 text-sm">
        Cargando métricas del negocio...
      </div>
    );
  }

  if (!data) return null;

  const kpis = [
    {
      label: 'Suscripciones Activas',
      value: data.activeSubscriptions,
      sub: `${data.totalClients} clientes registrados`,
      icon: Repeat,
      color: 'text-indigo-400 bg-indigo-500/15 border-indigo-500/20',
      onClick: () => onNavigate('subscriptions'),
    },
    {
      label: 'Por Vencer (≤ 5 días)',
      value: data.expiringSoonCount,
      sub: `${data.expiredSubscriptions} vencidas`,
      icon: AlertTriangle,
      color: 'text-amber-400 bg-amber-500/15 border-amber-500/20',
      onClick: () => onNavigate('subscriptions'),
    },
    {
      label: 'Perfiles Disponibles',
      value: data.availableProfiles,
      sub: `${data.totalAccounts} cuentas (${data.fallenAccounts} caídas)`,
      icon: Tv,
      color: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/20',
      onClick: () => onNavigate('accounts'),
    },
    {
      label: 'En Garantía (30d)',
      value: data.accountsUnderWarranty,
      sub: `${data.totalProviders} proveedores activos`,
      icon: ShieldCheck,
      color: 'text-sky-400 bg-sky-500/15 border-sky-500/20',
      onClick: () => onNavigate('providers'),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Dashboard</h2>
          <p className="text-sm text-slate-400">Resumen operativo, inventario de perfiles y vencimientos próximos</p>
        </div>
        <button
          onClick={load}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-medium text-slate-300 hover:text-white transition-colors self-start"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Actualizar
        </button>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              onClick={kpi.onClick}
              className="text-left p-5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-all group"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-slate-400">{kpi.label}</span>
                <div className={`p-2 rounded-xl border ${kpi.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-3xl font-bold text-white tracking-tight">{kpi.value}</div>
              <div className="text-xs text-slate-400 mt-1">{kpi.sub}</div>
            </button>
          );
        })}
      </div>

      {/* Financial Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald-500/15 text-emerald-400">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-400">Ingresos Activos</p>
            <p className="text-xl font-bold text-white">${Number(data.activeRevenue).toFixed(2)}</p>
          </div>
        </div>
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-rose-500/15 text-rose-400">
            <Tv className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-400">Costo Cuentas Activas</p>
            <p className="text-xl font-bold text-white">${Number(data.activeAccountsCost).toFixed(2)}</p>
          </div>
        </div>
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-indigo-500/15 text-indigo-400">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-400">Margen Estimado</p>
            <p
              className={`text-xl font-bold ${
                Number(data.estimatedProfit) >= 0 ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              ${Number(data.estimatedProfit).toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Expiring Soon Alerts */}
        <div className="lg:col-span-2 rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">Alertas de Vencimiento Próximo</h3>
              <p className="text-xs text-slate-400">Envía recordatorios rápidos por WhatsApp</p>
            </div>
            <button
              onClick={() => onNavigate('subscriptions')}
              className="text-xs font-medium text-indigo-400 hover:text-indigo-300"
            >
              Ver todas →
            </button>
          </div>

          {data.expiringSoonSubscriptions.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-400">
              No hay suscripciones próximas a vencer en los próximos 5 días.
            </div>
          ) : (
            <div className="divide-y divide-slate-800/80">
              {data.expiringSoonSubscriptions.map((sub) => (
                <div
                  key={sub.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-800/30 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-white">{sub.clientName}</span>
                      <PlatformBadge platform={sub.platform} label={sub.platformDisplayName} />
                      <SubscriptionStatusBadge status={sub.status} daysRemaining={sub.daysRemaining} />
                    </div>
                    <p className="text-xs text-slate-400">
                      {sub.accountEmail} · {sub.profileName} · Vence:{' '}
                      <span className="text-slate-200 font-medium">{sub.endDate}</span>
                    </p>
                  </div>
                  <a
                    href={getRenewalReminderWhatsAppUrl(sub)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-semibold transition-colors shrink-0"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Recordar WhatsApp
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Stock by Platform */}
        <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-800">
            <h3 className="text-sm font-semibold text-white">Stock por Plataforma</h3>
            <p className="text-xs text-slate-400">Perfiles listos para venta o reemplazo</p>
          </div>
          <div className="p-4 space-y-3">
            {data.platformMetrics.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">Sin plataformas registradas</p>
            ) : (
              data.platformMetrics.map((m) => (
                <div
                  key={m.platform}
                  className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">{m.displayName}</p>
                    <p className="text-xs text-slate-400">
                      {m.totalAccounts} cta(s) · {m.activeSubscriptions} activa(s)
                    </p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`text-sm font-bold ${
                        m.availableProfiles > 0 ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {m.availableProfiles}
                    </span>
                    <p className="text-[11px] text-slate-400">disponibles</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent 1-click replacements */}
      {data.recentReplacements.length > 0 && (
        <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-800 flex items-center gap-2">
            <ArrowRightLeft className="w-4 h-4 text-indigo-400" />
            <h3 className="text-sm font-semibold text-white">Últimos Reemplazos en 1 Clic</h3>
          </div>
          <div className="divide-y divide-slate-800/80">
            {data.recentReplacements.map((r) => (
              <div key={r.id} className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-semibold text-white">{r.clientName}</span>{' '}
                  <span className="text-slate-400">({r.platformDisplayName})</span>:{' '}
                  <span className="text-red-300 line-through">{r.oldAccountEmail}</span> →{' '}
                  <span className="text-emerald-300 font-medium">
                    {r.newAccountEmail} ({r.newProfileName})
                  </span>
                </div>
                <span className="text-slate-500">{new Date(r.replacedAt).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
