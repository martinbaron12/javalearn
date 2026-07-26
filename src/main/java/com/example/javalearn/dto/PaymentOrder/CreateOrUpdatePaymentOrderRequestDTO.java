package com.example.javalearn.dto.PaymentOrder;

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
