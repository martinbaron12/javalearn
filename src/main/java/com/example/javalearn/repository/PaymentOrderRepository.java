package com.example.javalearn.repository;

import com.example.javalearn.entity.PaymentOrder;
import com.example.javalearn.enums.PaymentOrder.PaymentOrderStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface PaymentOrderRepository extends JpaRepository<PaymentOrder, Long> {
    @EntityGraph(attributePaths = {"fromAccount", "toAccount"})
    List<PaymentOrder> findByStatusAndValueDateLessThanEqual(PaymentOrderStatus status, LocalDate targetDate);

    @EntityGraph(attributePaths = {"fromAccount", "toAccount"})
    @Query("""
            SELECT p FROM PaymentOrder p
            WHERE p.fromAccount.id = :accountId OR p.toAccount.id = :accountId
            ORDER BY p.createdTimestamp DESC
            """)
    List<PaymentOrder> findAllByAccountId(@Param("accountId") Long accountId);
}
