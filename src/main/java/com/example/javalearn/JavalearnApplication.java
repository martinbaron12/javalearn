package com.example.javalearn;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class JavalearnApplication {

    public static void main(String[] args) {
        SpringApplication.run(JavalearnApplication.class, args);
    }

}
