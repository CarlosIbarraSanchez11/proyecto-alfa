package com.streaming.config;

import com.streaming.entity.*;
import com.streaming.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ProviderRepository providerRepository;
    private final ClientRepository clientRepository;
    private final StreamingAccountRepository accountRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(
            UserRepository userRepository,
            ProviderRepository providerRepository,
            ClientRepository clientRepository,
            StreamingAccountRepository accountRepository,
            SubscriptionRepository subscriptionRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.providerRepository = providerRepository;
        this.clientRepository = clientRepository;
        this.accountRepository = accountRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!userRepository.existsByUsername("admin")) {
            userRepository.save(new User(
                    "admin",
                    passwordEncoder.encode("admin123"),
                    "Administrador Streaming",
                    "ADMIN"
            ));
        }

        if (providerRepository.count() > 0) {
            return;
        }

        LocalDate today = LocalDate.now();

        // Providers
        Provider p1 = new Provider();
        p1.setName("StreamMaster Mayorista");
        p1.setContactName("Carlos Mendoza");
        p1.setPhone("51987654321");
        p1.setEmail("ventas@streammaster.com");
        p1.setWarrantyDays(30);
        p1.setNotes("Proveedor principal Netflix y Disney+. Respuesta rápida por WhatsApp.");
        providerRepository.save(p1);

        Provider p2 = new Provider();
        p2.setName("DigitalKeys Latam");
        p2.setContactName("Lucía Torres");
        p2.setPhone("51912345678");
        p2.setEmail("soporte@digitalkeys.io");
        p2.setWarrantyDays(30);
        p2.setNotes("Especialista en Max, Prime Video y Spotify.");
        providerRepository.save(p2);

        // Clients
        Client c1 = new Client();
        c1.setName("María Fernanda López");
        c1.setPhone("51999111222");
        c1.setEmail("mafe.lopez@gmail.com");
        c1.setNotes("Paga puntual por Yape/Plin");
        clientRepository.save(c1);

        Client c2 = new Client();
        c2.setName("Diego Ramírez");
        c2.setPhone("51999333444");
        c2.setEmail("diego.ramirez@hotmail.com");
        c2.setNotes("Cliente frecuente - 2 perfiles");
        clientRepository.save(c2);

        Client c3 = new Client();
        c3.setName("Sofía Castro");
        c3.setPhone("51999555666");
        c3.setEmail("sofia.castro@gmail.com");
        c3.setNotes("Prefiere recordatorios 2 días antes");
        clientRepository.save(c3);

        // Accounts + Profiles (Netflix x2 so 1-click replacement works immediately!)
        StreamingAccount netflix1 = createAccount(
                StreamingPlatform.NETFLIX, "nf.ultra01@streambox.net", "Nfx#2026!A",
                p1, today.minusDays(20), today.plusDays(10), new BigDecimal("14.50"), 5, AccountStatus.ACTIVE
        );
        StreamingAccount netflix2 = createAccount(
                StreamingPlatform.NETFLIX, "nf.ultra02@streambox.net", "Nfx#2026!B",
                p1, today.minusDays(5), today.plusDays(25), new BigDecimal("14.50"), 5, AccountStatus.ACTIVE
        );
        StreamingAccount disney1 = createAccount(
                StreamingPlatform.DISNEY_PLUS, "dp.prem01@streambox.net", "Dsp#2026!X",
                p1, today.minusDays(12), today.plusDays(18), new BigDecimal("9.00"), 6, AccountStatus.ACTIVE
        );
        StreamingAccount disney2 = createAccount(
                StreamingPlatform.DISNEY_PLUS, "dp.prem02@streambox.net", "Dsp#2026!Y",
                p1, today.minusDays(2), today.plusDays(28), new BigDecimal("9.00"), 6, AccountStatus.ACTIVE
        );
        StreamingAccount max1 = createAccount(
                StreamingPlatform.MAX, "max.4k01@digitalkeys.io", "Max#2026!Z",
                p2, today.minusDays(10), today.plusDays(20), new BigDecimal("7.50"), 5, AccountStatus.ACTIVE
        );
        StreamingAccount prime1 = createAccount(
                StreamingPlatform.PRIME_VIDEO, "prime.01@digitalkeys.io", "Prm#2026!K",
                p2, today.minusDays(8), today.plusDays(22), new BigDecimal("5.50"), 5, AccountStatus.FALLEN
        );
        prime1.setNotes("Cuenta caída dentro de garantía de 30 días — reclamar a DigitalKeys Latam");

        accountRepository.save(netflix1);
        accountRepository.save(netflix2);
        accountRepository.save(disney1);
        accountRepository.save(disney2);
        accountRepository.save(max1);
        accountRepository.save(prime1);

        // Subscriptions (including expiring soon for WhatsApp reminder demo!)
        createSub(c1, netflix1.getProfiles().get(0), today.minusDays(28), today.plusDays(2), new BigDecimal("4.50"), "Vence pronto - enviar WhatsApp");
        createSub(c2, disney1.getProfiles().get(0), today.minusDays(15), today.plusDays(15), new BigDecimal("3.50"), "Perfil familiar");
        createSub(c3, max1.getProfiles().get(0), today.minusDays(29), today.plusDays(1), new BigDecimal("3.00"), "Recordar renovación mañana");
        createSub(c2, netflix1.getProfiles().get(1), today.minusDays(10), today.plusDays(20), new BigDecimal("4.50"), "Segundo perfil");
    }

    private StreamingAccount createAccount(
            StreamingPlatform platform, String email, String password, Provider provider,
            LocalDate purchaseDate, LocalDate expirationDate, BigDecimal cost, int maxProfiles, AccountStatus status
    ) {
        StreamingAccount acc = new StreamingAccount();
        acc.setPlatform(platform);
        acc.setEmail(email);
        acc.setPassword(password);
        acc.setProvider(provider);
        acc.setPurchaseDate(purchaseDate);
        acc.setExpirationDate(expirationDate);
        acc.setWarrantyEndDate(purchaseDate.plusDays(provider.getWarrantyDays()));
        acc.setCostPrice(cost);
        acc.setMaxProfiles(maxProfiles);
        acc.setStatus(status);
        for (int i = 1; i <= maxProfiles; i++) {
            ProfileStatus pStatus = status == AccountStatus.FALLEN ? ProfileStatus.FALLEN : ProfileStatus.AVAILABLE;
            acc.addProfile(new AccountProfile(acc, "Perfil " + i, String.valueOf(1000 + i * 111), pStatus));
        }
        return acc;
    }

    private void createSub(Client client, AccountProfile profile, LocalDate start, LocalDate end, BigDecimal price, String notes) {
        profile.setStatus(ProfileStatus.OCCUPIED);
        Subscription sub = new Subscription();
        sub.setClient(client);
        sub.setProfile(profile);
        sub.setStartDate(start);
        sub.setEndDate(end);
        sub.setSalePrice(price);
        sub.setStatus(SubscriptionStatus.ACTIVE);
        sub.setNotes(notes);
        subscriptionRepository.save(sub);
    }
}
