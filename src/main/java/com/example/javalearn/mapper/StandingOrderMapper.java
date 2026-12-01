package com.example.javalearn.mapper;

import com.example.javalearn.dto.standingOrder.CreateOrUpdateStandingOrderRequestDTO;
import com.example.javalearn.dto.standingOrder.StandingOrderResponseDTO;
import com.example.javalearn.entity.Account;
import com.example.javalearn.entity.PaymentOrder;
import com.example.javalearn.entity.StandingOrder;
import com.example.javalearn.enums.PaymentOrder.PaymentOrderStatus;
import com.example.javalearn.enums.StandingOrder.StandingOrderPeriod;
import com.example.javalearn.enums.StandingOrder.StandingOrderStatus;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.time.LocalDate;

@Mapper(componentModel = "spring", imports = {StandingOrderStatus.class, StandingOrderPeriod.class,
        PaymentOrderStatus.class})
public interface StandingOrderMapper {

    @Mapping(source = "fromAccount.id", target = "fromAccountId")
    @Mapping(source = "toAccount.id", target = "toAccountId")
    StandingOrderResponseDTO toStandingOrderResponseDTO(StandingOrder standingOrder);

    @Mapping(target = "fromAccount", ignore = true)
    @Mapping(target = "toAccount", ignore = true)
    StandingOrder fromStandingOrderResponseDTO(StandingOrderResponseDTO dto);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdTimestamp", expression = "java(java.time.Instant.now())")
    @Mapping(target = "status", expression = "java(StandingOrderStatus.ACTIVE)")
    StandingOrder createStandingOrderRequestToStandingOrder(CreateOrUpdateStandingOrderRequestDTO dto,
                                                            Account fromAccount, Account toAccount);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdTimestamp", expression = "java(java.time.Instant.now())")
    @Mapping(target = "status", expression = "java(PaymentOrderStatus.PENDING)")
    PaymentOrder standingOrderToPaymentOrder(StandingOrder standingOrder, LocalDate valueDate);
}
