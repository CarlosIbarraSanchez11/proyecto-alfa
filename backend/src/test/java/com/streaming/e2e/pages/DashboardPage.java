package com.streaming.e2e.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

import java.time.Duration;

/** Page Object del dashboard (frontend/src/pages/DashboardPage.tsx). */
public class DashboardPage {

    private static final By HEADING = By.xpath("//h2[normalize-space()='Dashboard']");
    private static final By LOGOUT = By.xpath("//button[contains(normalize-space(),'Cerrar sesión')]");
    private static final By KPI_LABELS = By.xpath(
            "//span[normalize-space()='Suscripciones Activas' or normalize-space()='Perfiles Disponibles']");

    private final WebDriver driver;
    private final WebDriverWait wait;

    public DashboardPage(WebDriver driver) {
        this.driver = driver;
        this.wait = new WebDriverWait(driver, Duration.ofSeconds(15));
    }

    public boolean isLoaded() {
        wait.until(ExpectedConditions.visibilityOfElementLocated(HEADING));
        return driver.findElement(HEADING).isDisplayed();
    }

    /** Espera a que las métricas del backend hayan sido renderizadas (desaparece el "Cargando..."). */
    public int kpiCount() {
        wait.until(ExpectedConditions.presenceOfElementLocated(KPI_LABELS));
        return driver.findElements(KPI_LABELS).size();
    }

    public boolean isLogoutVisible() {
        return driver.findElement(LOGOUT).isDisplayed();
    }
}
