package com.example.javalearn.mapper;

import com.example.javalearn.dto.PaymentOrder.CreateOrUpdatePaymentOrderRequestDTO;
import com.example.javalearn.dto.PaymentOrder.PaymentOrderResponseDTO;
import com.example.javalearn.entity.Account;
import com.example.javalearn.entity.PaymentOrder;
import com.example.javalearn.enums.PaymentOrder.PaymentOrderStatus;
import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;

@Mapper(componentModel = "spring", imports = {PaymentOrderStatus.class})
public interface PaymentOrderMapper {

    @Mapping(source = "fromAccount.id", target = "fromAccountId")
    @Mapping(source = "toAccount.id", target = "toAccountId")
    PaymentOrderResponseDTO toPaymentOrderResponseDTO(PaymentOrder paymentOrder);

    @Mapping(target = "fromAccount", ignore = true)
    @Mapping(target = "toAccount", ignore = true)
    PaymentOrder fromPaymentOrderResponseDTO(PaymentOrderResponseDTO dto);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdTimestamp", ignore = true)
    @Mapping(target = "status", expression = "java(PaymentOrderStatus.PENDING)")
    PaymentOrder createPaymentOrderRequestToPaymentOrder(CreateOrUpdatePaymentOrderRequestDTO dto,
                                                         Account fromAccount, Account toAccount);

    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdTimestamp", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "fromAccount", ignore = true)
    @Mapping(target = "toAccount", ignore = true)
    void updatePaymentOrderFromRequest(CreateOrUpdatePaymentOrderRequestDTO dto,
                                       @MappingTarget PaymentOrder paymentOrder);

}
