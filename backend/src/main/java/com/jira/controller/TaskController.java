package com.jira.controller;

import com.jira.model.Task;
import com.jira.repo.TaskRepository;
import com.jira.service.TaskRules;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin("*")
public class TaskController {

    private static final Set<String> STATUSES = Set.of("TODO", "IN_PROGRESS", "DONE");

    private final TaskRepository repo;

    public TaskController(TaskRepository repo) {
        this.repo = repo;
    }

    // Manager: all tasks (optionally filtered by assignee). Employee: only his own tasks.
    @GetMapping
    public List<Task> getTasks(Authentication auth,
                               @RequestParam(required = false) String assignee) {

        if (!TaskRules.isManager(auth)) {
            return repo.findByAssignee(auth.getName());
        }

        if (assignee != null) {
            return repo.findByAssignee(assignee);
        }

        return repo.findAll();
    }

    // Manager only (see SecurityConfig): create a task and assign it to an employee
    @PostMapping
    public Task create(@RequestBody Task t) {

        if (t.getTitle() == null || t.getTitle().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Title is required");
        }
        if (t.getStatus() == null || !STATUSES.contains(t.getStatus())) {
            t.setStatus("TODO");
        }
        if (t.getPriority() == null) {
            t.setPriority("MEDIUM");
        }

        return repo.save(t);
    }

    @PutMapping("/{id}")
    public Task update(@PathVariable Long id,
                       @RequestBody Task t,
                       Authentication auth) {

        Task task = repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found"));

        if (t.getStatus() != null && !STATUSES.contains(t.getStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid status");
        }

        if (TaskRules.isManager(auth)) {
            // Manager can change everything
            task.setTitle(t.getTitle());
            task.setDescription(t.getDescription());
            task.setStatus(t.getStatus());
            task.setPriority(t.getPriority());
            task.setStoryPoints(t.getStoryPoints());
            task.setAssignee(t.getAssignee());
            task.setProjectName(t.getProjectName());
            task.setDueDate(t.getDueDate());
            task.setWorkReport(t.getWorkReport());
        } else {
            // Employee: only his own task, and only status + work report
            if (!auth.getName().equals(task.getAssignee())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This is not your task");
            }
            task.setStatus(t.getStatus());
            task.setWorkReport(t.getWorkReport());
        }

        return repo.save(task);
    }

    // Manager only (see SecurityConfig)
    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        repo.deleteById(id);
    }
}
