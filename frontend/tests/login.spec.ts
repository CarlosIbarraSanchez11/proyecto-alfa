import { test, expect } from '@playwright/test';

// La app es una SPA sin router: la URL siempre es la raíz (baseURL) tanto en el
// login como en el dashboard, así que el cambio de pantalla se valida por contenido.
const ROOT_URL = /localhost:5173\/?$/;

test.describe('Autenticación - Streaming App', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'Ingresar con JWT' })).toBeVisible();
  });

  test('login fallido: clave incorrecta muestra alerta y permanece en el login', async ({ page }) => {
    // Los <label> del formulario no están asociados a los inputs (sin htmlFor), por eso
    // se usan los placeholders reales de LoginPage.tsx.
    await page.getByPlaceholder('admin').fill('admin');
    await page.getByPlaceholder('••••••••').fill('clave_mala');
    await page.getByRole('button', { name: 'Ingresar con JWT' }).click();

    // Caja de error de LoginPage.tsx (sin role="alert"): div rojo dentro del <form>.
    const alerta = page.locator('form div.text-red-300');
    await expect(alerta).toBeVisible();
    await expect(alerta).not.toBeEmpty();

    await expect(page).toHaveURL(ROOT_URL);
    await expect(page.getByRole('button', { name: 'Ingresar con JWT' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toHaveCount(0);
  });

  test('login exitoso: admin / admin123 entra al Dashboard', async ({ page }) => {
    await page.getByPlaceholder('admin').fill('admin');
    await page.getByPlaceholder('••••••••').fill('admin123');
    await page.getByRole('button', { name: 'Ingresar con JWT' }).click();

    await expect(page).toHaveURL(ROOT_URL);
    await expect(page.getByRole('heading', { name: 'Dashboard', level: 2 })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Cerrar sesión' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Ingresar con JWT' })).toHaveCount(0);
  });
});
