package com.streaming.service;

import com.streaming.dto.AccountDtos.*;
import com.streaming.entity.*;
import com.streaming.exception.BusinessException;
import com.streaming.exception.ResourceNotFoundException;
import com.streaming.repository.AccountProfileRepository;
import com.streaming.repository.ProviderRepository;
import com.streaming.repository.StreamingAccountRepository;
import com.streaming.repository.SubscriptionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class AccountService {

    private final StreamingAccountRepository accountRepository;
    private final AccountProfileRepository profileRepository;
    private final ProviderRepository providerRepository;
    private final SubscriptionRepository subscriptionRepository;

    public AccountService(
            StreamingAccountRepository accountRepository,
            AccountProfileRepository profileRepository,
            ProviderRepository providerRepository,
            SubscriptionRepository subscriptionRepository
    ) {
        this.accountRepository = accountRepository;
        this.profileRepository = profileRepository;
        this.providerRepository = providerRepository;
        this.subscriptionRepository = subscriptionRepository;
    }

    @Transactional(readOnly = true)
    public List<AccountResponse> findAll() {
        return accountRepository.findAllWithDetails()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ProfileResponse> findAvailableProfiles(StreamingPlatform platform) {
        return profileRepository.findAvailableProfiles(platform)
                .stream()
                .map(this::toProfileResponse)
                .toList();
    }

    @Transactional
    public AccountResponse create(AccountRequest req) {
        Provider provider = null;
        if (req.providerId() != null) {
            provider = providerRepository.findById(req.providerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Proveedor no encontrado: " + req.providerId()));
        }

        StreamingAccount account = new StreamingAccount();
        account.setPlatform(req.platform());
        account.setEmail(req.email().trim());
        account.setPassword(req.password().trim());
        account.setProvider(provider);
        account.setPurchaseDate(req.purchaseDate());
        account.setExpirationDate(req.expirationDate());

        int warrantyDays = (provider != null && provider.getWarrantyDays() != null) ? provider.getWarrantyDays() : 30;
        account.setWarrantyEndDate(
                req.warrantyEndDate() != null ? req.warrantyEndDate() : req.purchaseDate().plusDays(warrantyDays)
        );

        account.setCostPrice(req.costPrice());
        account.setMaxProfiles(req.maxProfiles());
        account.setStatus(req.status() != null ? req.status() : AccountStatus.ACTIVE);
        account.setNotes(req.notes());

        for (int i = 1; i <= req.maxProfiles(); i++) {
            String pin = String.format("%04d", ThreadLocalRandom.current().nextInt(1000, 9999));
            account.addProfile(new AccountProfile(account, "Perfil " + i, pin, ProfileStatus.AVAILABLE));
        }

        StreamingAccount saved = accountRepository.save(account);
        return toResponse(saved);
    }

    @Transactional
    public AccountResponse update(Long id, AccountRequest req) {
        StreamingAccount account = accountRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cuenta no encontrada: " + id));

        Provider provider = null;
        if (req.providerId() != null) {
            provider = providerRepository.findById(req.providerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Proveedor no encontrado: " + req.providerId()));
        }

        account.setPlatform(req.platform());
        account.setEmail(req.email().trim());
        account.setPassword(req.password().trim());
        account.setProvider(provider);
        account.setPurchaseDate(req.purchaseDate());
        account.setExpirationDate(req.expirationDate());
        if (req.warrantyEndDate() != null) {
            account.setWarrantyEndDate(req.warrantyEndDate());
        }
        account.setCostPrice(req.costPrice());
        account.setNotes(req.notes());
        if (req.status() != null) {
            account.setStatus(req.status());
        }

        // If maxProfiles increased, add new available profiles
        if (req.maxProfiles() > account.getProfiles().size()) {
            for (int i = account.getProfiles().size() + 1; i <= req.maxProfiles(); i++) {
                String pin = String.format("%04d", ThreadLocalRandom.current().nextInt(1000, 9999));
                account.addProfile(new AccountProfile(account, "Perfil " + i, pin, ProfileStatus.AVAILABLE));
            }
            account.setMaxProfiles(req.maxProfiles());
        }

        return toResponse(accountRepository.save(account));
    }

    @Transactional
    public AccountResponse updateStatus(Long id, AccountStatus status) {
        StreamingAccount account = accountRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cuenta no encontrada: " + id));
        account.setStatus(status);
        if (status == AccountStatus.FALLEN) {
            account.getProfiles().forEach(p -> {
                if (p.getStatus() == ProfileStatus.AVAILABLE) {
                    p.setStatus(ProfileStatus.FALLEN);
                }
            });
        } else if (status == AccountStatus.ACTIVE) {
            account.getProfiles().forEach(p -> {
                if (p.getStatus() == ProfileStatus.FALLEN && !subscriptionRepository.existsByProfileIdAndStatus(p.getId(), SubscriptionStatus.ACTIVE)) {
                    p.setStatus(ProfileStatus.AVAILABLE);
                }
            });
        }
        return toResponse(accountRepository.save(account));
    }

    @Transactional
    public ProfileResponse updateProfile(Long profileId, ProfileUpdateRequest req) {
        AccountProfile profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Perfil no encontrado: " + profileId));
        profile.setProfileName(req.profileName().trim());
        profile.setPin(req.pin() != null ? req.pin().trim() : null);
        if (req.status() != null) {
            profile.setStatus(req.status());
        }
        return toProfileResponse(profileRepository.save(profile));
    }

    @Transactional
    public void delete(Long id) {
        StreamingAccount account = accountRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cuenta no encontrada: " + id));
        boolean hasOccupied = account.getProfiles().stream()
                .anyMatch(p -> subscriptionRepository.existsByProfileIdAndStatus(p.getId(), SubscriptionStatus.ACTIVE));
        if (hasOccupied) {
            throw new BusinessException("No se puede eliminar una cuenta con suscripciones activas. Reemplaza o cancela primero.");
        }
        accountRepository.delete(account);
    }

    public AccountResponse toResponse(StreamingAccount a) {
        LocalDate today = LocalDate.now();
        long warrantyDaysRemaining = ChronoUnit.DAYS.between(today, a.getWarrantyEndDate());
        boolean underWarranty = warrantyDaysRemaining >= 0;

        List<ProfileResponse> profileDtos = a.getProfiles().stream()
                .map(this::toProfileResponse)
                .toList();

        int available = (int) a.getProfiles().stream().filter(p -> p.getStatus() == ProfileStatus.AVAILABLE).count();
        int occupied = (int) a.getProfiles().stream().filter(p -> p.getStatus() == ProfileStatus.OCCUPIED).count();

        return new AccountResponse(
                a.getId(),
                a.getPlatform(),
                a.getPlatform().getDisplayName(),
                a.getEmail(),
                a.getPassword(),
                a.getProvider() != null ? a.getProvider().getId() : null,
                a.getProvider() != null ? a.getProvider().getName() : "Sin proveedor",
                a.getProvider() != null ? a.getProvider().getPhone() : null,
                a.getPurchaseDate(),
                a.getExpirationDate(),
                a.getWarrantyEndDate(),
                underWarranty,
                warrantyDaysRemaining,
                a.getCostPrice(),
                a.getMaxProfiles(),
                available,
                occupied,
                a.getStatus(),
                a.getNotes(),
                profileDtos,
                a.getCreatedAt()
        );
    }

    public ProfileResponse toProfileResponse(AccountProfile p) {
        StreamingAccount a = p.getAccount();
        return new ProfileResponse(
                p.getId(),
                a.getId(),
                a.getPlatform(),
                a.getPlatform().getDisplayName(),
                a.getEmail(),
                a.getPassword(),
                a.getExpirationDate(),
                p.getProfileName(),
                p.getPin(),
                p.getStatus()
        );
    }
}
