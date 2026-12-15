package com.streaming.repository;

import com.streaming.entity.AccountStatus;
import com.streaming.entity.StreamingAccount;
import com.streaming.entity.StreamingPlatform;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface StreamingAccountRepository extends JpaRepository<StreamingAccount, Long> {
    @Query("SELECT DISTINCT a FROM StreamingAccount a LEFT JOIN FETCH a.provider LEFT JOIN FETCH a.profiles ORDER BY a.createdAt DESC")
    List<StreamingAccount> findAllWithDetails();

    List<StreamingAccount> findByPlatformAndStatus(StreamingPlatform platform, AccountStatus status);
    long countByStatus(AccountStatus status);
    long countByProviderId(Long providerId);
}
