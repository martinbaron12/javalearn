package com.example.javalearn.service.paymentOrder;

import com.example.javalearn.entity.Account;
import com.example.javalearn.entity.PaymentOrder;
import com.example.javalearn.enums.PaymentOrder.PaymentOrderStatus;
import com.example.javalearn.repository.PaymentOrderRepository;
import com.example.javalearn.service.AccountService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Component
@RequiredArgsConstructor
public class PaymentOrderProcessor {

    private final PaymentOrderRepository paymentOrderRepository;
    private final AccountService accountService;

    @Transactional
    public void executePaymentTransaction(PaymentOrder order) {
        if (order.getStatus() != PaymentOrderStatus.PENDING) {
            return;
        }

        Account fromAccount = order.getFromAccount();
        Account toAccount = order.getToAccount();
        BigDecimal amount = order.getAmount();

        if (fromAccount.getBalance()
                .compareTo(amount) < 0) {
            order.setStatus(PaymentOrderStatus.FAILED);
            paymentOrderRepository.save(order);
            return;
        }

        fromAccount.setBalance(fromAccount.getBalance()
                .subtract(amount));
        toAccount.setBalance(toAccount.getBalance()
                .add(amount));

        accountService.saveAccount(fromAccount);
        accountService.saveAccount(toAccount);

        order.setStatus(PaymentOrderStatus.COMPLETED);
        paymentOrderRepository.save(order);
    }
}
