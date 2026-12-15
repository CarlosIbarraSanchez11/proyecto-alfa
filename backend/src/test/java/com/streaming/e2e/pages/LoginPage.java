package com.streaming.e2e.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

import java.time.Duration;

/** Page Object de la pantalla de login (frontend/src/pages/LoginPage.tsx). */
public class LoginPage {

    private static final By USERNAME = By.cssSelector("input[type='text']");
    private static final By PASSWORD = By.cssSelector("input[type='password']");
    private static final By SUBMIT = By.cssSelector("button[type='submit']");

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

    public LoginPage typeUsername(String username) {
        // El formulario viene precargado con admin/admin123: se limpia antes de escribir.
        WebElement input = wait.until(ExpectedConditions.visibilityOfElementLocated(USERNAME));
        input.clear();
        input.sendKeys(username);
        return this;
    }

    public LoginPage typePassword(String password) {
        WebElement input = driver.findElement(PASSWORD);
        input.clear();
        input.sendKeys(password);
        return this;
    }

    public DashboardPage loginAs(String username, String password) {
        typeUsername(username);
        typePassword(password);
        driver.findElement(SUBMIT).click();
        return new DashboardPage(driver);
    }
}
