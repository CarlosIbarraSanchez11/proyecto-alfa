package com.streaming.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "replacement_history")
public class ReplacementHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "subscription_id", nullable = false)
    private Subscription subscription;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "old_profile_id", nullable = false)
    private AccountProfile oldProfile;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "new_profile_id", nullable = false)
    private AccountProfile newProfile;

    @Column(length = 300)
    private String reason;

    @Column(nullable = false)
    private LocalDateTime replacedAt = LocalDateTime.now();

    public ReplacementHistory() {}

    public ReplacementHistory(Subscription subscription, AccountProfile oldProfile, AccountProfile newProfile, String reason) {
        this.subscription = subscription;
        this.oldProfile = oldProfile;
        this.newProfile = newProfile;
        this.reason = reason;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Subscription getSubscription() { return subscription; }
    public void setSubscription(Subscription subscription) { this.subscription = subscription; }

    public AccountProfile getOldProfile() { return oldProfile; }
    public void setOldProfile(AccountProfile oldProfile) { this.oldProfile = oldProfile; }

    public AccountProfile getNewProfile() { return newProfile; }
    public void setNewProfile(AccountProfile newProfile) { this.newProfile = newProfile; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public LocalDateTime getReplacedAt() { return replacedAt; }
    public void setReplacedAt(LocalDateTime replacedAt) { this.replacedAt = replacedAt; }
}
