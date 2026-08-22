package com.example.javalearn.dto.user;

import lombok.Builder;

@Builder
public record RegisterRequestDTO(
        String username,
        String email,
        String password
) {}
