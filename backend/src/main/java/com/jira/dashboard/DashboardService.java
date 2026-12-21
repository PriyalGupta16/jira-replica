package com.jira.dashboard;

import com.jira.model.DashboardResponse;
import com.jira.model.Task;
import com.jira.repo.ProjectRepository;
import com.jira.repo.TaskRepository;
import com.jira.service.TaskRules;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DashboardService {

    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;

    public DashboardService(ProjectRepository projectRepository,
                            TaskRepository taskRepository) {
        this.projectRepository = projectRepository;
        this.taskRepository = taskRepository;
    }

    // Manager sees numbers for all tasks, employee sees numbers for his own tasks
    public DashboardResponse getDashboard(String username, boolean manager) {

        List<Task> tasks = manager
                ? taskRepository.findAll()
                : taskRepository.findByAssignee(username);

        long done = tasks.stream().filter(t -> "DONE".equals(t.getStatus())).count();
        long inProgress = tasks.stream().filter(t -> "IN_PROGRESS".equals(t.getStatus())).count();
        long overdue = tasks.stream().filter(TaskRules::isOverdue).count();

        return new DashboardResponse(
                projectRepository.count(),
                tasks.size(),
                done,
                tasks.size() - done,
                inProgress,
                overdue
        );
    }
}
