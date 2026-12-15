package com.streaming.controller;

import com.streaming.dto.SubscriptionDtos.*;
import com.streaming.service.SubscriptionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/subscriptions")
public class SubscriptionController {

    private final SubscriptionService subscriptionService;

    public SubscriptionController(SubscriptionService subscriptionService) {
        this.subscriptionService = subscriptionService;
    }

    @GetMapping
    public ResponseEntity<List<SubscriptionResponse>> findAll() {
        return ResponseEntity.ok(subscriptionService.findAll());
    }

    @PostMapping
    public ResponseEntity<SubscriptionResponse> create(@Valid @RequestBody SubscriptionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(subscriptionService.create(request));
    }

    @PostMapping("/{id}/replace")
    public ResponseEntity<SubscriptionResponse> replaceInOneClick(
            @PathVariable Long id,
            @RequestBody(required = false) ReplaceSubscriptionRequest request
    ) {
        return ResponseEntity.ok(subscriptionService.replaceInOneClick(id, request));
    }

    @PostMapping("/{id}/renew")
    public ResponseEntity<SubscriptionResponse> renew(
            @PathVariable Long id,
            @RequestBody(required = false) RenewSubscriptionRequest request
    ) {
        return ResponseEntity.ok(subscriptionService.renew(id, request));
    }

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<SubscriptionResponse> cancel(@PathVariable Long id) {
        return ResponseEntity.ok(subscriptionService.cancel(id));
    }

    @GetMapping("/{id}/replacements")
    public ResponseEntity<List<ReplacementHistoryResponse>> getReplacementHistory(@PathVariable Long id) {
        return ResponseEntity.ok(subscriptionService.getReplacementHistory(id));
    }
}
