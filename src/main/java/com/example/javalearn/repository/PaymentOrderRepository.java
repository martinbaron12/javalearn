package com.example.javalearn.repository;

import com.example.javalearn.entity.PaymentOrder;
import com.example.javalearn.enums.PaymentOrder.PaymentOrderStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface PaymentOrderRepository extends JpaRepository<PaymentOrder, Long> {
    @EntityGraph(attributePaths = {"fromAccount", "toAccount"})
    List<PaymentOrder> findByStatusAndValueDateLessThanEqual(PaymentOrderStatus status, LocalDate targetDate);
}
