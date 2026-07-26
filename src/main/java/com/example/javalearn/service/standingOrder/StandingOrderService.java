package com.example.javalearn.service.standingOrder;

import com.example.javalearn.dto.standingOrder.CreateOrUpdateStandingOrderRequestDTO;
import com.example.javalearn.entity.Account;
import com.example.javalearn.repository.StandingOrderRepository;
import com.example.javalearn.service.AccountService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class StandingOrderService {
    private final StandingOrderRepository standingOrderRepository;
    private final AccountService accountService;

    @Transactional
    public void createStandingOrder(CreateOrUpdateStandingOrderRequestDTO createOrUpdateStandingOrderRequestDTO) {
        Account fromAccount =
                accountService.getAccountEntityByAccountId(createOrUpdateStandingOrderRequestDTO.fromAccountId());
        Account toAccount =
                accountService.getAccountEntityByAccountId(createOrUpdateStandingOrderRequestDTO.toAccountId());

    }

}
