package com.example.javalearn.controller;

import com.example.javalearn.dto.account.AccountResponseDTO;
import com.example.javalearn.dto.account.CreateOrUpdateAccountRequestDTO;
import com.example.javalearn.service.AccountService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/account")
@RequiredArgsConstructor
public class AccountController {
    private final AccountService accountService;

    @GetMapping("/{id}")
    public ResponseEntity<AccountResponseDTO> getAccountById(@PathVariable Long id) {
        return ResponseEntity.ok(accountService.getByAccountId(id));
    }

    @GetMapping("/ownerId/{ownerId}")
    public ResponseEntity<List<AccountResponseDTO>> getAccountsByOwnerId(@PathVariable Long ownerId) {
        return ResponseEntity.ok(accountService.getAccountsByOwnerId(ownerId));
    }

    @PostMapping
    public ResponseEntity<AccountResponseDTO> createAccount(@RequestBody CreateOrUpdateAccountRequestDTO createAccountRequestDTO) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(accountService.createAccount(createAccountRequestDTO));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAccountById(@PathVariable Long id) {
        accountService.deleteAccountById(id);
        return ResponseEntity.noContent()
                .build();
    }

    @PutMapping("/{id}")
    public ResponseEntity<AccountResponseDTO> updateAccount(@PathVariable Long id,
                                                            @RequestBody CreateOrUpdateAccountRequestDTO updateAccountRequestDTO) {
        return ResponseEntity.ok(accountService.updateAccount(id, updateAccountRequestDTO));
    }

    @GetMapping
    public ResponseEntity<List<AccountResponseDTO>> getAllAccounts() {
        return ResponseEntity.ok(accountService.getAllAccounts());
    }
}
