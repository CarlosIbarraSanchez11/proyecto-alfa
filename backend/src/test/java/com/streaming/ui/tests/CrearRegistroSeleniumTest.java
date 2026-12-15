package com.streaming.ui.tests;

import com.streaming.ui.pages.ClientesPage;
import com.streaming.ui.pages.LoginPage;
import io.github.bonigarcia.wdm.WebDriverManager;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;

import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Flujo CRUD principal: crear un cliente desde el módulo Clientes y verlo en la tabla.
 * Requiere backend (:8080) y frontend (:5173) levantados.
 *
 * Visible:   mvn test -Dtest=CrearRegistroSeleniumTest
 * Headless:  mvn test -Dtest=CrearRegistroSeleniumTest -Dheadless=true
 */
class CrearRegistroSeleniumTest {

    private static final String BASE_URL = System.getProperty("ui.baseUrl", "http://localhost:5173");
    private static final boolean HEADLESS = Boolean.getBoolean("headless");

    private WebDriver driver;

    @BeforeEach
    void setUp() {
        WebDriverManager.chromedriver().setup();

        ChromeOptions options = new ChromeOptions();
        options.addArguments("--window-size=1920,1080"); // sidebar de escritorio >= 1024px
        if (HEADLESS) {
            options.addArguments("--headless=new");
        }
        driver = new ChromeDriver(options);
    }

    @AfterEach
    void tearDown() {
        if (driver != null) {
            driver.quit();
        }
    }

    @Test
    @DisplayName("Crear un cliente con datos únicos lo muestra en la tabla de Clientes")
    void createClientAppearsInTable() {
        long stamp = System.currentTimeMillis();
        String name = "Cliente Selenium " + stamp;
        String phone = "51" + String.format("%09d", stamp % 1_000_000_000L);
        String email = "selenium." + stamp + "@test.com";

        new LoginPage(driver, BASE_URL).open().loginAs("admin", "admin123");

        ClientesPage clientes = new ClientesPage(driver).open();
        clientes.createClient(name, phone, email, "Creado por prueba automatizada " + stamp);

        assertTrue(clientes.isClientListed(name),
                "El cliente '" + name + "' debe aparecer en la tabla tras guardarlo");
    }
}
