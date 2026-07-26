package com.example.javalearn.dto.standingOrder;

import com.example.javalearn.enums.StandingOrder.StandingOrderPeriod;
import com.example.javalearn.enums.StandingOrder.StandingOrderStatus;
import lombok.Builder;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Builder
public record StandingOrderResponseDTO(
        Long id,
        Long fromAccountId,
        Long toAccountId,
        Instant createdTimestamp,
        LocalDate fromDate,
        LocalDate toDate,
        BigDecimal amount,
        StandingOrderStatus status,
        StandingOrderPeriod standingOrderPeriod
) {

}
