package com.jira.service;

import com.jira.jwt.JwtUtil;
import com.jira.model.LoginResponse;
import com.jira.model.Role;
import com.jira.model.User;
import com.jira.repo.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    public User register(User user) {

        if (userRepository.findByUsername(user.getUsername()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Username already exists");
        }

        // Never trust the role sent by the browser: nobody can make themselves ADMIN
        if (user.getRole() == null || user.getRole() == Role.ADMIN) {
            user.setRole(Role.EMPLOYEE);
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));

        return userRepository.save(user);
    }

    public LoginResponse login(String username, String password) {

        Optional<User> user = userRepository.findByUsername(username);

        if (user.isPresent() &&
                passwordEncoder.matches(password, user.get().getPassword())) {

            User u = user.get();

            String token = jwtUtil.generateToken(u.getUsername(), u.getRole().name());

            return new LoginResponse(
                    u.getId(),
                    token,
                    u.getUsername(),
                    u.getFullName(),
                    u.getEmail(),
                    u.getRole().name(),
                    u.getDepartment() == null ? "" : u.getDepartment().name(),
                    u.getDesignation() == null ? "" : u.getDesignation().name(),
                    u.getTeam(),
                    u.getProfilePhoto()
            );
        }

        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid Username or Password");
    }
}
