package com.streaming.repository;

import com.streaming.entity.Subscription;
import com.streaming.entity.SubscriptionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface SubscriptionRepository extends JpaRepository<Subscription, Long> {

    @Query("""
        SELECT s FROM Subscription s
        JOIN FETCH s.client c
        JOIN FETCH s.profile p
        JOIN FETCH p.account a
        LEFT JOIN FETCH a.provider pr
        ORDER BY s.endDate ASC, s.createdAt DESC
        """)
    List<Subscription> findAllWithDetails();

    long countByClientIdAndStatus(Long clientId, SubscriptionStatus status);
    long countByStatus(SubscriptionStatus status);
    boolean existsByProfileIdAndStatus(Long profileId, SubscriptionStatus status);
}
