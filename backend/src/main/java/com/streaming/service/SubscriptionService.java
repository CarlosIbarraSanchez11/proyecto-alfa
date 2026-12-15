package com.streaming.service;

import com.streaming.dto.SubscriptionDtos.*;
import com.streaming.entity.*;
import com.streaming.exception.BusinessException;
import com.streaming.exception.ResourceNotFoundException;
import com.streaming.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class SubscriptionService {

    private final SubscriptionRepository subscriptionRepository;
    private final ClientRepository clientRepository;
    private final AccountProfileRepository profileRepository;
    private final ReplacementHistoryRepository replacementHistoryRepository;

    public SubscriptionService(
            SubscriptionRepository subscriptionRepository,
            ClientRepository clientRepository,
            AccountProfileRepository profileRepository,
            ReplacementHistoryRepository replacementHistoryRepository
    ) {
        this.subscriptionRepository = subscriptionRepository;
        this.clientRepository = clientRepository;
        this.profileRepository = profileRepository;
        this.replacementHistoryRepository = replacementHistoryRepository;
    }

    @Transactional(readOnly = true)
    public List<SubscriptionResponse> findAll() {
        return subscriptionRepository.findAllWithDetails()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public SubscriptionResponse create(SubscriptionRequest req) {
        Client client = clientRepository.findById(req.clientId())
                .orElseThrow(() -> new ResourceNotFoundException("Cliente no encontrado: " + req.clientId()));

        AccountProfile profile = profileRepository.findById(req.profileId())
                .orElseThrow(() -> new ResourceNotFoundException("Perfil no encontrado: " + req.profileId()));

        if (profile.getStatus() != ProfileStatus.AVAILABLE) {
            throw new BusinessException("El perfil seleccionado no está disponible");
        }
        if (profile.getAccount().getStatus() != AccountStatus.ACTIVE) {
            throw new BusinessException("La cuenta seleccionada no está activa");
        }
        if (req.endDate().isBefore(req.startDate())) {
            throw new BusinessException("La fecha de vencimiento no puede ser anterior a la fecha de inicio");
        }

        profile.setStatus(ProfileStatus.OCCUPIED);
        profileRepository.save(profile);

        Subscription sub = new Subscription();
        sub.setClient(client);
        sub.setProfile(profile);
        sub.setStartDate(req.startDate());
        sub.setEndDate(req.endDate());
        sub.setSalePrice(req.salePrice());
        sub.setStatus(SubscriptionStatus.ACTIVE);
        sub.setNotes(req.notes());

        return toResponse(subscriptionRepository.save(sub));
    }

    /**
     * Reemplazo en 1 clic:
     * - Busca automáticamente un perfil AVAILABLE en una cuenta ACTIVE de la misma plataforma.
     * - Marca el perfil anterior como FALLEN (y opcionalmente la cuenta anterior).
     * - Asigna el nuevo perfil como OCCUPIED.
     * - REGLA DE NEGOCIO CRÍTICA: NO modifica startDate ni endDate de la suscripción.
     */
    @Transactional
    public SubscriptionResponse replaceInOneClick(Long subscriptionId, ReplaceSubscriptionRequest req) {
        Subscription sub = subscriptionRepository.findById(subscriptionId)
                .orElseThrow(() -> new ResourceNotFoundException("Suscripción no encontrada: " + subscriptionId));

        if (sub.getStatus() != SubscriptionStatus.ACTIVE) {
            throw new BusinessException("Solo se pueden reemplazar suscripciones activas");
        }

        AccountProfile oldProfile = sub.getProfile();
        StreamingAccount oldAccount = oldProfile.getAccount();
        StreamingPlatform platform = oldAccount.getPlatform();

        AccountProfile newProfile;
        if (req != null && req.targetProfileId() != null) {
            newProfile = profileRepository.findById(req.targetProfileId())
                    .orElseThrow(() -> new ResourceNotFoundException("Perfil destino no encontrado: " + req.targetProfileId()));
            if (newProfile.getStatus() != ProfileStatus.AVAILABLE || newProfile.getAccount().getStatus() != AccountStatus.ACTIVE) {
                throw new BusinessException("El perfil destino seleccionado no está disponible");
            }
            if (newProfile.getAccount().getPlatform() != platform) {
                throw new BusinessException("El perfil destino debe ser de la misma plataforma (" + platform.getDisplayName() + ")");
            }
        } else {
            List<AccountProfile> candidates = profileRepository.findReplacementCandidates(
                    platform, AccountStatus.ACTIVE, ProfileStatus.AVAILABLE, oldProfile.getId()
            );
            if (candidates.isEmpty()) {
                throw new BusinessException("No hay perfiles disponibles en cuentas activas de " + platform.getDisplayName() + " para realizar el reemplazo automático");
            }
            // Prefer a profile from a different account if possible, already ordered by latest expirationDate
            newProfile = candidates.stream()
                    .filter(p -> !p.getAccount().getId().equals(oldAccount.getId()))
                    .findFirst()
                    .orElse(candidates.get(0));
        }

        // Update old profile / account
        oldProfile.setStatus(ProfileStatus.FALLEN);
        if (req != null && Boolean.TRUE.equals(req.markOldAccountFallen())) {
            oldAccount.setStatus(AccountStatus.FALLEN);
        }

        // Assign new profile WITHOUT touching startDate or endDate!
        newProfile.setStatus(ProfileStatus.OCCUPIED);
        sub.setProfile(newProfile);
        sub.setReplacementCount((sub.getReplacementCount() == null ? 0 : sub.getReplacementCount()) + 1);
        sub.setLastReplacedAt(LocalDateTime.now());

        profileRepository.save(oldProfile);
        profileRepository.save(newProfile);
        Subscription saved = subscriptionRepository.save(sub);

        String reason = (req != null && req.reason() != null && !req.reason().isBlank())
                ? req.reason().trim()
                : "Reemplazo rápido en 1 clic por caída de cuenta/perfil";
        replacementHistoryRepository.save(new ReplacementHistory(saved, oldProfile, newProfile, reason));

        return toResponse(saved);
    }

    @Transactional
    public SubscriptionResponse renew(Long subscriptionId, RenewSubscriptionRequest req) {
        Subscription sub = subscriptionRepository.findById(subscriptionId)
                .orElseThrow(() -> new ResourceNotFoundException("Suscripción no encontrada: " + subscriptionId));

        int daysToAdd = (req != null && req.days() != null && req.days() > 0) ? req.days() : 30;
        LocalDate baseDate = sub.getEndDate().isAfter(LocalDate.now()) ? sub.getEndDate() : LocalDate.now();
        sub.setEndDate(baseDate.plusDays(daysToAdd));
        if (req != null && req.salePrice() != null) {
            sub.setSalePrice(req.salePrice());
        }
        sub.setStatus(SubscriptionStatus.ACTIVE);
        return toResponse(subscriptionRepository.save(sub));
    }

    @Transactional
    public SubscriptionResponse cancel(Long subscriptionId) {
        Subscription sub = subscriptionRepository.findById(subscriptionId)
                .orElseThrow(() -> new ResourceNotFoundException("Suscripción no encontrada: " + subscriptionId));

        sub.setStatus(SubscriptionStatus.CANCELLED);
        AccountProfile profile = sub.getProfile();
        if (profile.getStatus() == ProfileStatus.OCCUPIED) {
            profile.setStatus(ProfileStatus.AVAILABLE);
            profileRepository.save(profile);
        }
        return toResponse(subscriptionRepository.save(sub));
    }

    @Transactional(readOnly = true)
    public List<ReplacementHistoryResponse> getReplacementHistory(Long subscriptionId) {
        return replacementHistoryRepository.findBySubscriptionIdWithDetails(subscriptionId)
                .stream()
                .map(this::toHistoryResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ReplacementHistoryResponse> getRecentReplacements() {
        return replacementHistoryRepository.findRecentWithDetails()
                .stream()
                .limit(10)
                .map(this::toHistoryResponse)
                .toList();
    }

    public SubscriptionResponse toResponse(Subscription s) {
        AccountProfile p = s.getProfile();
        StreamingAccount a = p.getAccount();
        Client c = s.getClient();

        long daysRemaining = ChronoUnit.DAYS.between(LocalDate.now(), s.getEndDate());
        boolean expiringSoon = s.getStatus() == SubscriptionStatus.ACTIVE && daysRemaining <= 3;

        return new SubscriptionResponse(
                s.getId(),
                c.getId(),
                c.getName(),
                c.getPhone(),
                p.getId(),
                p.getProfileName(),
                p.getPin(),
                a.getId(),
                a.getPlatform(),
                a.getPlatform().getDisplayName(),
                a.getEmail(),
                a.getPassword(),
                s.getStartDate(),
                s.getEndDate(),
                daysRemaining,
                expiringSoon,
                s.getSalePrice(),
                s.getStatus(),
                s.getReplacementCount(),
                s.getLastReplacedAt(),
                s.getNotes(),
                s.getCreatedAt()
        );
    }

    public ReplacementHistoryResponse toHistoryResponse(ReplacementHistory r) {
        return new ReplacementHistoryResponse(
                r.getId(),
                r.getSubscription().getId(),
                r.getSubscription().getClient().getName(),
                r.getNewProfile().getAccount().getPlatform(),
                r.getNewProfile().getAccount().getPlatform().getDisplayName(),
                r.getOldProfile().getAccount().getEmail(),
                r.getOldProfile().getProfileName(),
                r.getNewProfile().getAccount().getEmail(),
                r.getNewProfile().getProfileName(),
                r.getNewProfile().getPin(),
                r.getReason(),
                r.getReplacedAt()
        );
    }
}
