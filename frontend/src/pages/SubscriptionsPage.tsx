import React, { useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Zap,
  MessageCircle,
  RefreshCw,
  XCircle,
  History,
  Copy,
  CheckCircle2,
} from 'lucide-react';
import { accountsApi, clientsApi, subscriptionsApi } from '../api/services';
import { extractErrorMessage } from '../api/client';
import type {
  AccountProfile,
  Client,
  ReplacementHistory,
  Subscription,
  SubscriptionPayload,
} from '../types';
import { PlatformBadge, SubscriptionStatusBadge } from '../components/Badges';
import { Modal } from '../components/Modal';
import {
  getRenewalReminderWhatsAppUrl,
  getReplacementCredentialsWhatsAppUrl,
} from '../utils/whatsapp';

interface SubscriptionsPageProps {
  onNotify: (type: 'success' | 'error', text: string) => void;
}

const todayStr = () => new Date().toISOString().slice(0, 10);
const plusDaysStr = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

export const SubscriptionsPage: React.FC<SubscriptionsPageProps> = ({ onNotify }) => {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [availableProfiles, setAvailableProfiles] = useState<AccountProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'EXPIRING' | 'CANCELLED'>('ALL');
  const [replacingId, setReplacingId] = useState<number | null>(null);

  // Create modal
  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<SubscriptionPayload>({
    clientId: 0,
    profileId: 0,
    startDate: todayStr(),
    endDate: plusDaysStr(30),
    salePrice: 4.5,
    notes: '',
  });

  // Post 1-click replacement credentials modal
  const [replacedSub, setReplacedSub] = useState<Subscription | null>(null);

  // History modal
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyItems, setHistoryItems] = useState<ReplacementHistory[]>([]);
  const [historyTitle, setHistoryTitle] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [subs, cls, profs] = await Promise.all([
        subscriptionsApi.getAll(),
        clientsApi.getAll(),
        accountsApi.getAvailableProfiles(),
      ]);
      setSubscriptions(subs);
      setClients(cls);
      setAvailableProfiles(profs);
    } catch (err) {
      onNotify('error', extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreateModal = () => {
    setForm({
      clientId: clients[0]?.id || 0,
      profileId: availableProfiles[0]?.id || 0,
      startDate: todayStr(),
      endDate: plusDaysStr(30),
      salePrice: 4.5,
      notes: '',
    });
    setCreateOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.clientId || !form.profileId) {
      onNotify('error', 'Selecciona un cliente y un perfil disponible');
      return;
    }
    setSaving(true);
    try {
      await subscriptionsApi.create(form);
      onNotify('success', 'Suscripción creada exitosamente');
      setCreateOpen(false);
      load();
    } catch (err) {
      onNotify('error', extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  /**
   * REEMPLAZO EN 1 CLIC:
   * Asigna automáticamente otro perfil disponible de la misma plataforma
   * SIN extender la fecha de vencimiento (endDate se mantiene intacta).
   */
  const handleOneClickReplace = async (sub: Subscription) => {
    setReplacingId(sub.id);
    try {
      const updated = await subscriptionsApi.replaceOneClick(sub.id, {
        reason: 'Reemplazo en 1 clic desde panel de Suscripciones',
      });
      onNotify(
        'success',
        `Reemplazo listo para ${updated.clientName}. Vencimiento preservado: ${updated.endDate}`
      );
      setReplacedSub(updated);
      load();
    } catch (err) {
      onNotify('error', extractErrorMessage(err));
    } finally {
      setReplacingId(null);
    }
  };

  const handleRenew = async (sub: Subscription) => {
    try {
      await subscriptionsApi.renew(sub.id, { days: 30, salePrice: sub.salePrice });
      onNotify('success', `Suscripción de ${sub.clientName} renovada +30 días`);
      load();
    } catch (err) {
      onNotify('error', extractErrorMessage(err));
    }
  };

  const handleCancel = async (sub: Subscription) => {
    if (!confirm(`¿Cancelar la suscripción de ${sub.clientName} y liberar el perfil?`)) return;
    try {
      await subscriptionsApi.cancel(sub.id);
      onNotify('success', 'Suscripción cancelada y perfil liberado');
      load();
    } catch (err) {
      onNotify('error', extractErrorMessage(err));
    }
  };

  const openHistory = async (sub: Subscription) => {
    setHistoryTitle(`${sub.clientName} — ${sub.platformDisplayName}`);
    setHistoryOpen(true);
    try {
      setHistoryItems(await subscriptionsApi.getReplacements(sub.id));
    } catch (err) {
      onNotify('error', extractErrorMessage(err));
    }
  };

  const copyCredentials = (sub: Subscription) => {
    const txt = `${sub.platformDisplayName}\nCorreo: ${sub.accountEmail}\nClave: ${sub.accountPassword}\nPerfil: ${sub.profileName}${sub.profilePin ? `\nPIN: ${sub.profilePin}` : ''}\nVence: ${sub.endDate}`;
    navigator.clipboard.writeText(txt);
    onNotify('success', 'Credenciales copiadas al portapapeles');
  };

  const filtered = subscriptions.filter((s) => {
    const matchesQuery =
      s.clientName.toLowerCase().includes(query.toLowerCase()) ||
      s.accountEmail.toLowerCase().includes(query.toLowerCase()) ||
      s.platformDisplayName.toLowerCase().includes(query.toLowerCase());

    if (!matchesQuery) return false;
    if (statusFilter === 'ACTIVE') return s.status === 'ACTIVE';
    if (statusFilter === 'EXPIRING') return s.status === 'ACTIVE' && s.daysRemaining <= 5;
    if (statusFilter === 'CANCELLED') return s.status === 'CANCELLED';
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Suscripciones</h2>
          <p className="text-sm text-slate-400">
            Reemplazo automático en 1 clic sin extender vencimiento y alertas directas por WhatsApp
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/20 transition-colors self-start"
        >
          <Plus className="w-4 h-4" />
          Nueva Suscripción
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar cliente, cuenta o plataforma..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-800">
          {[
            { id: 'ALL', label: 'Todas' },
            { id: 'ACTIVE', label: 'Activas' },
            { id: 'EXPIRING', label: 'Por vencer' },
            { id: 'CANCELLED', label: 'Canceladas' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id as typeof statusFilter)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                statusFilter === tab.id
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-xs text-slate-400 uppercase tracking-wider bg-slate-950/40">
                <th className="py-3.5 px-4 font-medium">Cliente</th>
                <th className="py-3.5 px-4 font-medium">Servicio / Perfil</th>
                <th className="py-3.5 px-4 font-medium">Vencimiento</th>
                <th className="py-3.5 px-4 font-medium">Precio</th>
                <th className="py-3.5 px-4 font-medium text-right">Acciones Rápidas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400">
                    Cargando suscripciones...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400">
                    No hay suscripciones para mostrar.
                  </td>
                </tr>
              ) : (
                filtered.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-white">{sub.clientName}</p>
                      <p className="text-xs font-mono text-slate-400">{sub.clientPhone}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2 mb-1">
                        <PlatformBadge platform={sub.platform} label={sub.platformDisplayName} />
                        {sub.replacementCount > 0 && (
                          <button
                            onClick={() => openHistory(sub)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-violet-500/15 text-violet-300 border border-violet-500/30 text-[11px] font-medium hover:bg-violet-500/25"
                            title="Ver historial de reemplazos"
                          >
                            <History className="w-3 h-3" />
                            {sub.replacementCount} reempl.
                          </button>
                        )}
                      </div>
                      <p className="text-xs font-mono text-slate-300">{sub.accountEmail}</p>
                      <p className="text-xs text-slate-400">
                        {sub.profileName} {sub.profilePin ? `· PIN: ${sub.profilePin}` : ''}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="mb-1">
                        <SubscriptionStatusBadge status={sub.status} daysRemaining={sub.daysRemaining} />
                      </div>
                      <p className="text-xs text-slate-400">
                        {sub.startDate} → <strong className="text-slate-200">{sub.endDate}</strong>
                      </p>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-white">
                      ${Number(sub.salePrice).toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        {/* 1-CLICK REPLACEMENT BUTTON */}
                        {sub.status === 'ACTIVE' && (
                          <button
                            onClick={() => handleOneClickReplace(sub)}
                            disabled={replacingId === sub.id}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-xs font-semibold transition-colors disabled:opacity-50"
                            title="Reemplazar perfil en 1 clic sin extender la fecha de vencimiento"
                          >
                            <Zap className={`w-3.5 h-3.5 ${replacingId === sub.id ? 'animate-pulse' : ''}`} />
                            {replacingId === sub.id ? 'Reemplazando...' : 'Reemplazar 1-Clic'}
                          </button>
                        )}

                        {/* WHATSAPP ALERT BUTTON */}
                        <a
                          href={getRenewalReminderWhatsAppUrl(sub)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-semibold transition-colors"
                          title="Enviar alerta de vencimiento por WhatsApp"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          Alerta WA
                        </a>

                        {/* COPY CREDENTIALS */}
                        <button
                          onClick={() => copyCredentials(sub)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                          title="Copiar credenciales"
                        >
                          <Copy className="w-4 h-4" />
                        </button>

                        {/* RENEW +30D */}
                        {sub.status === 'ACTIVE' && (
                          <button
                            onClick={() => handleRenew(sub)}
                            className="p-1.5 rounded-lg text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10"
                            title="Renovar +30 días"
                          >
                            <RefreshCw className="w-4 h-4" />
                          </button>
                        )}

                        {/* CANCEL */}
                        {sub.status === 'ACTIVE' && (
                          <button
                            onClick={() => handleCancel(sub)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10"
                            title="Cancelar suscripción"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Subscription Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Nueva Suscripción"
        subtitle="Asigna un perfil disponible a un cliente"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Cliente *</label>
            <select
              required
              value={form.clientId}
              onChange={(e) => setForm({ ...form, clientId: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              <option value={0}>Selecciona un cliente</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.phone})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Perfil Disponible ({availableProfiles.length}) *
            </label>
            <select
              required
              value={form.profileId}
              onChange={(e) => setForm({ ...form, profileId: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              <option value={0}>Selecciona un perfil disponible</option>
              {availableProfiles.map((p) => (
                <option key={p.id} value={p.id}>
                  [{p.platformDisplayName}] {p.accountEmail} — {p.profileName} (PIN {p.pin})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Inicio *</label>
              <input
                type="date"
                required
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Vencimiento *</label>
              <input
                type="date"
                required
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Precio de venta ($) *</label>
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={form.salePrice}
              onChange={(e) => setForm({ ...form, salePrice: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Notas</label>
            <input
              value={form.notes || ''}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold disabled:opacity-60"
            >
              {saving ? 'Guardando...' : 'Crear Suscripción'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Instant 1-Click Replacement Result Modal */}
      <Modal
        open={!!replacedSub}
        onClose={() => setReplacedSub(null)}
        title="¡Reemplazo en 1 Clic Completado!"
        subtitle="La fecha de vencimiento original se mantuvo intacta"
      >
        {replacedSub && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div className="text-xs text-emerald-200 space-y-1">
                <p className="font-semibold">
                  Nuevo perfil asignado a {replacedSub.clientName} ({replacedSub.platformDisplayName})
                </p>
                <p>
                  Vencimiento conservado: <strong>{replacedSub.endDate}</strong> (sin extensión)
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs space-y-1.5 text-slate-200">
              <p>
                <span className="text-slate-500">Correo:</span> {replacedSub.accountEmail}
              </p>
              <p>
                <span className="text-slate-500">Clave:</span> {replacedSub.accountPassword}
              </p>
              <p>
                <span className="text-slate-500">Perfil:</span> {replacedSub.profileName}
              </p>
              {replacedSub.profilePin && (
                <p>
                  <span className="text-slate-500">PIN:</span> {replacedSub.profilePin}
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <a
                href={getReplacementCredentialsWhatsAppUrl(replacedSub)}
                target="_blank"
                rel="noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
              >
                <MessageCircle className="w-4 h-4" />
                Enviar credenciales por WhatsApp
              </a>
              <button
                onClick={() => copyCredentials(replacedSub)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
              >
                <Copy className="w-4 h-4" />
                Copiar
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Replacement History Modal */}
      <Modal
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        title="Historial de Reemplazos"
        subtitle={historyTitle}
      >
        {historyItems.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-6">Sin reemplazos registrados.</p>
        ) : (
          <div className="space-y-3">
            {historyItems.map((h) => (
              <div key={h.id} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
                <div className="flex items-center justify-between text-slate-400">
                  <span>{new Date(h.replacedAt).toLocaleString()}</span>
                </div>
                <p className="text-red-300 line-through">
                  Anterior: {h.oldAccountEmail} ({h.oldProfileName})
                </p>
                <p className="text-emerald-300 font-medium">
                  Nuevo: {h.newAccountEmail} ({h.newProfileName}
                  {h.newProfilePin ? ` · PIN ${h.newProfilePin}` : ''})
                </p>
                {h.reason && <p className="text-slate-500 italic">{h.reason}</p>}
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
};
