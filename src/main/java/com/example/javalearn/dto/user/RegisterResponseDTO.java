package com.example.javalearn.dto.user;

import lombok.Builder;

@Builder

public record RegisterResponseDTO(
        String username,
        String email
) {}
