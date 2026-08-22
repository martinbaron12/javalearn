package com.example.javalearn.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.jspecify.annotations.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UserDetailsService userDetailsService;

    public JwtAuthenticationFilter(JwtService jwtService, UserDetailsService userDetailsService) {
        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, @NonNull HttpServletResponse response,
                                    @NonNull FilterChain filterChain) throws ServletException, IOException {

        System.out.println("--- [JwtAuthenticationFilter] Prichádza request na: " + request.getRequestURI());

        // 1. Získať Authorization hlavičku z requestu
        String authHeader = request.getHeader("Authorization");

        // 2. Skontrolovať, či hlavička existuje a začína s "Bearer "
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            System.out.println("--- [JwtAuthenticationFilter] Chýba Authorization hlavička alebo nezačína s 'Bearer '");
            filterChain.doFilter(request, response);
            return;
        }

        try {
            // 3. Vytiahnuť token (odstrániť prefix "Bearer ")
            String token = authHeader.substring(7);

            // 4. Overiť token a získať email (subject)
            String email = jwtService.validateTokenAndGetEmail(token);
            System.out.println("--- [JwtAuthenticationFilter] Token je platný, email: " + email);

            // 5. Ak email existuje a používateľ ešte nie je autentifikovaný v kontexte
            if (email != null && SecurityContextHolder.getContext()
                    .getAuthentication() == null) {
                UserDetails userDetails = userDetailsService.loadUserByUsername(email);
                System.out.println("--- [JwtAuthenticationFilter] UserDetails načítané pre: " + userDetails.getUsername());

                // 6. Vytvoriť objekt autentifikácie pre Spring Security
                UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(userDetails,
                        null, userDetails.getAuthorities());
                authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                // 7. Nastaviť používateľa ako autentifikovaného
                SecurityContextHolder.getContext()
                        .setAuthentication(authToken);
                System.out.println("--- [JwtAuthenticationFilter] Autentifikácia úspešne uložená do " +
                        "SecurityContextHolder!");
            }
        } catch (Exception e) {
            // DÔLEŽITÉ: Tu vidíte, prečo to zlyhalo (napr. expirovaný token, zlé podpisy atď.)
            System.out.println("--- [JwtAuthenticationFilter] CHYBA pri spracovaní tokenu:");
            e.printStackTrace();
        }

        filterChain.doFilter(request, response);
    }
}
