package com.jobportal.service;

import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class AiServiceUnitTest {

    private final AiService aiService = new AiService();

    @Test
    void analyzeResumeRequiresConsent() {
        assertThrows(IllegalArgumentException.class,
                () -> aiService.analyzeResume("Java Spring Boot developer", "Backend Engineer", false));
    }

    @Test
    void analyzeResumeFallbackDetectsSkillsAndReturnsAdvisoryNotice() {
        Map<String, Object> result = aiService.analyzeResume(
                "Experienced in Java, Spring Boot, React, Docker, and AWS. Contact me at user@example.com or +1-555-123-4567.",
                "Full Stack Engineer",
                true
        );

        assertEquals("deterministic-fallback", result.get("provider"));
        @SuppressWarnings("unchecked")
        List<String> skills = (List<String>) result.get("detectedSkills");
        assertTrue(skills.contains("Java"));
        assertTrue(skills.contains("Spring Boot"));
        assertTrue(result.get("advisoryNotice").toString().contains("advisory"));
    }

    @Test
    void generateJobDescriptionAndInterviewQuestionsWorkWithoutApiKey() {
        Map<String, Object> jd = aiService.generateJobDescription("Backend Engineer", "Java, MySQL", "3 years");
        assertTrue(jd.get("description").toString().contains("Backend Engineer"));

        Map<String, Object> iq = aiService.generateInterviewQuestions("Backend Engineer", "Java, MySQL");
        assertNotNull(iq.get("questions"));
    }
}
