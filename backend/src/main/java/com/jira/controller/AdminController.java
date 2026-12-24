package com.jira.controller;

import com.jira.model.Role;
import com.jira.model.Task;
import com.jira.model.TeamSummary;
import com.jira.model.User;
import com.jira.repo.TaskRepository;
import com.jira.repo.UserRepository;
import com.jira.service.AdminService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

// Every URL here needs the ADMIN role (rule is in SecurityConfig)
@RestController
@RequestMapping("/api/admin")
@CrossOrigin("*")
public class AdminController {

    private final AdminService adminService;
    private final UserRepository userRepository;
    private final TaskRepository taskRepository;

    public AdminController(AdminService adminService,
                           UserRepository userRepository,
                           TaskRepository taskRepository) {
        this.adminService = adminService;
        this.userRepository = userRepository;
        this.taskRepository = taskRepository;
    }

    // Bodies of the requests: { "role": "MANAGER" } and { "team": "Backend Team" }
    public record RoleRequest(Role role) {
    }

    public record TeamRequest(String team) {
    }

    // All teams with their members, roles and task progress
    @GetMapping("/teams")
    public List<TeamSummary> getTeams() {
        return adminService.getTeams();
    }

    @GetMapping("/stats")
    public Map<String, Object> getStats() {
        return adminService.getStats();
    }

    // All users (the password is never sent, see User.java)
    @GetMapping("/users")
    public List<User> getUsers() {
        return userRepository.findAll();
    }

    @PutMapping("/users/{id}/role")
    public User changeRole(@PathVariable Long id,
                           @RequestBody RoleRequest request,
                           Authentication auth) {

        User user = findUser(id);

        if (user.getUsername().equals(auth.getName())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You cannot change your own role");
        }
        if (request.role() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Role is required");
        }

        user.setRole(request.role());
        return userRepository.save(user);
    }

    // Move a person to another team (an empty team name means "no team")
    @PutMapping("/users/{id}/team")
    public User changeTeam(@PathVariable Long id, @RequestBody TeamRequest request) {

        User user = findUser(id);

        String team = request.team() == null ? "" : request.team().trim();
        user.setTeam(team.isEmpty() ? null : team);

        return userRepository.save(user);
    }

    @DeleteMapping("/users/{id}")
    public void deleteUser(@PathVariable Long id, Authentication auth) {

        User user = findUser(id);

        if (user.getUsername().equals(auth.getName())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You cannot delete your own account");
        }

        // The tasks of this user are kept, but they become unassigned
        List<Task> tasks = taskRepository.findByAssignee(user.getUsername());
        for (Task t : tasks) {
            t.setAssignee(null);
        }
        taskRepository.saveAll(tasks);

        userRepository.delete(user);
    }

    private User findUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }
}
