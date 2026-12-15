import type { StreamingAccount, Subscription } from '../types';

const cleanPhone = (phone: string): string => phone.replace(/\D/g, '');

export const buildWhatsAppUrl = (phone: string, message: string): string => {
  const digits = cleanPhone(phone);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
};

export const getRenewalReminderWhatsAppUrl = (sub: Subscription): string => {
  const statusText =
    sub.daysRemaining < 0
      ? `venció hace ${Math.abs(sub.daysRemaining)} día(s) (${sub.endDate})`
      : sub.daysRemaining === 0
      ? `vence HOY (${sub.endDate})`
      : `vence en ${sub.daysRemaining} día(s) (${sub.endDate})`;

  const msg =
    `Hola ${sub.clientName} 👋\n\n` +
    `Te recordamos que tu suscripción de *${sub.platformDisplayName}* (${sub.profileName}) ${statusText}.\n` +
    `💰 Monto de renovación: $${Number(sub.salePrice).toFixed(2)}\n\n` +
    `¿Deseas renovarla para continuar sin interrupciones? Quedamos atentos 🙌`;

  return buildWhatsAppUrl(sub.clientPhone, msg);
};

export const getReplacementCredentialsWhatsAppUrl = (sub: Subscription): string => {
  const msg =
    `Hola ${sub.clientName} 👋\n\n` +
    `Aquí tienes tu *reemplazo de ${sub.platformDisplayName}* listo para usar ✅:\n\n` +
    `📧 *Correo:* ${sub.accountEmail}\n` +
    `🔑 *Contraseña:* ${sub.accountPassword}\n` +
    `👤 *Perfil:* ${sub.profileName}\n` +
    (sub.profilePin ? `🔒 *PIN:* ${sub.profilePin}\n` : '') +
    `📅 *Vencimiento vigente:* ${sub.endDate} (sin cambios)\n\n` +
    `¡Disfruta tu servicio! Cualquier consulta nos escribes.`;

  return buildWhatsAppUrl(sub.clientPhone, msg);
};

export const getProviderWarrantyWhatsAppUrl = (acc: StreamingAccount): string => {
  if (!acc.providerPhone) return '#';
  const msg =
    `Hola ${acc.providerName} 👋\n\n` +
    `Solicito soporte / reemplazo por *garantía vigente* (vence el ${acc.warrantyEndDate}):\n\n` +
    `🎬 *Plataforma:* ${acc.platformDisplayName}\n` +
    `📧 *Cuenta:* ${acc.email}\n` +
    `📅 *Fecha de compra:* ${acc.purchaseDate}\n` +
    `⚠️ *Estado:* Caída\n\n` +
    `Quedo atento a tu pronta respuesta. ¡Gracias!`;

  return buildWhatsAppUrl(acc.providerPhone, msg);
};
