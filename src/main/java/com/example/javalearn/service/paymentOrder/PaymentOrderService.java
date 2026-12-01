package com.example.javalearn.service.paymentOrder;

import com.example.javalearn.dto.paymentOrder.CreateOrUpdatePaymentOrderRequestDTO;
import com.example.javalearn.dto.paymentOrder.PaymentOrderResponseDTO;
import com.example.javalearn.entity.Account;
import com.example.javalearn.entity.PaymentOrder;
import com.example.javalearn.enums.PaymentOrder.PaymentOrderStatus;
import com.example.javalearn.mapper.PaymentOrderMapper;
import com.example.javalearn.repository.PaymentOrderRepository;
import com.example.javalearn.service.AccountService;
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
public class PaymentOrderService {
    private final PaymentOrderRepository paymentOrderRepository;
    private final PaymentOrderMapper paymentOrderMapper;
    private final AccountService accountService;
    private final PaymentOrderProcessor paymentOrderProcessor;

    public PaymentOrderResponseDTO getById(Long id) {
        return paymentOrderRepository.findById(id)
                .map(paymentOrderMapper::toPaymentOrderResponseDTO)
                .orElseThrow(() -> new RuntimeException("Payment order not found"));
    }

    public PaymentOrder getByIdInternal(Long id) {
        return paymentOrderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Payment order not found"));
    }

    public List<PaymentOrderResponseDTO> getPaymentOrdersByAccountId(Long accountId) {
        return paymentOrderRepository.findAllByAccountId(accountId)
                .stream()
                .map(paymentOrderMapper::toPaymentOrderResponseDTO)
                .toList();
    }

    @Transactional
    public PaymentOrderResponseDTO createPaymentOrder(CreateOrUpdatePaymentOrderRequestDTO createPaymentOrderRequestDTO) {
        Account fromAccount = accountService.getAccountEntityByAccountId(createPaymentOrderRequestDTO.fromAccountId());
        Account toAccount = accountService.getAccountEntityByAccountId(createPaymentOrderRequestDTO.toAccountId());
        PaymentOrder paymentOrder =
                paymentOrderMapper.createPaymentOrderRequestToPaymentOrder(createPaymentOrderRequestDTO, fromAccount,
                        toAccount);
        PaymentOrder savedPaymentOrder = paymentOrderRepository.save(paymentOrder);
        return paymentOrderMapper.toPaymentOrderResponseDTO(savedPaymentOrder);
    }

    //    @Scheduled(cron = "0 0 0 * * *")
    @Scheduled(fixedDelay = 10000)
    public void processScheduledPaymentOrders() {
        LocalDate today = LocalDate.now();

        List<PaymentOrder> dueOrders =
                paymentOrderRepository.findByStatusAndValueDateLessThanEqual(PaymentOrderStatus.PENDING, today);

        for (PaymentOrder order : dueOrders) {
            try {
                paymentOrderProcessor.executePaymentTransaction(order);
            } catch (Exception e) {
                log.error("Failed to process payment order ID: {}. Reason: {}", order.getId(), e.getMessage());
            }

        }
    }

    public void deleteById(Long id) {
        if (!paymentOrderRepository.existsById(id)) {
            throw new RuntimeException("Payment order not found");
        }
        paymentOrderRepository.deleteById(id);
    }

    @Transactional
    public PaymentOrderResponseDTO updatePaymentOrder(Long id, CreateOrUpdatePaymentOrderRequestDTO dto) {
        PaymentOrder order = getByIdInternal(id);

        boolean paymentOrderCanBeUpdated = order.canBeUpdated();

        if (!paymentOrderCanBeUpdated) {
            throw new RuntimeException("Payment order can not be updated");
        }

        paymentOrderMapper.updatePaymentOrderFromRequest(dto, order);

        // Mapper ignores fromAccount/toAccount – load the entities by id here.
        // (Could be done in the mapper via @Mapper(uses = AccountService.class).)
        if (dto.fromAccountId() != null) {
            order.setFromAccount(accountService.getAccountEntityByAccountId(dto.fromAccountId()));
        }
        if (dto.toAccountId() != null) {
            order.setToAccount(accountService.getAccountEntityByAccountId(dto.toAccountId()));
        }

        return paymentOrderMapper.toPaymentOrderResponseDTO(paymentOrderRepository.save(order));
    }

}
