import React, { useEffect, useState } from 'react';
import { Plus, Search, Pencil, Trash2, MessageCircle, ShieldCheck } from 'lucide-react';
import { providersApi } from '../api/services';
import { extractErrorMessage } from '../api/client';
import type { Provider, ProviderPayload } from '../types';
import { Modal } from '../components/Modal';
import { buildWhatsAppUrl } from '../utils/whatsapp';

interface ProvidersPageProps {
  onNotify: (type: 'success' | 'error', text: string) => void;
}

const EMPTY_FORM: ProviderPayload = {
  name: '',
  contactName: '',
  phone: '',
  email: '',
  warrantyDays: 30,
  notes: '',
  active: true,
};

export const ProvidersPage: React.FC<ProvidersPageProps> = ({ onNotify }) => {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Provider | null>(null);
  const [form, setForm] = useState<ProviderPayload>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setProviders(await providersApi.getAll());
    } catch (err) {
      onNotify('error', extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (p: Provider) => {
    setEditing(p);
    setForm({
      name: p.name,
      contactName: p.contactName || '',
      phone: p.phone,
      email: p.email || '',
      warrantyDays: p.warrantyDays,
      notes: p.notes || '',
      active: p.active,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await providersApi.update(editing.id, form);
        onNotify('success', 'Proveedor actualizado correctamente');
      } else {
        await providersApi.create(form);
        onNotify('success', 'Proveedor creado correctamente');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      onNotify('error', extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: Provider) => {
    if (!confirm(`¿Eliminar al proveedor "${p.name}"?`)) return;
    try {
      await providersApi.delete(p.id);
      onNotify('success', 'Proveedor eliminado');
      load();
    } catch (err) {
      onNotify('error', extractErrorMessage(err));
    }
  };

  const filtered = providers.filter(
    (p) =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      (p.contactName || '').toLowerCase().includes(query.toLowerCase()) ||
      p.phone.includes(query)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Proveedores</h2>
          <p className="text-sm text-slate-400">Control de mayoristas, garantías (30 días) y contacto rápido</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/20 transition-colors self-start"
        >
          <Plus className="w-4 h-4" />
          Nuevo Proveedor
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar proveedor, contacto o teléfono..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
        />
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-400 text-sm">Cargando proveedores...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 rounded-2xl bg-slate-900/60 border border-slate-800 text-slate-400 text-sm">
          No se encontraron proveedores.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((p) => (
            <div
              key={p.id}
              className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between gap-4 hover:border-slate-700 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-white">{p.name}</h3>
                    {p.contactName && <p className="text-xs text-slate-400">Contacto: {p.contactName}</p>}
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                      p.active
                        ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                        : 'bg-slate-700/40 text-slate-400 border-slate-700'
                    }`}
                  >
                    {p.active ? 'Activo' : 'Inactivo'}
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap text-xs">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500/10 text-sky-300 border border-sky-500/20">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Garantía {p.warrantyDays} días
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300">
                    {p.accountsCount} cuenta(s)
                  </span>
                </div>

                <div className="text-xs text-slate-400 space-y-1">
                  <p>📱 {p.phone}</p>
                  {p.email && <p>✉️ {p.email}</p>}
                  {p.notes && <p className="text-slate-500 italic pt-1">{p.notes}</p>}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                <a
                  href={buildWhatsAppUrl(p.phone, `Hola ${p.name}, te escribo respecto a nuestras cuentas de streaming.`)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-semibold transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp
                </a>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEdit(p)}
                    className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                    title="Editar"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(p)}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10"
                    title="Eliminar"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar Proveedor' : 'Nuevo Proveedor'}
        subtitle="Define los días de garantía (por defecto 30 días) y datos de contacto"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Nombre *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Persona de contacto</label>
              <input
                value={form.contactName || ''}
                onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">WhatsApp / Teléfono *</label>
              <input
                required
                placeholder="51987654321"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Días de garantía *</label>
              <input
                type="number"
                min={1}
                required
                value={form.warrantyDays}
                onChange={(e) => setForm({ ...form, warrantyDays: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Correo</label>
            <input
              type="email"
              value={form.email || ''}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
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

          <label className="inline-flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={form.active ?? true}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
              className="rounded border-slate-700 bg-slate-950 text-indigo-600"
            />
            Proveedor activo
          </label>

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
              {saving ? 'Guardando...' : editing ? 'Actualizar' : 'Crear Proveedor'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
