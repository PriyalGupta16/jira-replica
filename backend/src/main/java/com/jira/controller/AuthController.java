package com.jira.controller;

import com.jira.model.LoginRequest;
import com.jira.model.LoginResponse;
import com.jira.model.Role;
import com.jira.model.User;
import com.jira.repo.UserRepository;
import com.jira.service.AuthService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin("*")
public class AuthController {

    private final AuthService authService;
    private final UserRepository userRepository;

    public AuthController(AuthService authService,
                          UserRepository userRepository) {
        this.authService = authService;
        this.userRepository = userRepository;
    }

    @PostMapping("/register")
    public User register(@RequestBody User user) {
        return authService.register(user);
    }

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest request) {
        return authService.login(request.getUsername(), request.getPassword());
    }

    // The password is never sent back (see @JsonProperty in User.java)
    @GetMapping("/users")
    public List<User> getUsers() {
        return userRepository.findAll();
    }

    @GetMapping("/managers")
    public List<User> getManagers() {
        return userRepository.findByRole(Role.MANAGER);
    }

    // Used by the manager to pick who to assign a task to
    @GetMapping("/employees")
    public List<User> getEmployees() {
        return userRepository.findByRole(Role.EMPLOYEE);
    }

    @DeleteMapping("/users/{id}")
    public void deleteUser(@PathVariable Long id) {
        userRepository.deleteById(id);
    }
}
