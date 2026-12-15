package com.streaming.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;

public class ProviderDtos {

    public record ProviderRequest(
            @NotBlank(message = "El nombre del proveedor es obligatorio") String name,
            String contactName,
            @NotBlank(message = "El teléfono / WhatsApp es obligatorio") String phone,
            String email,
            @Min(value = 1, message = "Los días de garantía deben ser al menos 1") Integer warrantyDays,
            String notes,
            Boolean active
    ) {}

    public record ProviderResponse(
            Long id,
            String name,
            String contactName,
            String phone,
            String email,
            Integer warrantyDays,
            String notes,
            Boolean active,
            long accountsCount,
            LocalDateTime createdAt
    ) {}
}
