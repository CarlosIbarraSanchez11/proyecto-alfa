package com.streaming.ui.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

import java.time.Duration;

/**
 * Page Object del login. Selectores tomados de frontend/src/pages/LoginPage.tsx
 * (el formulario no define ids ni data-testid).
 */
public class LoginPage {

    private static final By USERNAME = By.cssSelector("form input[type='text']");
    private static final By PASSWORD = By.cssSelector("form input[type='password']");
    private static final By SUBMIT = By.cssSelector("form button[type='submit']");
    /** Caja de error: <div class="... bg-red-500/10 ... text-red-300"> dentro del form. */
    private static final By ERROR_BOX = By.cssSelector("form div.text-red-300");
    /** Encabezado que renderiza DashboardPage tras un login exitoso. */
    private static final By DASHBOARD_HEADING = By.xpath("//h2[normalize-space()='Dashboard']");

    private final WebDriver driver;
    private final WebDriverWait wait;
    private final String baseUrl;

    public LoginPage(WebDriver driver, String baseUrl) {
        this.driver = driver;
        this.baseUrl = baseUrl;
        this.wait = new WebDriverWait(driver, Duration.ofSeconds(10));
    }

    public LoginPage open() {
        driver.get(baseUrl);
        wait.until(ExpectedConditions.visibilityOfElementLocated(SUBMIT));
        return this;
    }

    /** El formulario viene precargado con admin/admin123, por eso se limpia antes de escribir. */
    public LoginPage enterCredentials(String username, String password) {
        var user = wait.until(ExpectedConditions.elementToBeClickable(USERNAME));
        user.clear();
        user.sendKeys(username);
        var pass = wait.until(ExpectedConditions.elementToBeClickable(PASSWORD));
        pass.clear();
        pass.sendKeys(password);
        return this;
    }

    public LoginPage submit() {
        wait.until(ExpectedConditions.elementToBeClickable(SUBMIT)).click();
        return this;
    }

    public LoginPage loginAs(String username, String password) {
        return enterCredentials(username, password).submit();
    }

    /** Espera a que aparezca la caja de error y devuelve su texto. */
    public String waitForErrorMessage() {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(ERROR_BOX)).getText().trim();
    }

    /** Espera a que el dashboard se muestre; false si no aparece dentro del timeout. */
    public boolean isDashboardDisplayed() {
        try {
            return wait.until(ExpectedConditions.visibilityOfElementLocated(DASHBOARD_HEADING)).isDisplayed();
        } catch (org.openqa.selenium.TimeoutException e) {
            return false;
        }
    }

    public boolean isLoginFormDisplayed() {
        return !driver.findElements(SUBMIT).isEmpty() && driver.findElement(SUBMIT).isDisplayed();
    }
}
