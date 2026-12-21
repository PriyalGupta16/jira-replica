package com.jira.service;

import com.jira.model.Task;
import org.springframework.security.core.Authentication;

import java.time.LocalDate;

// Small helpers shared by the controllers and services
public class TaskRules {

    private TaskRules() {
    }

    public static boolean isManager(Authentication auth) {
        return auth.getAuthorities().stream().anyMatch(a ->
                a.getAuthority().equals("ROLE_MANAGER") || a.getAuthority().equals("ROLE_ADMIN"));
    }

    // A task is overdue when its due date is before today and it is not DONE
    public static boolean isOverdue(Task t) {
        if (t.getDueDate() == null || t.getDueDate().isBlank()) return false;
        if ("DONE".equals(t.getStatus())) return false;
        try {
            return LocalDate.parse(t.getDueDate()).isBefore(LocalDate.now());
        } catch (Exception e) {
            return false;
        }
    }
}
