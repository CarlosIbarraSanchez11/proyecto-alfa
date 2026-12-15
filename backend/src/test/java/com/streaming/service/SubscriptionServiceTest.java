package com.streaming.service;

import com.streaming.dto.SubscriptionDtos.ReplaceSubscriptionRequest;
import com.streaming.dto.SubscriptionDtos.SubscriptionResponse;
import com.streaming.entity.*;
import com.streaming.repository.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class SubscriptionServiceTest {

    @Mock private SubscriptionRepository subscriptionRepository;
    @Mock private ClientRepository clientRepository;
    @Mock private AccountProfileRepository profileRepository;
    @Mock private ReplacementHistoryRepository replacementHistoryRepository;

    @InjectMocks private SubscriptionService subscriptionService;

    @Test
    void replaceInOneClick_shouldSwapProfileWithoutExtendingEndDate() {
        LocalDate originalStart = LocalDate.now().minusDays(20);
        LocalDate originalEnd = LocalDate.now().plusDays(10);

        Client client = new Client();
        client.setId(1L);
        client.setName("Cliente Test");
        client.setPhone("51999111222");

        StreamingAccount oldAcc = new StreamingAccount();
        oldAcc.setId(10L);
        oldAcc.setPlatform(StreamingPlatform.NETFLIX);
        oldAcc.setEmail("old@nf.com");
        oldAcc.setPassword("oldpass");
        oldAcc.setStatus(AccountStatus.ACTIVE);

        AccountProfile oldProfile = new AccountProfile(oldAcc, "Perfil 1", "1111", ProfileStatus.OCCUPIED);
        oldProfile.setId(100L);

        StreamingAccount newAcc = new StreamingAccount();
        newAcc.setId(20L);
        newAcc.setPlatform(StreamingPlatform.NETFLIX);
        newAcc.setEmail("new@nf.com");
        newAcc.setPassword("newpass");
        newAcc.setStatus(AccountStatus.ACTIVE);

        AccountProfile newProfile = new AccountProfile(newAcc, "Perfil 2", "2222", ProfileStatus.AVAILABLE);
        newProfile.setId(200L);

        Subscription sub = new Subscription();
        sub.setId(1L);
        sub.setClient(client);
        sub.setProfile(oldProfile);
        sub.setStartDate(originalStart);
        sub.setEndDate(originalEnd);
        sub.setSalePrice(new BigDecimal("4.50"));
        sub.setStatus(SubscriptionStatus.ACTIVE);

        when(subscriptionRepository.findById(1L)).thenReturn(Optional.of(sub));
        when(profileRepository.findReplacementCandidates(
                StreamingPlatform.NETFLIX, AccountStatus.ACTIVE, ProfileStatus.AVAILABLE, 100L
        )).thenReturn(List.of(newProfile));
        when(subscriptionRepository.save(any(Subscription.class))).thenAnswer(inv -> inv.getArgument(0));

        SubscriptionResponse res = subscriptionService.replaceInOneClick(1L, new ReplaceSubscriptionRequest("Cuenta caída", false, null));

        assertEquals(originalStart, res.startDate());
        assertEquals(originalEnd, res.endDate(), "La fecha de vencimiento NO debe extenderse en reemplazo 1-clic");
        assertEquals("new@nf.com", res.accountEmail());
        assertEquals(200L, res.profileId());
        assertEquals(1, res.replacementCount());
        assertEquals(ProfileStatus.FALLEN, oldProfile.getStatus());
        assertEquals(ProfileStatus.OCCUPIED, newProfile.getStatus());
        verify(replacementHistoryRepository, times(1)).save(any(ReplacementHistory.class));
    }
}
