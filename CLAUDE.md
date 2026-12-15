# CLAUDE.md — Sistema de Gestión de Cuentas y Perfiles de Streaming

## 1. Contexto y Objetivo del Proyecto
Aplicación web full-stack para administrar un negocio de reventa de cuentas y perfiles de streaming (Netflix, Disney+, Max, Spotify, Prime Video, etc.) con control de proveedores, garantías de 30 días, reemplazos en 1 clic sin extender fechas de vencimiento y recordatorios rápidos por WhatsApp.

## 2. Stack Tecnológico Obligatorio
- **Backend:** Java 21, Spring Boot 3.4, Spring Data JPA / Hibernate, Spring Security (JWT), Maven.
- **Base de Datos:** MySQL 8.0 ejecutándose en el contenedor Docker maestro externo `dev-db-mysql` (`localhost:3306`).
- **Frontend:** React 18+, TypeScript, Vite, Tailwind CSS, Lucide Icons, Axios.

## 3. Reglas Críticas de Infraestructura y Base de Datos
- **NO crear archivos `docker-compose.yml` ni `Dockerfile` de base de datos** dentro de este repositorio. El servidor MySQL ya corre de forma persistente en `localhost:3306`.
- **Nombre de la base de datos:** `db_streaming_java` (debe crearse automáticamente con `createDatabaseIfNotExist=true` en la URL JDBC).
- **Credenciales locales:** `username: root` / `password: root`.
- **Hibernate:** Usar `spring.jpa.hibernate.ddl-auto=update` en desarrollo.

## 4. Estructura de Carpetas Esperada
```text
streaming-java-react/
├── CLAUDE.md
├── backend/                  # Proyecto Maven Spring Boot (puerto 8080)
│   └── src/main/java/com/streaming/
│       ├── config/           # Security, CORS, JWT, DataSeeder
│       ├── controller/       # REST Controllers (/api/**)
│       ├── dto/              # Request/Response Records o DTOs
│       ├── entity/           # Entidades JPA
│       ├── exception/        # GlobalExceptionHandler y excepciones de negocio
│       ├── repository/       # Interfaces JpaRepository
│       └── service/          # Lógica de negocio (@Transactional)
└── frontend/                 # Proyecto Vite + React + TS (puerto 5173)
    └── src/
        ├── api/              # Cliente Axios con interceptor JWT
        ├── components/       # UI reutilizable, modales, badges
        ├── pages/            # Dashboard, Cuentas, Suscripciones, Clientes, Proveedores
        └── types/            # Interfaces TypeScript alineadas a los DTOs