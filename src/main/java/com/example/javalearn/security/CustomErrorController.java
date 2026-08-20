package com.example.javalearn.security;

import org.springframework.boot.webmvc.error.ErrorController; // 👈 Nový import pre Spring Boot 4
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
public class CustomErrorController implements ErrorController {

    @RequestMapping("/error")
    public String handleError() {
        return "forward:/index.html";
    }
}
