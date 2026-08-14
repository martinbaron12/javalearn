package com.example.javalearn.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception { // ⚠️ Pridané throws Exception
        http.csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        // 1. Povolenie hlavnej stránky a statického obsahu Reactu
                        .requestMatchers("/", "/index.html", "/static/**", "/*.js", "/*.css", "/*.json", "/*.ico",
                                "/*.png", "/*.svg", "/assets/**")
                        .permitAll()

                        // 2. Tvoje verejné API endpointy
                        .requestMatchers("/api/auth/register", "/api/auth/login", "/error", "/api/auth/profile",
                                "/healthCheck", "/api/account", "/api/account/**", "/api/paymentOrder", "/api" +
                                        "/paymentOrder/**")
                        .permitAll()

                        // 3. Všetko ostatné vyžaduje autentifikáciu
                        .anyRequest()
                        .authenticated());

        return http.build();
    }
}
