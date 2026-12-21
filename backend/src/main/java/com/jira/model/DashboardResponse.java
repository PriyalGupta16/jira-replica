package com.jira.model;

// Numbers shown on the dashboard cards
public record DashboardResponse(
        long totalProjects,
        long totalTasks,
        long completedTasks,
        long pendingTasks,
        long inProgressTasks,
        long overdueTasks
) {
}
