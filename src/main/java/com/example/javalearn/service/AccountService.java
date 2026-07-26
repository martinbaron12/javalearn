package com.example.javalearn.service;

import com.example.javalearn.dto.account.AccountResponseDTO;
import com.example.javalearn.dto.account.CreateOrUpdateAccountRequestDTO;
import com.example.javalearn.entity.Account;
import com.example.javalearn.entity.User;
import com.example.javalearn.mapper.AccountMapper;
import com.example.javalearn.repository.AccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AccountService {
    private final AccountRepository accountRepository;
    private final UserService userService;
    private final AccountMapper accountMapper;

    public List<AccountResponseDTO> getAccountsByOwnerId(Long userId) {
        List<Account> accounts = accountRepository.findByOwnerId(userId);
        return accounts.stream()
                .map(accountMapper::toAccountResponseDTO)
                .toList();
    }

    public AccountResponseDTO getByAccountId(Long accountId) {
        return accountRepository.findById(accountId)
                .map(accountMapper::toAccountResponseDTO)
                .orElseThrow(() -> new RuntimeException("Account not found"));
    }

    public Account getAccountEntityByAccountId(Long accountId) {
        return accountRepository.findById(accountId)
                .orElseThrow(() -> new RuntimeException("Account not found"));
    }

    @Transactional
    public AccountResponseDTO createAccount(CreateOrUpdateAccountRequestDTO createAccountRequestDTO) {
        User owner = userService.getUserById(createAccountRequestDTO.ownerId());
        Account account = accountMapper.createOrUpdateAccountRequestToAccount(createAccountRequestDTO, owner);
        Account savedAccount = accountRepository.save(account);
        return accountMapper.toAccountResponseDTO(savedAccount);
    }

    public void deleteAccountById(Long accountId) {
        if (!accountRepository.existsById(accountId)) {
            throw new RuntimeException("Account not found");
        }
        accountRepository.deleteById(accountId);
    }

    @Transactional
    public AccountResponseDTO updateAccount(Long accountId, CreateOrUpdateAccountRequestDTO createAccountRequestDTO) {
        if (!accountRepository.existsById(accountId)) {
            throw new RuntimeException("Account not found");
        }
        User owner = userService.getUserById(createAccountRequestDTO.ownerId());
        Account account = Account.builder()
                .id(accountId)
                .balance(createAccountRequestDTO.balance())
                .owner(owner)
                .build();
        Account updatedAccount = accountRepository.save(account);
        return accountMapper.toAccountResponseDTO(updatedAccount);
    }

    public List<AccountResponseDTO> getAllAccounts() {
        List<Account> accounts = accountRepository.findAll();
        return accounts.stream()
                .map(accountMapper::toAccountResponseDTO)
                .toList();
    }

    @Transactional
    public void saveAccount(Account account) {
        accountRepository.save(account);
    }
}
