package com.streaming.dto;

import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;

public class ClientDtos {

    public record ClientRequest(
            @NotBlank(message = "El nombre del cliente es obligatorio") String name,
            @NotBlank(message = "El teléfono / WhatsApp es obligatorio") String phone,
            String email,
            String notes
    ) {}

    public record ClientResponse(
            Long id,
            String name,
            String phone,
            String email,
            String notes,
            long activeSubscriptionsCount,
            LocalDateTime createdAt
    ) {}
}
