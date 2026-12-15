package com.streaming.ui.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

import java.time.Duration;

/**
 * Page Object del módulo Clientes (frontend/src/pages/ClientsPage.tsx).
 * Se navega desde el sidebar de Layout.tsx y el formulario vive en el Modal.tsx
 * (contenedor "fixed inset-0"). Ni los inputs ni los botones tienen id/data-testid,
 * así que se localizan por sus etiquetas/textos reales del JSX.
 */
public class ClientesPage {

    private static final By NAV_CLIENTES =
            By.xpath("//aside//nav//button[.//span[normalize-space()='Clientes']]");
    private static final By HEADING = By.xpath("//h2[normalize-space()='Clientes']");
    private static final By NEW_BUTTON = By.xpath("//button[normalize-space()='Nuevo Cliente']");

    private static final String MODAL = "//div[contains(@class,'fixed') and contains(@class,'inset-0')]";
    private static final By MODAL_ROOT = By.xpath(MODAL);
    private static final By NAME_INPUT =
            By.xpath(MODAL + "//label[normalize-space()='Nombre completo *']/following-sibling::input");
    private static final By PHONE_INPUT =
            By.xpath(MODAL + "//label[normalize-space()='WhatsApp / Teléfono *']/following-sibling::input");
    private static final By EMAIL_INPUT = By.xpath(MODAL + "//form//input[@type='email']");
    private static final By NOTES_INPUT = By.xpath(MODAL + "//form//textarea");
    private static final By SAVE_BUTTON = By.xpath(MODAL + "//form//button[@type='submit']");

    private final WebDriver driver;
    private final WebDriverWait wait;

    public ClientesPage(WebDriver driver) {
        this.driver = driver;
        this.wait = new WebDriverWait(driver, Duration.ofSeconds(10));
    }

    public ClientesPage open() {
        wait.until(ExpectedConditions.elementToBeClickable(NAV_CLIENTES)).click();
        wait.until(ExpectedConditions.visibilityOfElementLocated(HEADING));
        return this;
    }

    public ClientesPage openNewClientForm() {
        wait.until(ExpectedConditions.elementToBeClickable(NEW_BUTTON)).click();
        wait.until(ExpectedConditions.visibilityOfElementLocated(NAME_INPUT));
        return this;
    }

    public ClientesPage fillForm(String name, String phone, String email, String notes) {
        type(NAME_INPUT, name);
        type(PHONE_INPUT, phone);
        type(EMAIL_INPUT, email);
        type(NOTES_INPUT, notes);
        return this;
    }

    /** Guarda y espera a que el modal se cierre (señal de que la API respondió OK). */
    public ClientesPage save() {
        wait.until(ExpectedConditions.elementToBeClickable(SAVE_BUTTON)).click();
        wait.until(ExpectedConditions.invisibilityOfElementLocated(MODAL_ROOT));
        return this;
    }

    /** Crea un cliente completo: abre el modal, llena el formulario y guarda. */
    public ClientesPage createClient(String name, String phone, String email, String notes) {
        return openNewClientForm().fillForm(name, phone, email, notes).save();
    }

    /** Espera a que el cliente aparezca en la tabla (nombre en <p class="font-semibold">). */
    public boolean isClientListed(String name) {
        try {
            return wait.until(ExpectedConditions.visibilityOfElementLocated(clientNameCell(name))).isDisplayed();
        } catch (org.openqa.selenium.TimeoutException e) {
            return false;
        }
    }

    private static By clientNameCell(String name) {
        return By.xpath("//tbody//td//p[normalize-space()='" + name + "']");
    }

    private void type(By locator, String text) {
        var el = wait.until(ExpectedConditions.elementToBeClickable(locator));
        el.clear();
        el.sendKeys(text);
    }
}
