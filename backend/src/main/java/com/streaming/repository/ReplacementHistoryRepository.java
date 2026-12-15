package com.streaming.repository;

import com.streaming.entity.ReplacementHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface ReplacementHistoryRepository extends JpaRepository<ReplacementHistory, Long> {

    @Query("""
        SELECT r FROM ReplacementHistory r
        JOIN FETCH r.subscription s
        JOIN FETCH s.client c
        JOIN FETCH r.oldProfile op
        JOIN FETCH op.account oa
        JOIN FETCH r.newProfile np
        JOIN FETCH np.account na
        WHERE s.id = :subscriptionId
        ORDER BY r.replacedAt DESC
        """)
    List<ReplacementHistory> findBySubscriptionIdWithDetails(Long subscriptionId);

    @Query("""
        SELECT r FROM ReplacementHistory r
        JOIN FETCH r.subscription s
        JOIN FETCH s.client c
        JOIN FETCH r.oldProfile op
        JOIN FETCH op.account oa
        JOIN FETCH r.newProfile np
        JOIN FETCH np.account na
        ORDER BY r.replacedAt DESC
        """)
    List<ReplacementHistory> findRecentWithDetails();
}
