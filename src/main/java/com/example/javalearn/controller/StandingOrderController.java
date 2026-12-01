package com.example.javalearn.controller;

import com.example.javalearn.dto.standingOrder.CreateOrUpdateStandingOrderRequestDTO;
import com.example.javalearn.dto.standingOrder.StandingOrderResponseDTO;
import com.example.javalearn.service.standingOrder.StandingOrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/standingOrder")
@RequiredArgsConstructor
public class StandingOrderController {
    private final StandingOrderService standingOrderService;

    @PostMapping
    public ResponseEntity<StandingOrderResponseDTO> createStandingOrder(@RequestBody CreateOrUpdateStandingOrderRequestDTO createOrUpdateStandingOrderRequestDTO) {
        return ResponseEntity.ok(standingOrderService.createStandingOrder(createOrUpdateStandingOrderRequestDTO));
    }

    @GetMapping("account/{id}")
    public ResponseEntity<List<StandingOrderResponseDTO>> getStandingOrderByAccountId(@PathVariable Long id) {
        return ResponseEntity.ok(standingOrderService.findByAccountId(id));
    }
}
