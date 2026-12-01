package com.example.javalearn.dto.account;

import lombok.Builder;

import java.math.BigDecimal;

@Builder
public record CreateOrUpdateAccountRequestDTO(
        Long ownerId,
        BigDecimal balance,
        String accountName,
        String accountNumber
) {}
