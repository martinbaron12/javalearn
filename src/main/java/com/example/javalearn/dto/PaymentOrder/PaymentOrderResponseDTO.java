package com.example.javalearn.dto.PaymentOrder;

import com.example.javalearn.enums.PaymentOrder.PaymentOrderStatus;
import lombok.Builder;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Builder
public record PaymentOrderResponseDTO(
        Long id,
        Long fromAccountId,
        Long toAccountId,
        BigDecimal amount,
        LocalDate valueDate,
        Instant createdTimestamp,
        PaymentOrderStatus status
) {

}
