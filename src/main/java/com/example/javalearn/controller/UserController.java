package com.example.javalearn.controller;

import com.example.javalearn.dto.LoginRequestDTO;
import com.example.javalearn.dto.RegisterRequestDTO;
import com.example.javalearn.dto.user.RegisterResponseDTO;
import com.example.javalearn.entity.User;
import com.example.javalearn.security.JwtService;
import com.example.javalearn.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class UserController {
    private final UserService userService;
    private final JwtService jwtService;

    // User Registration
    @PostMapping("/register")
    public ResponseEntity<RegisterResponseDTO> register(@RequestBody RegisterRequestDTO request) {
        return ResponseEntity.ok(userService.register(request));
    }

    // User Login (Returns Token)
    @PostMapping("/login")
    public ResponseEntity<String> login(@RequestBody LoginRequestDTO request) {
        String token = userService.login(request);
        return ResponseEntity.ok(token);
    }

    // Get Profile using JWT from Header
    @GetMapping("/profile")
    public ResponseEntity<User> getProfile(@RequestHeader("Authorization") String bearerToken) {
        String token = bearerToken.substring(7);
        String email = jwtService.validateTokenAndGetEmail(token);

        return ResponseEntity.ok(userService.getUserByEmail(email));
    }
}

