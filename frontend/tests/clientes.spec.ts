import { test, expect, type Page } from '@playwright/test';

// ClientsPage.tsx: modal (Modal.tsx) con inputs sin id ni label asociado (sin htmlFor),
// por eso se acotan al modal y se ubican por su <label> hermano, placeholder o tipo.
const modal = (page: Page) => page.locator('div.fixed.inset-0');

const datosUnicos = () => {
  const stamp = Date.now();
  return {
    nombre: `Cliente Playwright ${stamp}`,
    telefono: `51${String(stamp).slice(4)}`, // 51 + 9 dígitos
    correo: `playwright.${stamp}@test.com`,
  };
};

async function crearCliente(page: Page, d: ReturnType<typeof datosUnicos>) {
  await page.getByRole('button', { name: 'Nuevo Cliente' }).click();
  const m = modal(page);
  await expect(m.getByRole('heading', { name: 'Nuevo Cliente' })).toBeVisible();

  await m.locator('label:text-is("Nombre completo *") + input').fill(d.nombre);
  await m.getByPlaceholder('51999111222').fill(d.telefono);
  await m.locator('input[type="email"]').fill(d.correo);
  await m.locator('textarea').fill('Creado por prueba Playwright');
  await m.getByRole('button', { name: 'Guardar Cliente' }).click();

  await expect(m).toBeHidden(); // el modal se cierra cuando la API responde OK
}

const filaDe = (page: Page, nombre: string) =>
  page.locator('tbody tr').filter({ hasText: nombre });

async function eliminarCliente(page: Page, nombre: string) {
  page.once('dialog', (dialog) => dialog.accept()); // confirm() de handleDelete
  await filaDe(page, nombre).getByTitle('Eliminar').click();
  await expect(filaDe(page, nombre)).toHaveCount(0);
}

test.describe('Gestión de Clientes - Streaming App', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByPlaceholder('admin').fill('admin');
    await page.getByPlaceholder('••••••••').fill('admin123');
    await page.getByRole('button', { name: 'Ingresar con JWT' }).click();
    await expect(page.getByRole('heading', { name: 'Dashboard', level: 2 })).toBeVisible();

    await page.locator('aside nav').getByRole('button', { name: 'Clientes' }).click();
    await expect(page.getByRole('heading', { name: 'Clientes', level: 2 })).toBeVisible();
  });

  test('crear cliente: aparece en la tabla', async ({ page }) => {
    const d = datosUnicos();
    await crearCliente(page, d);

    const fila = filaDe(page, d.nombre);
    await expect(fila).toBeVisible();
    await expect(fila).toContainText(d.telefono);
    await expect(fila).toContainText(d.correo);

    await eliminarCliente(page, d.nombre); // limpieza
  });

  test('editar cliente: el nuevo nombre se refleja y el anterior desaparece', async ({ page }) => {
    const d = datosUnicos();
    await crearCliente(page, d);
    await expect(filaDe(page, d.nombre)).toBeVisible();

    await filaDe(page, d.nombre).getByTitle('Editar').click();
    const m = modal(page);
    await expect(m.getByRole('heading', { name: 'Editar Cliente' })).toBeVisible();

    const nombreEditado = `${d.nombre} EDITADO`;
    await m.locator('label:text-is("Nombre completo *") + input').fill(nombreEditado);
    await m.getByRole('button', { name: 'Actualizar' }).click();
    await expect(m).toBeHidden();

    await expect(filaDe(page, nombreEditado)).toBeVisible();
    await expect(page.locator('tbody p', { hasText: new RegExp(`^${d.nombre}$`) })).toHaveCount(0);

    // Búsqueda por el campo de filtro de la pantalla
    await page.getByPlaceholder('Buscar por nombre, WhatsApp o correo...').fill(nombreEditado);
    await expect(page.locator('tbody tr')).toHaveCount(1);

    await eliminarCliente(page, nombreEditado); // limpieza
  });
});
