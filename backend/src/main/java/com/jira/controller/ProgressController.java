package com.jira.controller;

import com.jira.model.EmployeeProgress;
import com.jira.service.ProgressService;
import com.jira.service.TaskRules;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/progress")
@CrossOrigin("*")
public class ProgressController {

    private final ProgressService progressService;

    public ProgressController(ProgressService progressService) {
        this.progressService = progressService;
    }

    @GetMapping
    public List<EmployeeProgress> getProgress(Authentication auth) {
        return progressService.getProgress(auth.getName(), TaskRules.isManager(auth));
    }
}
