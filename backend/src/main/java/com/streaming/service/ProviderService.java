package com.streaming.service;

import com.streaming.dto.ProviderDtos.*;
import com.streaming.entity.Provider;
import com.streaming.exception.BusinessException;
import com.streaming.exception.ResourceNotFoundException;
import com.streaming.repository.ProviderRepository;
import com.streaming.repository.StreamingAccountRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProviderService {

    private final ProviderRepository providerRepository;
    private final StreamingAccountRepository accountRepository;

    public ProviderService(ProviderRepository providerRepository, StreamingAccountRepository accountRepository) {
        this.providerRepository = providerRepository;
        this.accountRepository = accountRepository;
    }

    @Transactional(readOnly = true)
    public List<ProviderResponse> findAll() {
        return providerRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public ProviderResponse create(ProviderRequest req) {
        Provider p = new Provider();
        apply(p, req);
        return toResponse(providerRepository.save(p));
    }

    @Transactional
    public ProviderResponse update(Long id, ProviderRequest req) {
        Provider p = providerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Proveedor no encontrado: " + id));
        apply(p, req);
        return toResponse(providerRepository.save(p));
    }

    @Transactional
    public void delete(Long id) {
        Provider p = providerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Proveedor no encontrado: " + id));
        if (accountRepository.countByProviderId(id) > 0) {
            throw new BusinessException("No se puede eliminar un proveedor con cuentas asociadas. Desactívalo en su lugar.");
        }
        providerRepository.delete(p);
    }

    private void apply(Provider p, ProviderRequest req) {
        p.setName(req.name().trim());
        p.setContactName(req.contactName() != null ? req.contactName().trim() : null);
        p.setPhone(req.phone().trim());
        p.setEmail(req.email() != null ? req.email().trim() : null);
        p.setWarrantyDays(req.warrantyDays() != null ? req.warrantyDays() : 30);
        p.setNotes(req.notes());
        p.setActive(req.active() != null ? req.active() : true);
    }

    private ProviderResponse toResponse(Provider p) {
        long accountsCount = accountRepository.countByProviderId(p.getId());
        return new ProviderResponse(
                p.getId(),
                p.getName(),
                p.getContactName(),
                p.getPhone(),
                p.getEmail(),
                p.getWarrantyDays(),
                p.getNotes(),
                p.getActive(),
                accountsCount,
                p.getCreatedAt()
        );
    }
}
