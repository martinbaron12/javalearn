package com.example.javalearn.entity;

import com.example.javalearn.enums.StandingOrder.StandingOrderPeriod;
import com.example.javalearn.enums.StandingOrder.StandingOrderStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "standing_orders")
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Data
public class StandingOrder {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "from_account_id", nullable = false)
    private Account fromAccount;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "to_account_id", nullable = false)
    private Account toAccount;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant createdTimestamp;

    @Column
    private LocalDate fromDate;

    @Column
    private LocalDate toDate;

    @Column(nullable = false)
    private BigDecimal amount;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private StandingOrderStatus status;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private StandingOrderPeriod standingOrderPeriod;

    @Column
    private Long currentPaymentOrderId;
}
