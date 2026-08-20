package com.example.javalearn.security;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.boot.webmvc.error.ErrorController;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
public class CustomErrorController implements ErrorController {

    @RequestMapping("/error")
    public Object handleError(HttpServletRequest request, HttpServletResponse response) {
        // Zistíme, akú URL užívateľ/prehliadač volal
        String path = (String) request.getAttribute("jakarta.servlet.error.request_uri");

        // Ak ide o API požiadavku (začína sa na /api/), NEOFARSUJ index.html!
        // Nechaj Spring, nech vráti štandardnú chybovú odpoveď (napr. 404 alebo 401/403 pre JSON).
        if (path != null && path.startsWith("/api")) {
            // Vrátime napríklad 404 alebo necháme Spring vyriešiť štandardný error pre API
            return null; // alebo môžeš vrátiť ResponseEntity.status(...)
        }

        // Pre všetky ostatné veci (frontendové stránky ako /login, /register) pošleme index.html
        response.setStatus(HttpStatus.OK.value());
        return "forward:/index.html";
    }
}
