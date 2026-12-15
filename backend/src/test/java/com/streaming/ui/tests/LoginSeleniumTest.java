package com.streaming.ui.tests;

import com.streaming.ui.pages.LoginPage;
import io.github.bonigarcia.wdm.WebDriverManager;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Pruebas UI del login. Requieren backend (:8080) y frontend (:5173) levantados.
 *
 * Visible (por defecto):  mvn test -Dtest=LoginSeleniumTest
 * Headless:               mvn test -Dtest=LoginSeleniumTest -Dheadless=true
 * Otra URL:               -Dui.baseUrl=http://host:puerto
 */
class LoginSeleniumTest {

    private static final String BASE_URL = System.getProperty("ui.baseUrl", "http://localhost:5173");
    private static final boolean HEADLESS = Boolean.getBoolean("headless");

    private WebDriver driver;
    private LoginPage loginPage;

    @BeforeEach
    void setUp() {
        WebDriverManager.chromedriver().setup();

        ChromeOptions options = new ChromeOptions();
        // El sidebar de escritorio (donde se ve el dashboard completo) requiere >= 1024px.
        options.addArguments("--window-size=1920,1080");
        if (HEADLESS) {
            options.addArguments("--headless=new");
        }
        driver = new ChromeDriver(options);
        loginPage = new LoginPage(driver, BASE_URL).open();
    }

    @AfterEach
    void tearDown() {
        if (driver != null) {
            driver.quit();
        }
    }

    @Test
    @DisplayName("Credenciales inválidas muestran un mensaje de error y no entran al dashboard")
    void invalidCredentialsShowError() {
        loginPage.loginAs("admin", "clave-incorrecta-123");

        String error = loginPage.waitForErrorMessage();

        assertFalse(error.isBlank(), "Debe mostrarse un mensaje de error");
        assertTrue(loginPage.isLoginFormDisplayed(), "Debe permanecer en la pantalla de login");
        assertFalse(loginPage.isDashboardDisplayed(), "No debe mostrarse el dashboard");
    }

    @Test
    @DisplayName("Login con el usuario del DataSeeder (admin/admin123) redirige al Dashboard")
    void validLoginRedirectsToDashboard() {
        loginPage.loginAs("admin", "admin123");

        assertTrue(loginPage.isDashboardDisplayed(), "Debe mostrarse el encabezado 'Dashboard'");
    }
}
