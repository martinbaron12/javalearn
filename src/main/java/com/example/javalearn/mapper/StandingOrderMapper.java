package com.example.javalearn.mapper;

import com.example.javalearn.dto.PaymentOrder.CreateOrUpdatePaymentOrderRequestDTO;
import com.example.javalearn.dto.standingOrder.StandingOrderResponseDTO;
import com.example.javalearn.entity.Account;
import com.example.javalearn.entity.StandingOrder;
import com.example.javalearn.enums.StandingOrder.StandingOrderPeriod;
import com.example.javalearn.enums.StandingOrder.StandingOrderStatus;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring", imports = {StandingOrderStatus.class, StandingOrderPeriod.class})
public interface StandingOrderMapper {

    @Mapping(source = "fromAccount.id", target = "fromAccountId")
    @Mapping(source = "toAccount.id", target = "toAccountId")
    StandingOrderResponseDTO toStandingOrderResponseDTO(StandingOrder standingOrder);

    @Mapping(target = "fromAccount", ignore = true)
    @Mapping(target = "toAccount", ignore = true)
    StandingOrder fromStandingOrderResponseDTO(StandingOrderResponseDTO dto);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdTimestamp", ignore = true)
    @Mapping(target = "status", expression = "java(StandingOrderStatus.ACTIVE)")
    StandingOrder createStandingOrderRequestToStandingOrder(CreateOrUpdatePaymentOrderRequestDTO dto,
                                                            Account fromAccount, Account toAccount);
}
