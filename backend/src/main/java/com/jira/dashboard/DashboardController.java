package com.jira.dashboard;

import com.jira.model.DashboardResponse;
import com.jira.service.TaskRules;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin("*")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping
    public DashboardResponse getDashboard(Authentication auth) {
        return dashboardService.getDashboard(auth.getName(), TaskRules.isManager(auth));
    }
}
