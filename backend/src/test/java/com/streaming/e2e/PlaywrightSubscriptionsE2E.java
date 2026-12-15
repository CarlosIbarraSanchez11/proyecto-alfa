package com.streaming.e2e;

import com.microsoft.playwright.Browser;
import com.microsoft.playwright.BrowserContext;
import com.microsoft.playwright.Locator;
import com.microsoft.playwright.Page;
import com.microsoft.playwright.Playwright;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import static com.microsoft.playwright.assertions.PlaywrightAssertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertEquals;

/**
 * E2E con Playwright: login -> Suscripciones -> datos precargados por DataSeeder.
 * Requiere backend (:8080) y frontend (:5173) levantados, con la BD recién sembrada.
 * Primera vez: descarga de navegadores automática al crear Playwright (puede tardar).
 * Ejecutar: mvn test -Dtest=PlaywrightSubscriptionsE2E
 */
@ExtendWith(AllureScreenshotExtension.class)
class PlaywrightSubscriptionsE2E {

    private static final String BASE_URL = System.getProperty("e2e.baseUrl", "http://localhost:5173");

    private static Playwright playwright;
    private static Browser browser;

    private BrowserContext context;
    private Page page;

    @BeforeAll
    static void launchBrowser() {
        playwright = Playwright.create();
        browser = playwright.chromium().launch(new com.microsoft.playwright.BrowserType.LaunchOptions()
                .setHeadless(Boolean.parseBoolean(System.getProperty("e2e.headless", "true"))));
    }

    @AfterAll
    static void closeBrowser() {
        if (browser != null) browser.close();
        if (playwright != null) playwright.close();
    }

    @BeforeEach
    void createContext() {
        context = browser.newContext(new Browser.NewContextOptions().setViewportSize(1920, 1080));
        page = context.newPage();
        ScreenshotHolder.register(() -> page.screenshot(new Page.ScreenshotOptions().setFullPage(true)));
    }

    @AfterEach
    void closeContext() {
        ScreenshotHolder.clear();
        if (context != null) context.close();
    }

    @Test
    void subscriptionsPageRendersSeededData() {
        // Login (formulario precargado con admin/admin123; se rellena explícitamente igualmente)
        page.navigate(BASE_URL);
        page.locator("input[type='text']").fill("admin");
        page.locator("input[type='password']").fill("admin123");
        page.locator("button[type='submit']").click();

        assertThat(page.getByRole(com.microsoft.playwright.options.AriaRole.HEADING,
                new Page.GetByRoleOptions().setName("Dashboard"))).isVisible();

        // Navegar a Suscripciones desde el sidebar
        page.locator("aside nav button", new Page.LocatorOptions().setHasText("Suscripciones")).first().click();
        assertThat(page.getByRole(com.microsoft.playwright.options.AriaRole.HEADING,
                new Page.GetByRoleOptions().setName("Suscripciones"))).isVisible();

        // Tabla: 4 suscripciones sembradas por DataSeeder
        Locator rows = page.locator("tbody tr");
        assertThat(rows).hasCount(4);

        // Clientes precargados
        assertThat(rows.filter(new Locator.FilterOptions().setHasText("María Fernanda López"))).hasCount(1);
        assertThat(rows.filter(new Locator.FilterOptions().setHasText("Sofía Castro"))).hasCount(1);
        assertThat(rows.filter(new Locator.FilterOptions().setHasText("Diego Ramírez"))).hasCount(2);

        // Cuentas / perfiles precargados
        assertThat(page.locator("tbody").getByText("nf.ultra01@streambox.net")).hasCount(2);
        assertThat(page.locator("tbody").getByText("dp.prem01@streambox.net")).hasCount(1);
        assertThat(page.locator("tbody").getByText("max.4k01@digitalkeys.io")).hasCount(1);

        // Acciones rápidas presentes por cada suscripción activa
        assertEquals(4, page.getByText("Reemplazar 1-Clic").count());
        assertEquals(4, page.getByText("Alerta WA").count());
    }
}
