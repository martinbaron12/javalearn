package com.example.javalearn.repository;

import com.example.javalearn.entity.StandingOrder;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StandingOrderRepository extends JpaRepository<StandingOrder, Long> {

}
