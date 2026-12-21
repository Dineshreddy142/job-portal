package com.jobportal.controller;

import com.jobportal.service.AiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiController {

    private final AiService aiService;

    @PostMapping("/analyze-resume")
    @PreAuthorize("hasAnyRole('JOB_SEEKER', 'RECRUITER', 'ADMIN')")
    public ResponseEntity<Map<String, Object>> analyzeResume(@RequestBody Map<String, Object> body) {
        String resumeText = (String) body.getOrDefault("resumeText", "");
        String targetRole = (String) body.getOrDefault("targetRole", "Software Engineer");
        boolean consent = Boolean.TRUE.equals(body.get("consent"));
        return ResponseEntity.ok(aiService.analyzeResume(resumeText, targetRole, consent));
    }

    @PostMapping("/generate-job-description")
    @PreAuthorize("hasAnyRole('RECRUITER', 'ADMIN')")
    public ResponseEntity<Map<String, Object>> generateJobDescription(@RequestBody Map<String, String> body) {
        return ResponseEntity.ok(aiService.generateJobDescription(
                body.get("title"), body.get("skills"), body.get("experienceLevel")));
    }

    @PostMapping("/interview-questions")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, Object>> generateInterviewQuestions(@RequestBody Map<String, String> body) {
        return ResponseEntity.ok(aiService.generateInterviewQuestions(
                body.get("roleTitle"), body.get("skills")));
    }
}
