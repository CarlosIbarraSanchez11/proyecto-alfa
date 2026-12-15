package com.streaming.repository;

import com.streaming.entity.AccountProfile;
import com.streaming.entity.AccountStatus;
import com.streaming.entity.ProfileStatus;
import com.streaming.entity.StreamingPlatform;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface AccountProfileRepository extends JpaRepository<AccountProfile, Long> {

    @Query("""
        SELECT p FROM AccountProfile p
        JOIN FETCH p.account a
        WHERE a.platform = :platform
          AND a.status = :accountStatus
          AND p.status = :profileStatus
          AND p.id <> :excludeProfileId
        ORDER BY a.expirationDate DESC, p.id ASC
        """)
    List<AccountProfile> findReplacementCandidates(
            @Param("platform") StreamingPlatform platform,
            @Param("accountStatus") AccountStatus accountStatus,
            @Param("profileStatus") ProfileStatus profileStatus,
            @Param("excludeProfileId") Long excludeProfileId
    );

    @Query("""
        SELECT p FROM AccountProfile p
        JOIN FETCH p.account a
        WHERE a.status = 'ACTIVE'
          AND p.status = 'AVAILABLE'
          AND (:platform IS NULL OR a.platform = :platform)
        ORDER BY a.platform ASC, a.expirationDate DESC, p.id ASC
        """)
    List<AccountProfile> findAvailableProfiles(@Param("platform") StreamingPlatform platform);

    long countByStatus(ProfileStatus status);
}
