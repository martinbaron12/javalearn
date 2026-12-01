package com.example.javalearn.dto.account;

import lombok.Builder;

import java.math.BigDecimal;

@Builder
public record AccountResponseDTO(
        Long id,
        Long ownerId,
        BigDecimal balance,
        String accountName,
        String accountNumber
) {}
