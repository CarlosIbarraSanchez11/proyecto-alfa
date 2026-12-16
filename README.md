# StreamOps — Gestión de Cuentas de Streaming + QA Automation

![QA Automation Suite](https://github.com/CarlosIbarraSanchez11/proyecto-alfa/actions/workflows/qa-automation.yml/badge.svg)

## Descripción del Proyecto

Plataforma web para administrar un negocio de reventa de cuentas y perfiles de streaming (Netflix, Disney+, Max, Spotify, Prime Video): control de proveedores, garantías de 30 días, reemplazos de perfil en 1 clic sin extender el vencimiento y recordatorios rápidos por WhatsApp.

| Capa | Tecnologías |
|------|-------------|
| Backend | Java 21, Spring Boot 3.4, Spring Data JPA / Hibernate, Spring Security (JWT), MySQL 8 |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons, Axios |
| QA | Karate DSL (API), Selenium WebDriver + JUnit 5 (Java), Playwright (TypeScript), GitHub Actions |

El proyecto incluye una estrategia de pruebas E2E de **doble stack** que valida el mismo frontend desde dos herramientas, complementada con una suite de **API con Karate DSL**; todo se ejecuta automáticamente en CI.

## Arquitectura de Pruebas (QA Strategy)

### Karate DSL (API REST)
- Suite `features/api-streaming.feature` ejecutada por el runner JUnit 5 `StreamingApiKarateTest` directamente contra `http://localhost:8080` (configurable con `-Dkarate.baseUrl`).
- **8 escenarios:**
  - **4 positivos/CRUD con contratos JSON:** login fallido (401/403), login exitoso con extracción del JWT, flujo CRUD de cliente autenticado y un ciclo **Create / Read / Update / Delete** completo con validación mediante `#number`, `#string` y `#regex` (teléfono `^519\d{8}$` y correo).
  - **4 negativos de seguridad y validación:** acceso sin token (401/403), token JWT inválido (401/403), creación sin el campo obligatorio `name` (400, sin persistir) y eliminación de un cliente inexistente (404).
- Datos únicos por `System.currentTimeMillis()` y limpieza al final (`DELETE`), sin dejar registros en MySQL.
- Reporte HTML en `backend/target/karate-reports/karate-summary.html`.

### Selenium WebDriver + JUnit 5 (Java)
- **Page Object Model:** `pages/` encapsula selectores e interacciones; `tests/` solo contiene escenarios y aserciones.
- **Esperas explícitas** con `WebDriverWait` / `ExpectedConditions` (sin `Thread.sleep`).
- **Aislamiento de sesiones:** cada test abre y cierra su propio `ChromeDriver` (`@BeforeEach` / `@AfterEach`), por lo que no comparten sesión JWT.
- **Datos dinámicos:** los registros creados usan `System.currentTimeMillis()` en nombre, teléfono y correo para evitar colisiones en MySQL.
- **Navegador visible o headless:** `-Dheadless=true` activa `--headless=new`; `WebDriverManager` resuelve el chromedriver.
- **Reportes Surefire** (XML/TXT) en `backend/target/surefire-reports/`.
- **Casos:** `LoginSeleniumTest` (login inválido y válido) y `CrearRegistroSeleniumTest` (crear un cliente y verlo en la tabla).

Las pruebas de `com.streaming.ui` están excluidas de `mvn test` a secas en `pom.xml`, porque requieren backend y frontend levantados; se ejecutan explícitamente con `-Dtest=*SeleniumTest`.

### Playwright (TypeScript)
- Pruebas E2E rápidas con **auto-espera** integrada en locators y aserciones `expect`.
- **Evidencia en fallos:** captura de pantalla (`only-on-failure`), video (`retain-on-failure`) y trace (`on-first-retry`).
- **Reporte HTML interactivo** en `frontend/playwright-report/`.
- **Casos** (`tests/login.spec.ts`, suite *Autenticación - Streaming App*): login fallido y login exitoso.

### CI/CD en GitHub Actions (`qa-automation.yml`)
1. Provisiona **MySQL 8** como service container (`db_streaming_java`).
2. Levanta el **backend Spring Boot** y el **frontend React** en Ubuntu, esperando a que respondan.
3. Con el backend arriba, ejecuta la suite de API: `./mvnw test -Dtest=StreamingApiKarateTest`.
4. Ejecuta Selenium en headless: `./mvnw test -Dtest=*SeleniumTest -Dheadless=true`.
5. Ejecuta Playwright: `npx playwright test --project=chromium`.
6. Publica las evidencias como **Artifacts**: `reporte-karate-api-html`, `reporte-selenium-surefire` y `reporte-playwright-html`.

Se dispara en `push` y `pull_request` hacia `main`.

## Estructura del Repositorio

```text
proyecto-alfa/
├── .github/
│   └── workflows/
│       └── qa-automation.yml
├── backend/                                  # Spring Boot (puerto 8080)
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/streaming/
│       │   ├── config/                       # Security, JWT, DataSeeder
│       │   ├── controller/
│       │   ├── dto/
│       │   ├── entity/
│       │   ├── exception/
│       │   ├── repository/
│       │   └── service/
│       ├── test/resources/
│       │   ├── karate-config.js
│       │   └── features/api-streaming.feature
│       └── test/java/com/streaming/
│           ├── api/                          # Karate: StreamingApiKarateTest.java
│           ├── service/                      # Pruebas unitarias
│           ├── e2e/                          # E2E con reporte Allure (Selenium y Playwright Java)
│           └── ui/                           # Suite Selenium + POM
│               ├── pages/
│               │   ├── LoginPage.java
│               │   └── ClientesPage.java
│               └── tests/
│                   ├── LoginSeleniumTest.java
│                   └── CrearRegistroSeleniumTest.java
├── frontend/                                 # Vite + React + TS (puerto 5173)
│   ├── playwright.config.ts
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/                            # Login, Dashboard, Cuentas, Suscripciones, Clientes, Proveedores
│   │   ├── types/
│   │   └── utils/
│   └── tests/
│       └── login.spec.ts                     # Playwright
├── CLAUDE.md
└── README.md
```

## Comandos de Ejecución Local

**Requisitos:** Java 21, Node.js 20+, Google Chrome y un MySQL 8 en `localhost:3306` (usuario `root` / contraseña `root`). La base `db_streaming_java` se crea sola.

### 1. Backend (http://localhost:8080)
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```
`DataSeeder` crea el usuario `admin` / `admin123` y datos de demostración.

### 2. Frontend (http://localhost:5173)
```powershell
cd frontend
npm install
npm run dev
```

### 3. Pruebas de API (Karate)
Con el backend levantado:
```powershell
cd backend
.\mvnw.cmd test -Dtest=StreamingApiKarateTest
```
Reporte: `backend/target/karate-reports/karate-summary.html`

### 4. Pruebas Selenium (Java)
Con backend y frontend levantados:
```powershell
cd backend
.\mvnw.cmd test -Dtest=*SeleniumTest                   # navegador visible
.\mvnw.cmd test -Dtest=*SeleniumTest -Dheadless=true   # sin ventana
```

### 5. Pruebas Playwright (TypeScript)
```powershell
cd frontend
npx playwright install chromium        # solo la primera vez
npx playwright test --project=chromium
npx playwright show-report             # abre el reporte HTML
```
