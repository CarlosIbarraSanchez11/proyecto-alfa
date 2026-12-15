package com.streaming.e2e;

import com.streaming.e2e.pages.DashboardPage;
import com.streaming.e2e.pages.LoginPage;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.openqa.selenium.OutputType;
import org.openqa.selenium.TakesScreenshot;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * E2E con Selenium + Page Object Model.
 * Requiere backend (:8080) y frontend (:5173) levantados.
 * Ejecutar: mvn test -Dtest=SeleniumLoginE2E
 */
@ExtendWith(AllureScreenshotExtension.class)
class SeleniumLoginE2E {

    private static final String BASE_URL = System.getProperty("e2e.baseUrl", "http://localhost:5173");

    private WebDriver driver;

    @BeforeEach
    void setUp() {
        ChromeOptions options = new ChromeOptions();
        // Ventana ancha: el sidebar de escritorio solo aparece en >= 1024px.
        options.addArguments("--window-size=1920,1080");
        if (Boolean.parseBoolean(System.getProperty("e2e.headless", "true"))) {
            options.addArguments("--headless=new");
        }
        driver = new ChromeDriver(options); // Selenium Manager descarga el driver automáticamente
        ScreenshotHolder.register(() -> ((TakesScreenshot) driver).getScreenshotAs(OutputType.BYTES));
    }

    @AfterEach
    void tearDown() {
        ScreenshotHolder.clear();
        if (driver != null) {
            driver.quit();
        }
    }

    @Test
    void adminCanLoginAndSeesDashboard() {
        DashboardPage dashboard = new LoginPage(driver, BASE_URL)
                .open()
                .loginAs("admin", "admin123");

        assertTrue(dashboard.isLoaded(), "El encabezado 'Dashboard' debe mostrarse tras el login");
        assertTrue(dashboard.isLogoutVisible(), "El botón 'Cerrar sesión' indica sesión iniciada");
        assertEquals(2, dashboard.kpiCount(), "Los KPIs del dashboard deben cargarse desde el backend");
    }
}
