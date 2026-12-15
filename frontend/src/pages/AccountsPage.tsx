import React, { useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Eye,
  EyeOff,
  Copy,
  ShieldCheck,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  AlertOctagon,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import { accountsApi, providersApi } from '../api/services';
import { extractErrorMessage } from '../api/client';
import {
  PLATFORMS,
  type AccountPayload,
  type AccountStatus,
  type Provider,
  type StreamingAccount,
  type StreamingPlatform,
} from '../types';
import { AccountStatusBadge, PlatformBadge, ProfileStatusBadge } from '../components/Badges';
import { Modal } from '../components/Modal';
import { getProviderWarrantyWhatsAppUrl } from '../utils/whatsapp';

interface AccountsPageProps {
  onNotify: (type: 'success' | 'error', text: string) => void;
}

const todayStr = () => new Date().toISOString().slice(0, 10);
const plusDaysStr = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

export const AccountsPage: React.FC<AccountsPageProps> = ({ onNotify }) => {
  const [accounts, setAccounts] = useState<StreamingAccount[]>([]);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [platformFilter, setPlatformFilter] = useState<string>('ALL');
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [revealedIds, setRevealedIds] = useState<Record<number, boolean>>({});
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState<AccountPayload>({
    platform: 'NETFLIX',
    email: '',
    password: '',
    providerId: null,
    purchaseDate: todayStr(),
    expirationDate: plusDaysStr(30),
    costPrice: 12,
    maxProfiles: 5,
    status: 'ACTIVE',
    notes: '',
  });

  const load = async () => {
    setLoading(true);
    try {
      const [accs, provs] = await Promise.all([accountsApi.getAll(), providersApi.getAll()]);
      setAccounts(accs);
      setProviders(provs);
    } catch (err) {
      onNotify('error', extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await accountsApi.create(form);
      onNotify('success', 'Cuenta creada con sus perfiles y garantía de 30 días');
      setModalOpen(false);
      setForm({
        platform: 'NETFLIX',
        email: '',
        password: '',
        providerId: providers[0]?.id ?? null,
        purchaseDate: todayStr(),
        expirationDate: plusDaysStr(30),
        costPrice: 12,
        maxProfiles: 5,
        status: 'ACTIVE',
        notes: '',
      });
      load();
    } catch (err) {
      onNotify('error', extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (acc: StreamingAccount, status: AccountStatus) => {
    try {
      await accountsApi.updateStatus(acc.id, status);
      onNotify('success', `Cuenta marcada como ${status === 'FALLEN' ? 'Caída' : 'Activa'}`);
      load();
    } catch (err) {
      onNotify('error', extractErrorMessage(err));
    }
  };

  const handleDelete = async (acc: StreamingAccount) => {
    if (!confirm(`¿Eliminar la cuenta ${acc.email}?`)) return;
    try {
      await accountsApi.delete(acc.id);
      onNotify('success', 'Cuenta eliminada');
      load();
    } catch (err) {
      onNotify('error', extractErrorMessage(err));
    }
  };

  const copyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    onNotify('success', `${label} copiado al portapapeles`);
  };

  const filtered = accounts.filter((a) => {
    const matchesPlatform = platformFilter === 'ALL' || a.platform === platformFilter;
    const matchesQuery =
      a.email.toLowerCase().includes(query.toLowerCase()) ||
      a.providerName.toLowerCase().includes(query.toLowerCase()) ||
      a.platformDisplayName.toLowerCase().includes(query.toLowerCase());
    return matchesPlatform && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Cuentas y Perfiles</h2>
          <p className="text-sm text-slate-400">
            Inventario maestro de cuentas, PINs de perfiles y control de garantía de 30 días
          </p>
        </div>
        <button
          onClick={() => {
            setForm((f) => ({ ...f, providerId: providers[0]?.id ?? null }));
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/20 transition-colors self-start"
        >
          <Plus className="w-4 h-4" />
          Nueva Cuenta
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por correo, plataforma o proveedor..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
        <select
          value={platformFilter}
          onChange={(e) => setPlatformFilter(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
        >
          <option value="ALL">Todas las plataformas</option>
          {PLATFORMS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-400 text-sm">Cargando cuentas...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 rounded-2xl bg-slate-900/60 border border-slate-800 text-slate-400 text-sm">
          No hay cuentas registradas con estos filtros.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((acc) => {
            const expanded = expandedId === acc.id;
            const revealed = !!revealedIds[acc.id];
            return (
              <div
                key={acc.id}
                className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden hover:border-slate-700 transition-colors"
              >
                <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-2 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <PlatformBadge platform={acc.platform} label={acc.platformDisplayName} />
                      <AccountStatusBadge status={acc.status} />
                      {acc.underWarranty ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-sky-500/15 text-sky-300 border border-sky-500/30">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Garantía activa ({acc.warrantyDaysRemaining}d)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-800 text-slate-400 border border-slate-700">
                          <ShieldAlert className="w-3.5 h-3.5" />
                          Garantía vencida
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3 flex-wrap text-sm">
                      <button
                        onClick={() => copyText(acc.email, 'Correo')}
                        className="font-mono text-white hover:text-indigo-300 inline-flex items-center gap-1.5"
                        title="Copiar correo"
                      >
                        {acc.email}
                        <Copy className="w-3.5 h-3.5 text-slate-500" />
                      </button>
                      <span className="text-slate-600">•</span>
                      <div className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-300 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
                        <span>{revealed ? acc.password : '••••••••••'}</span>
                        <button
                          onClick={() => setRevealedIds((prev) => ({ ...prev, [acc.id]: !prev[acc.id] }))}
                          className="text-slate-400 hover:text-white"
                        >
                          {revealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={() => copyText(acc.password, 'Contraseña')}
                          className="text-slate-400 hover:text-white"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 flex-wrap text-xs text-slate-400">
                      <span>Proveedor: <strong className="text-slate-200">{acc.providerName}</strong></span>
                      <span>Vence: <strong className="text-slate-200">{acc.expirationDate}</strong></span>
                      <span>Costo: <strong className="text-slate-200">${Number(acc.costPrice).toFixed(2)}</strong></span>
                      <span>
                        Perfiles:{' '}
                        <strong className="text-emerald-400">{acc.availableProfilesCount} disp.</strong> /{' '}
                        <strong className="text-indigo-300">{acc.occupiedProfilesCount} ocup.</strong> / {acc.maxProfiles}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap shrink-0">
                    {acc.status === 'FALLEN' && acc.underWarranty && acc.providerPhone && (
                      <a
                        href={getProviderWarrantyWhatsAppUrl(acc)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-semibold"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        Reclamar Garantía
                      </a>
                    )}

                    {acc.status === 'ACTIVE' ? (
                      <button
                        onClick={() => handleStatusChange(acc, 'FALLEN')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/30 text-xs font-medium"
                      >
                        <AlertOctagon className="w-3.5 h-3.5" />
                        Marcar Caída
                      </button>
                    ) : (
                      <button
                        onClick={() => handleStatusChange(acc, 'ACTIVE')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-medium"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Reactivar
                      </button>
                    )}

                    <button
                      onClick={() => setExpandedId(expanded ? null : acc.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200"
                    >
                      Perfiles
                      {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>

                    <button
                      onClick={() => handleDelete(acc)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10"
                      title="Eliminar cuenta"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {expanded && (
                  <div className="px-5 pb-5 pt-2 border-t border-slate-800/80 bg-slate-950/40">
                    <p className="text-xs font-medium text-slate-400 mb-3">
                      Perfiles de esta cuenta ({acc.profiles.length})
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                      {acc.profiles.map((prof) => (
                        <div
                          key={prof.id}
                          className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex flex-col gap-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-white">{prof.profileName}</span>
                            <ProfileStatusBadge status={prof.status} />
                          </div>
                          <span className="text-[11px] font-mono text-slate-400">
                            PIN: <strong className="text-slate-200">{prof.pin || 'Sin PIN'}</strong>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Registrar Nueva Cuenta"
        subtitle="Se generarán automáticamente los perfiles con PIN y la garantía de 30 días según proveedor"
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Plataforma *</label>
              <select
                value={form.platform}
                onChange={(e) => setForm({ ...form, platform: e.target.value as StreamingPlatform })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                {PLATFORMS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Proveedor</label>
              <select
                value={form.providerId ?? ''}
                onChange={(e) => setForm({ ...form, providerId: e.target.value ? Number(e.target.value) : null })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="">Sin proveedor</option>
                {providers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (Garantía {p.warrantyDays}d)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Correo de acceso *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Contraseña *</label>
              <input
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Fecha de compra *</label>
              <input
                type="date"
                required
                value={form.purchaseDate}
                onChange={(e) => setForm({ ...form, purchaseDate: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Fecha de vencimiento *</label>
              <input
                type="date"
                required
                value={form.expirationDate}
                onChange={(e) => setForm({ ...form, expirationDate: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Costo ($) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={form.costPrice}
                onChange={(e) => setForm({ ...form, costPrice: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Máximo de perfiles *</label>
              <input
                type="number"
                min="1"
                max="10"
                required
                value={form.maxProfiles}
                onChange={(e) => setForm({ ...form, maxProfiles: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Notas</label>
            <textarea
              rows={2}
              value={form.notes || ''}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold disabled:opacity-60"
            >
              {saving ? 'Creando...' : 'Crear Cuenta'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
