package com.example.javalearn.dto.standingOrder;

import com.example.javalearn.enums.StandingOrder.StandingOrderPeriod;
import lombok.Builder;

import java.math.BigDecimal;
import java.time.LocalDate;

@Builder
public record CreateOrUpdateStandingOrderRequestDTO(
        Long fromAccountId,
        Long toAccountId,
        LocalDate fromDate,
        LocalDate toDate,
        BigDecimal amount,
        StandingOrderPeriod standingOrderPeriod
) {}
