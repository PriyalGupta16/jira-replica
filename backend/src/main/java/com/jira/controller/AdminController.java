package com.jira.controller;

import com.jira.model.Role;
import com.jira.model.Task;
import com.jira.model.User;
import com.jira.repo.ProjectRepository;
import com.jira.repo.TaskRepository;
import com.jira.repo.UserRepository;
import com.jira.service.TaskRules;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

// Every URL here needs the ADMIN role (rule is in SecurityConfig)
@RestController
@RequestMapping("/api/admin")
@CrossOrigin("*")
public class AdminController {

    private final UserRepository userRepository;
    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;

    public AdminController(UserRepository userRepository,
                           TaskRepository taskRepository,
                           ProjectRepository projectRepository) {
        this.userRepository = userRepository;
        this.taskRepository = taskRepository;
        this.projectRepository = projectRepository;
    }

    // Body of the "change role" request: { "role": "MANAGER" }
    public record RoleRequest(Role role) {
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

    // Numbers for the admin overview cards
    @GetMapping("/stats")
    public Map<String, Object> getStats() {

        List<User> users = userRepository.findAll();
        List<Task> tasks = taskRepository.findAll();

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalUsers", users.size());
        stats.put("admins", users.stream().filter(u -> u.getRole() == Role.ADMIN).count());
        stats.put("managers", users.stream().filter(u -> u.getRole() == Role.MANAGER).count());
        stats.put("employees", users.stream().filter(u -> u.getRole() == Role.EMPLOYEE).count());
        stats.put("projects", projectRepository.count());
        stats.put("tasks", tasks.size());
        stats.put("done", tasks.stream().filter(t -> "DONE".equals(t.getStatus())).count());
        stats.put("overdue", tasks.stream().filter(TaskRules::isOverdue).count());
        return stats;
    }

    private User findUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }
}