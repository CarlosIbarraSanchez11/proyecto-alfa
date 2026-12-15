package com.streaming.api;

import com.intuit.karate.junit5.Karate;

/**
 * Pruebas de API con Karate DSL. Requieren el backend levantado en :8080.
 * Ejecutar: .\mvnw.cmd test -Dtest=StreamingApiKarateTest
 * Reporte:  target/karate-reports/karate-summary.html
 */
class StreamingApiKarateTest {

    @Karate.Test
    Karate apiStreaming() {
        return Karate.run("classpath:features/api-streaming.feature");
    }
}
