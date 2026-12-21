package com.jira.service;

import com.jira.model.EmployeeProgress;
import com.jira.model.Role;
import com.jira.model.Task;
import com.jira.model.User;
import com.jira.repo.TaskRepository;
import com.jira.repo.UserRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class ProgressService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    public ProgressService(TaskRepository taskRepository, UserRepository userRepository) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    // Manager -> every employee. Employee -> only himself.
    public List<EmployeeProgress> getProgress(String username, boolean manager) {

        List<User> people = manager
                ? userRepository.findByRole(Role.EMPLOYEE)
                : userRepository.findByUsername(username).map(List::of).orElse(List.of());

        List<EmployeeProgress> result = new ArrayList<>();

        for (User u : people) {
            List<Task> tasks = taskRepository.findByAssignee(u.getUsername());

            long total = tasks.size();
            long todo = tasks.stream().filter(t -> "TODO".equals(t.getStatus())).count();
            long inProgress = tasks.stream().filter(t -> "IN_PROGRESS".equals(t.getStatus())).count();
            long done = tasks.stream().filter(t -> "DONE".equals(t.getStatus())).count();
            long overdue = tasks.stream().filter(TaskRules::isOverdue).count();
            int percent = total == 0 ? 0 : (int) Math.round(done * 100.0 / total);

            result.add(new EmployeeProgress(
                    u.getUsername(),
                    u.getFullName(),
                    u.getDesignation() == null ? "" : u.getDesignation().name(),
                    total, todo, inProgress, done, overdue, percent));
        }

        return result;
    }
}
