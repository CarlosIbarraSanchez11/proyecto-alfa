package com.streaming.service;

import com.streaming.dto.ClientDtos.*;
import com.streaming.entity.Client;
import com.streaming.entity.SubscriptionStatus;
import com.streaming.exception.BusinessException;
import com.streaming.exception.ResourceNotFoundException;
import com.streaming.repository.ClientRepository;
import com.streaming.repository.SubscriptionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ClientService {

    private final ClientRepository clientRepository;
    private final SubscriptionRepository subscriptionRepository;

    public ClientService(ClientRepository clientRepository, SubscriptionRepository subscriptionRepository) {
        this.clientRepository = clientRepository;
        this.subscriptionRepository = subscriptionRepository;
    }

    @Transactional(readOnly = true)
    public List<ClientResponse> findAll() {
        return clientRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public ClientResponse create(ClientRequest req) {
        Client c = new Client();
        apply(c, req);
        return toResponse(clientRepository.save(c));
    }

    @Transactional
    public ClientResponse update(Long id, ClientRequest req) {
        Client c = clientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente no encontrado: " + id));
        apply(c, req);
        return toResponse(clientRepository.save(c));
    }

    @Transactional
    public void delete(Long id) {
        Client c = clientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente no encontrado: " + id));
        if (subscriptionRepository.countByClientIdAndStatus(id, SubscriptionStatus.ACTIVE) > 0) {
            throw new BusinessException("No se puede eliminar un cliente con suscripciones activas");
        }
        clientRepository.delete(c);
    }

    private void apply(Client c, ClientRequest req) {
        c.setName(req.name().trim());
        c.setPhone(req.phone().trim());
        c.setEmail(req.email() != null ? req.email().trim() : null);
        c.setNotes(req.notes());
    }

    private ClientResponse toResponse(Client c) {
        long activeSubs = subscriptionRepository.countByClientIdAndStatus(c.getId(), SubscriptionStatus.ACTIVE);
        return new ClientResponse(
                c.getId(),
                c.getName(),
                c.getPhone(),
                c.getEmail(),
                c.getNotes(),
                activeSubs,
                c.getCreatedAt()
        );
    }
}
