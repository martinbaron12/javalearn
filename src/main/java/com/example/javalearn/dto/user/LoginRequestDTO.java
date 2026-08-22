package com.example.javalearn.dto.user;

import lombok.Builder;

@Builder
public record LoginRequestDTO(
        String email,
        String password
) {}
