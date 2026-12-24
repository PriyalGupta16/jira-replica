package com.jira.model;

import java.util.List;

// One team: its size, roles, departments, task progress and members
public record TeamSummary(
        String name,
        int memberCount,
        long managers,
        long employees,
        long admins,
        List<String> departments,
        long totalTasks,
        long doneTasks,
        long overdueTasks,
        int percent,
        List<MemberSummary> members
) {
}

