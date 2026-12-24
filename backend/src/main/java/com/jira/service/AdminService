package com.jira.service;

import com.jira.model.MemberSummary;
import com.jira.model.Role;
import com.jira.model.Task;
import com.jira.model.TeamSummary;
import com.jira.model.User;
import com.jira.repo.ProjectRepository;
import com.jira.repo.TaskRepository;
import com.jira.repo.UserRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

@Service
public class AdminService {

    public static final String NO_TEAM = "No team";

    private final UserRepository userRepository;
    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;

    public AdminService(UserRepository userRepository,
                        TaskRepository taskRepository,
                        ProjectRepository projectRepository) {
        this.userRepository = userRepository;
        this.taskRepository = taskRepository;
        this.projectRepository = projectRepository;
    }

    // Groups all users by their team and adds task progress for every team and member
    public List<TeamSummary> getTeams() {

        List<User> users = userRepository.findAll();
        List<Task> tasks = taskRepository.findAll();

        // username -> tasks assigned to that person
        Map<String, List<Task>> tasksByUser = tasks.stream()
                .filter(t -> t.getAssignee() != null)
                .collect(Collectors.groupingBy(Task::getAssignee));

        // team name -> people in that team (team names are compared ignoring upper/lower case)
        Map<String, List<User>> usersByTeam = new TreeMap<>(String.CASE_INSENSITIVE_ORDER);
        for (User u : users) {
            String team = (u.getTeam() == null || u.getTeam().isBlank()) ? NO_TEAM : u.getTeam().trim();
            usersByTeam.computeIfAbsent(team, k -> new ArrayList<>()).add(u);
        }

        List<TeamSummary> result = new ArrayList<>();

        for (Map.Entry<String, List<User>> entry : usersByTeam.entrySet()) {

            List<MemberSummary> members = new ArrayList<>();
            long teamTotal = 0;
            long teamDone = 0;
            long teamOverdue = 0;

            for (User u : entry.getValue()) {

                List<Task> mine = tasksByUser.getOrDefault(u.getUsername(), List.of());

                long total = mine.size();
                long done = mine.stream().filter(t -> "DONE".equals(t.getStatus())).count();
                long overdue = mine.stream().filter(TaskRules::isOverdue).count();
                int percent = total == 0 ? 0 : (int) Math.round(done * 100.0 / total);

                members.add(new MemberSummary(
                        u.getId(),
                        u.getUsername(),
                        u.getFullName(),
                        u.getEmail(),
                        u.getPhone(),
                        u.getRole() == null ? "" : u.getRole().name(),
                        u.getDepartment() == null ? "" : u.getDepartment().name(),
                        u.getDesignation() == null ? "" : u.getDesignation().name(),
                        u.getReportingManager(),
                        u.getJoiningDate(),
                        u.getExperience(),
                        u.getSkills(),
                        total, done, overdue, percent));

                teamTotal += total;
                teamDone += done;
                teamOverdue += overdue;
            }

            // admins first, then managers, then employees, then by name
            members.sort(Comparator
                    .comparingInt((MemberSummary m) -> roleOrder(m.role()))
                    .thenComparing(m -> m.fullName() == null ? "" : m.fullName()));

            List<String> departments = members.stream()
                    .map(MemberSummary::department)
                    .filter(d -> d != null && !d.isBlank())
                    .distinct()
                    .sorted()
                    .toList();

            result.add(new TeamSummary(
                    entry.getKey(),
                    members.size(),
                    members.stream().filter(m -> "MANAGER".equals(m.role())).count(),
                    members.stream().filter(m -> "EMPLOYEE".equals(m.role())).count(),
                    members.stream().filter(m -> "ADMIN".equals(m.role())).count(),
                    departments,
                    teamTotal,
                    teamDone,
                    teamOverdue,
                    teamTotal == 0 ? 0 : (int) Math.round(teamDone * 100.0 / teamTotal),
                    members));
        }

        // "No team" always at the end, the others in alphabetical order
        result.sort(Comparator
                .comparing((TeamSummary t) -> NO_TEAM.equals(t.name()))
                .thenComparing(TeamSummary::name, String.CASE_INSENSITIVE_ORDER));

        return result;
    }

    // Numbers for the overview cards
    public Map<String, Object> getStats() {

        List<User> users = userRepository.findAll();
        List<Task> tasks = taskRepository.findAll();

        long teams = users.stream()
                .map(User::getTeam)
                .filter(t -> t != null && !t.isBlank())
                .map(t -> t.trim().toLowerCase())
                .distinct()
                .count();

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalUsers", users.size());
        stats.put("teams", teams);
        stats.put("admins", users.stream().filter(u -> u.getRole() == Role.ADMIN).count());
        stats.put("managers", users.stream().filter(u -> u.getRole() == Role.MANAGER).count());
        stats.put("employees", users.stream().filter(u -> u.getRole() == Role.EMPLOYEE).count());
        stats.put("projects", projectRepository.count());
        stats.put("tasks", tasks.size());
        stats.put("done", tasks.stream().filter(t -> "DONE".equals(t.getStatus())).count());
        stats.put("overdue", tasks.stream().filter(TaskRules::isOverdue).count());
        return stats;
    }

    private int roleOrder(String role) {
        return switch (role) {
            case "ADMIN" -> 0;
            case "MANAGER" -> 1;
            case "EMPLOYEE" -> 2;
            default -> 3;
        };
    }
}
