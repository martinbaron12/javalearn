package com.example.javalearn.repository;

import com.example.javalearn.entity.StandingOrder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StandingOrderRepository extends JpaRepository<StandingOrder, Long> {
    List<StandingOrder> findAllByFromAccountId(Long accountId);
}
