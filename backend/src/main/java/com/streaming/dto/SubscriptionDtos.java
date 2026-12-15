package com.streaming.dto;

import com.streaming.entity.StreamingPlatform;
import com.streaming.entity.SubscriptionStatus;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class SubscriptionDtos {

    public record SubscriptionRequest(
            @NotNull(message = "El cliente es obligatorio") Long clientId,
            @NotNull(message = "El perfil es obligatorio") Long profileId,
            @NotNull(message = "La fecha de inicio es obligatoria") LocalDate startDate,
            @NotNull(message = "La fecha de vencimiento es obligatoria") LocalDate endDate,
            @NotNull(message = "El precio de venta es obligatorio") BigDecimal salePrice,
            String notes
    ) {}

    public record ReplaceSubscriptionRequest(
            String reason,
            Boolean markOldAccountFallen,
            Long targetProfileId
    ) {}

    public record RenewSubscriptionRequest(
            Integer days,
            BigDecimal salePrice
    ) {}

    public record SubscriptionResponse(
            Long id,
            Long clientId,
            String clientName,
            String clientPhone,
            Long profileId,
            String profileName,
            String profilePin,
            Long accountId,
            StreamingPlatform platform,
            String platformDisplayName,
            String accountEmail,
            String accountPassword,
            LocalDate startDate,
            LocalDate endDate,
            long daysRemaining,
            boolean expiringSoon,
            BigDecimal salePrice,
            SubscriptionStatus status,
            Integer replacementCount,
            LocalDateTime lastReplacedAt,
            String notes,
            LocalDateTime createdAt
    ) {}

    public record ReplacementHistoryResponse(
            Long id,
            Long subscriptionId,
            String clientName,
            StreamingPlatform platform,
            String platformDisplayName,
            String oldAccountEmail,
            String oldProfileName,
            String newAccountEmail,
            String newProfileName,
            String newProfilePin,
            String reason,
            LocalDateTime replacedAt
    ) {}
}
