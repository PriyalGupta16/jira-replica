package com.jira.model;

// One row of the "progress of each employee" report
public record EmployeeProgress(
        String username,
        String fullName,
        String designation,
        long total,
        long todo,
        long inProgress,
        long done,
        long overdue,
        int percent
) {
}
