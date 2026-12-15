package com.streaming.dto;

import java.math.BigDecimal;
import java.util.List;

public class DashboardDtos {

    public record PlatformMetric(
            String platform,
            String displayName,
            long totalAccounts,
            long availableProfiles,
            long activeSubscriptions
    ) {}

    public record DashboardResponse(
            long activeSubscriptions,
            long expiringSoonCount,
            long expiredSubscriptions,
            long totalAccounts,
            long fallenAccounts,
            long accountsUnderWarranty,
            long availableProfiles,
            long totalClients,
            long totalProviders,
            BigDecimal activeRevenue,
            BigDecimal activeAccountsCost,
            BigDecimal estimatedProfit,
            List<PlatformMetric> platformMetrics,
            List<SubscriptionDtos.SubscriptionResponse> expiringSoonSubscriptions,
            List<SubscriptionDtos.ReplacementHistoryResponse> recentReplacements
    ) {}
}
