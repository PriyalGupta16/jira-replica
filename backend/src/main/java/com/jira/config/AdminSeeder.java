package com.jira.config;

import com.jira.model.Role;
import com.jira.model.User;
import com.jira.repo.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

// Runs once every time the backend starts.
// If there is no "admin" user yet, it creates one.
@Component
public class AdminSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    // Password comes from the environment variable ADMIN_PASSWORD.
    // If it is not set, the default after the colon is used.
    @Value("${ADMIN_PASSWORD:Admin@123}")
    private String adminPassword;

    public AdminSeeder(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {

        if (userRepository.findByUsername("admin").isPresent()) {
            return;
        }

        User admin = new User();
        admin.setUsername("admin");
        admin.setFullName("System Admin");
        admin.setEmail("admin@sprintflow.com");
        admin.setRole(Role.ADMIN);
        admin.setPassword(passwordEncoder.encode(adminPassword));

        userRepository.save(admin);

        System.out.println("Default admin user created (username: admin)");
    }
}