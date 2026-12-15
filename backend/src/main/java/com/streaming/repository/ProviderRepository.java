package com.streaming.repository;

import com.streaming.entity.Provider;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProviderRepository extends JpaRepository<Provider, Long> {
    List<Provider> findAllByOrderByCreatedAtDesc();
}
