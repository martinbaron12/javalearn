package com.example.javalearn.controller;

import com.example.javalearn.dto.paymentOrder.CreateOrUpdatePaymentOrderRequestDTO;
import com.example.javalearn.dto.paymentOrder.PaymentOrderResponseDTO;
import com.example.javalearn.service.paymentOrder.PaymentOrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/paymentOrder")
@RequiredArgsConstructor
public class PaymentOrderController {

    private final PaymentOrderService paymentOrderService;

    @PostMapping
    public ResponseEntity<PaymentOrderResponseDTO> createPaymentOrder(@RequestBody CreateOrUpdatePaymentOrderRequestDTO createPaymentOrderRequestDTO) {
        return ResponseEntity.ok(paymentOrderService.createPaymentOrder(createPaymentOrderRequestDTO));
    }

    @GetMapping("{id}")
    public ResponseEntity<PaymentOrderResponseDTO> getPaymentOrderById(@PathVariable Long id) {
        return ResponseEntity.ok(paymentOrderService.getById(id));
    }

    @DeleteMapping("{id}")
    public ResponseEntity<Void> deletePaymentOrderById(@PathVariable Long id) {
        paymentOrderService.deleteById(id);
        return ResponseEntity.noContent()
                .build();
    }

    @PutMapping("{id}")
    public ResponseEntity<PaymentOrderResponseDTO> updatePaymentOrder(@PathVariable Long id,
                                                                      @RequestBody CreateOrUpdatePaymentOrderRequestDTO updatePaymentOrderRequestDTO) {
        PaymentOrderResponseDTO updatedPaymentOrder = paymentOrderService.updatePaymentOrder(id,
                updatePaymentOrderRequestDTO);
        return ResponseEntity.ok(updatedPaymentOrder);
    }

    @GetMapping("account/{id}")
    public ResponseEntity<List<PaymentOrderResponseDTO>> getPaymentOrdersByAccountId(@PathVariable Long id) {
        return ResponseEntity.ok(paymentOrderService.getPaymentOrdersByAccountId(id));
    }

}
