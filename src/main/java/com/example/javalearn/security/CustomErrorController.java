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
        String path = (String) request.getAttribute("jakarta.servlet.error.request_uri");

        if (path != null && path.startsWith("/api")) {
            return null;
        }

        response.setStatus(HttpStatus.OK.value());
        return "forward:/index.html";
    }
}
