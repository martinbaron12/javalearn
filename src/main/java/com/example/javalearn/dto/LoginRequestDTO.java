package com.example.javalearn.dto;

import lombok.Builder;

@Builder
public record LoginRequestDTO(
        String email,
        String password
) {}
