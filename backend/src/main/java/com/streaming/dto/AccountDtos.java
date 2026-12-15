package com.streaming.dto;

import com.streaming.entity.AccountStatus;
import com.streaming.entity.ProfileStatus;
import com.streaming.entity.StreamingPlatform;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class AccountDtos {

    public record AccountRequest(
            @NotNull(message = "La plataforma es obligatoria") StreamingPlatform platform,
            @NotBlank(message = "El correo de la cuenta es obligatorio") String email,
            @NotBlank(message = "La contraseña de la cuenta es obligatoria") String password,
            Long providerId,
            @NotNull(message = "La fecha de compra es obligatoria") LocalDate purchaseDate,
            @NotNull(message = "La fecha de vencimiento es obligatoria") LocalDate expirationDate,
            LocalDate warrantyEndDate,
            @NotNull(message = "El costo es obligatorio") BigDecimal costPrice,
            @NotNull(message = "El máximo de perfiles es obligatorio") @Min(1) Integer maxProfiles,
            AccountStatus status,
            String notes
    ) {}

    public record AccountStatusRequest(
            @NotNull(message = "El estado es obligatorio") AccountStatus status
    ) {}

    public record ProfileUpdateRequest(
            @NotBlank(message = "El nombre del perfil es obligatorio") String profileName,
            String pin,
            ProfileStatus status
    ) {}

    public record ProfileResponse(
            Long id,
            Long accountId,
            StreamingPlatform platform,
            String platformDisplayName,
            String accountEmail,
            String accountPassword,
            LocalDate accountExpirationDate,
            String profileName,
            String pin,
            ProfileStatus status
    ) {}

    public record AccountResponse(
            Long id,
            StreamingPlatform platform,
            String platformDisplayName,
            String email,
            String password,
            Long providerId,
            String providerName,
            String providerPhone,
            LocalDate purchaseDate,
            LocalDate expirationDate,
            LocalDate warrantyEndDate,
            boolean underWarranty,
            long warrantyDaysRemaining,
            BigDecimal costPrice,
            Integer maxProfiles,
            int availableProfilesCount,
            int occupiedProfilesCount,
            AccountStatus status,
            String notes,
            List<ProfileResponse> profiles,
            LocalDateTime createdAt
    ) {}
}
