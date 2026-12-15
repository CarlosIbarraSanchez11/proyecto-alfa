package com.streaming.dto;

import jakarta.validation.constraints.NotBlank;

public class AuthDtos {

    public record LoginRequest(
            @NotBlank(message = "El usuario es obligatorio") String username,
            @NotBlank(message = "La contraseña es obligatoria") String password
    ) {}

    public record RegisterRequest(
            @NotBlank(message = "El usuario es obligatorio") String username,
            @NotBlank(message = "La contraseña es obligatoria") String password,
            @NotBlank(message = "El nombre completo es obligatorio") String fullName
    ) {}

    public record AuthResponse(
            String token,
            String username,
            String fullName,
            String role
    ) {}
}
