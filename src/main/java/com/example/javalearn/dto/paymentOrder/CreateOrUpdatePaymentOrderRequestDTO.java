package com.example.javalearn.dto.paymentOrder;

import lombok.Builder;

import java.math.BigDecimal;
import java.time.LocalDate;

@Builder
public record CreateOrUpdatePaymentOrderRequestDTO(
        Long fromAccountId,
        Long toAccountId,
        BigDecimal amount,
        LocalDate valueDate
) {}
