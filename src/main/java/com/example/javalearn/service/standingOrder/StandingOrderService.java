package com.example.javalearn.service.standingOrder;

import com.example.javalearn.dto.standingOrder.CreateOrUpdateStandingOrderRequestDTO;
import com.example.javalearn.dto.standingOrder.StandingOrderResponseDTO;
import com.example.javalearn.entity.Account;
import com.example.javalearn.entity.PaymentOrder;
import com.example.javalearn.entity.StandingOrder;
import com.example.javalearn.enums.PaymentOrder.PaymentOrderStatus;
import com.example.javalearn.mapper.StandingOrderMapper;
import com.example.javalearn.repository.PaymentOrderRepository;
import com.example.javalearn.repository.StandingOrderRepository;
import com.example.javalearn.service.AccountService;
import com.example.javalearn.service.paymentOrder.PaymentOrderService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class StandingOrderService {
    private final StandingOrderRepository standingOrderRepository;
    private final AccountService accountService;
    private final StandingOrderMapper standingOrderMapper;
    private final PaymentOrderService paymentOrderService;
    private final PaymentOrderRepository paymentOrderRepository;

    public List<StandingOrderResponseDTO> findByAccountId(Long accountId) {
        return standingOrderRepository.findAllByFromAccountId(accountId)
                .stream()
                .map(standingOrderMapper::toStandingOrderResponseDTO)
                .toList();

    }

    @Transactional
    public StandingOrderResponseDTO createStandingOrder(CreateOrUpdateStandingOrderRequestDTO createOrUpdateStandingOrderRequestDTO) {
        Account fromAccount =
                accountService.getAccountEntityByAccountId(createOrUpdateStandingOrderRequestDTO.fromAccountId());
        Account toAccount =
                accountService.getAccountEntityByAccountId(createOrUpdateStandingOrderRequestDTO.toAccountId());

        StandingOrder standingOrder =
                standingOrderMapper.createStandingOrderRequestToStandingOrder(createOrUpdateStandingOrderRequestDTO,
                        fromAccount, toAccount);

        LocalDate valueDate = LocalDate.now();
        PaymentOrder paymentOrder = standingOrderMapper.standingOrderToPaymentOrder(standingOrder, valueDate);

        PaymentOrder createdPaymentOrder = paymentOrderRepository.save(paymentOrder);
        standingOrder.setCurrentPaymentOrderId(createdPaymentOrder.getId());
        return standingOrderMapper.toStandingOrderResponseDTO(standingOrderRepository.save(standingOrder));
    }

    @Scheduled(fixedDelay = 10000)
    public void preparePaymentOrderFromStandingOrders() {
        List<StandingOrder> standingOrders = standingOrderRepository.findAll();
        if (standingOrders.isEmpty()) {return;}
        for (StandingOrder standingOrder : standingOrders) {
            Long currentPaymentOrderId = standingOrder.getCurrentPaymentOrderId();
            PaymentOrder currentPaymentOrder = paymentOrderService.getByIdInternal(currentPaymentOrderId);

            if (currentPaymentOrder.getStatus() == PaymentOrderStatus.COMPLETED) {
                LocalDate valueDate = LocalDate.now();
                PaymentOrder paymentOrder = standingOrderMapper.standingOrderToPaymentOrder(standingOrder, valueDate);
                paymentOrderRepository.save(paymentOrder);
            }

        }
    }

}
