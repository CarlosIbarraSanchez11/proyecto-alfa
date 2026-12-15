package com.streaming.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "account_profiles")
public class AccountProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "account_id", nullable = false)
    private StreamingAccount account;

    @Column(nullable = false, length = 80)
    private String profileName;

    @Column(length = 20)
    private String pin;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ProfileStatus status = ProfileStatus.AVAILABLE;

    public AccountProfile() {}

    public AccountProfile(StreamingAccount account, String profileName, String pin, ProfileStatus status) {
        this.account = account;
        this.profileName = profileName;
        this.pin = pin;
        this.status = status;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public StreamingAccount getAccount() { return account; }
    public void setAccount(StreamingAccount account) { this.account = account; }

    public String getProfileName() { return profileName; }
    public void setProfileName(String profileName) { this.profileName = profileName; }

    public String getPin() { return pin; }
    public void setPin(String pin) { this.pin = pin; }

    public ProfileStatus getStatus() { return status; }
    public void setStatus(ProfileStatus status) { this.status = status; }
}
