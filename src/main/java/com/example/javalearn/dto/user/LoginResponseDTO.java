package com.example.javalearn.dto.user;

import lombok.Builder;

@Builder

public record LoginResponseDTO(
        String jwtToken
) {}
