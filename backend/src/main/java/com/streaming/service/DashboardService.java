package com.streaming.service;

import com.streaming.dto.DashboardDtos.*;
import com.streaming.dto.SubscriptionDtos.*;
import com.streaming.entity.*;
import com.streaming.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@Service
public class DashboardService {

    private final SubscriptionRepository subscriptionRepository;
    private final StreamingAccountRepository accountRepository;
    private final AccountProfileRepository profileRepository;
    private final ClientRepository clientRepository;
    private final ProviderRepository providerRepository;
    private final SubscriptionService subscriptionService;

    public DashboardService(
            SubscriptionRepository subscriptionRepository,
            StreamingAccountRepository accountRepository,
            AccountProfileRepository profileRepository,
            ClientRepository clientRepository,
            ProviderRepository providerRepository,
            SubscriptionService subscriptionService
    ) {
        this.subscriptionRepository = subscriptionRepository;
        this.accountRepository = accountRepository;
        this.profileRepository = profileRepository;
        this.clientRepository = clientRepository;
        this.providerRepository = providerRepository;
        this.subscriptionService = subscriptionService;
    }

    @Transactional(readOnly = true)
    public DashboardResponse getSummary() {
        LocalDate today = LocalDate.now();
        List<SubscriptionResponse> allSubs = subscriptionService.findAll();
        List<StreamingAccount> allAccounts = accountRepository.findAllWithDetails();

        long activeSubs = allSubs.stream().filter(s -> s.status() == SubscriptionStatus.ACTIVE).count();
        List<SubscriptionResponse> expiringSoon = allSubs.stream()
                .filter(s -> s.status() == SubscriptionStatus.ACTIVE && s.daysRemaining() <= 5)
                .toList();
        long expiredSubs = allSubs.stream()
                .filter(s -> s.status() == SubscriptionStatus.EXPIRED || (s.status() == SubscriptionStatus.ACTIVE && s.daysRemaining() < 0))
                .count();

        long totalAccounts = allAccounts.size();
        long fallenAccounts = allAccounts.stream().filter(a -> a.getStatus() == AccountStatus.FALLEN).count();
        long accountsUnderWarranty = allAccounts.stream()
                .filter(a -> !a.getWarrantyEndDate().isBefore(today))
                .count();
        long availableProfiles = profileRepository.countByStatus(ProfileStatus.AVAILABLE);

        BigDecimal activeRevenue = allSubs.stream()
                .filter(s -> s.status() == SubscriptionStatus.ACTIVE)
                .map(SubscriptionResponse::salePrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal activeAccountsCost = allAccounts.stream()
                .filter(a -> a.getStatus() == AccountStatus.ACTIVE)
                .map(StreamingAccount::getCostPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal estimatedProfit = activeRevenue.subtract(activeAccountsCost);

        // Platform metrics
        Map<StreamingPlatform, Long> accountsByPlatform = new EnumMap<>(StreamingPlatform.class);
        Map<StreamingPlatform, Long> availableByPlatform = new EnumMap<>(StreamingPlatform.class);
        Map<StreamingPlatform, Long> subsByPlatform = new EnumMap<>(StreamingPlatform.class);

        for (StreamingAccount acc : allAccounts) {
            accountsByPlatform.merge(acc.getPlatform(), 1L, Long::sum);
            long avail = acc.getProfiles().stream().filter(p -> p.getStatus() == ProfileStatus.AVAILABLE).count();
            availableByPlatform.merge(acc.getPlatform(), avail, Long::sum);
        }
        for (SubscriptionResponse sub : allSubs) {
            if (sub.status() == SubscriptionStatus.ACTIVE) {
                subsByPlatform.merge(sub.platform(), 1L, Long::sum);
            }
        }

        Set<StreamingPlatform> usedPlatforms = new LinkedHashSet<>();
        usedPlatforms.addAll(accountsByPlatform.keySet());
        usedPlatforms.addAll(subsByPlatform.keySet());

        List<PlatformMetric> platformMetrics = usedPlatforms.stream()
                .map(p -> new PlatformMetric(
                        p.name(),
                        p.getDisplayName(),
                        accountsByPlatform.getOrDefault(p, 0L),
                        availableByPlatform.getOrDefault(p, 0L),
                        subsByPlatform.getOrDefault(p, 0L)
                ))
                .toList();

        List<ReplacementHistoryResponse> recentReplacements = subscriptionService.getRecentReplacements();

        return new DashboardResponse(
                activeSubs,
                expiringSoon.size(),
                expiredSubs,
                totalAccounts,
                fallenAccounts,
                accountsUnderWarranty,
                availableProfiles,
                clientRepository.count(),
                providerRepository.count(),
                activeRevenue,
                activeAccountsCost,
                estimatedProfit,
                platformMetrics,
                expiringSoon,
                recentReplacements
        );
    }
}
