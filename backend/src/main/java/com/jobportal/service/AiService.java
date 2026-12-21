package com.jobportal.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Slf4j
public class AiService {

    @Value("${app.ai.gemini-api-key:}")
    private String geminiApiKey;

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    private static final List<String> KNOWN_SKILLS = Arrays.asList(
            "Java", "Spring Boot", "React", "TypeScript", "JavaScript", "Python",
            "MySQL", "PostgreSQL", "Docker", "Kubernetes", "AWS", "Terraform",
            "Tailwind", "Node.js", "REST", "GraphQL", "CI/CD", "Git", "Figma", "NLP"
    );

    public Map<String, Object> analyzeResume(String resumeText, String targetRole, boolean consentGranted) {
        if (!consentGranted) {
            throw new IllegalArgumentException("Explicit user consent is required before analyzing resume text.");
        }

        // Minimize personal data: strip emails and phone numbers before processing
        String sanitizedText = sanitizePii(resumeText == null ? "" : resumeText);
        List<String> detectedSkills = KNOWN_SKILLS.stream()
                .filter(skill -> sanitizedText.toLowerCase().contains(skill.toLowerCase()))
                .collect(Collectors.toList());

        if (geminiApiKey != null && !geminiApiKey.isBlank()) {
            try {
                String prompt = "Analyze this anonymized resume excerpt for the target role '"
                        + (targetRole != null ? targetRole : "Software Engineer")
                        + "'. Return concise bullet points for: 1) Key strengths, 2) Missing skills, 3) Formatting improvements.\n\n"
                        + sanitizedText.substring(0, Math.min(sanitizedText.length(), 3000));
                String aiText = callGemini(prompt);
                return Map.of(
                        "provider", "gemini",
                        "detectedSkills", detectedSkills,
                        "analysis", aiText,
                        "advisoryNotice", "AI insights are advisory only. Hiring decisions remain solely with human recruiters."
                );
            } catch (Exception e) {
                log.warn("Gemini API unavailable, falling back to deterministic analyzer: {}", e.getMessage());
            }
        }

        // Graceful deterministic fallback
        List<String> suggestions = new ArrayList<>();
        if (detectedSkills.size() < 4) {
            suggestions.add("Add a dedicated Technical Skills section highlighting frameworks, databases, and cloud tools.");
        }
        if (!sanitizedText.toLowerCase().contains("impact") && !sanitizedText.contains("%")) {
            suggestions.add("Quantify achievements with measurable metrics (e.g., latency reduced by 40%, served 10k+ users).");
        }
        suggestions.add("Ensure your summary aligns with '" + (targetRole != null && !targetRole.isBlank() ? targetRole : "your target role") + "'.");

        return Map.of(
                "provider", "deterministic-fallback",
                "detectedSkills", detectedSkills,
                "suggestions", suggestions,
                "analysis", "Detected " + detectedSkills.size() + " key technical skills. " + String.join(" ", suggestions),
                "advisoryNotice", "AI insights are advisory only. Hiring decisions remain solely with human recruiters."
        );
    }

    public Map<String, Object> generateJobDescription(String title, String skills, String experienceLevel) {
        String safeTitle = title != null && !title.isBlank() ? title : "Software Engineer";
        String safeSkills = skills != null && !skills.isBlank() ? skills : "Java, Spring Boot, React, SQL";
        String safeExp = experienceLevel != null && !experienceLevel.isBlank() ? experienceLevel : "2-5 years";

        if (geminiApiKey != null && !geminiApiKey.isBlank()) {
            try {
                String prompt = String.format(
                        "Write a concise, inclusive job description for a %s (%s experience) requiring skills: %s. Include Responsibilities and Qualifications.",
                        safeTitle, safeExp, safeSkills);
                return Map.of("provider", "gemini", "description", callGemini(prompt));
            } catch (Exception e) {
                log.warn("Gemini JD generation fallback: {}", e.getMessage());
            }
        }

        String fallback = String.format(
                "We are seeking a motivated %s (%s experience) to join our engineering team.\n\n"
                        + "Key Responsibilities:\n"
                        + "- Design, build, and maintain scalable production features using %s.\n"
                        + "- Collaborate with cross-functional product and design teams.\n"
                        + "- Write clean, well-tested code and participate in peer reviews.\n\n"
                        + "Qualifications:\n"
                        + "- %s of hands-on experience with %s.\n"
                        + "- Strong problem-solving and communication skills.",
                safeTitle, safeExp, safeSkills, safeExp, safeSkills);

        return Map.of("provider", "deterministic-fallback", "description", fallback);
    }

    public Map<String, Object> generateInterviewQuestions(String roleTitle, String skills) {
        String safeRole = roleTitle != null && !roleTitle.isBlank() ? roleTitle : "Full Stack Engineer";
        String safeSkills = skills != null && !skills.isBlank() ? skills : "Java, React, SQL";

        if (geminiApiKey != null && !geminiApiKey.isBlank()) {
            try {
                String prompt = "Generate 5 structured interview questions (technical + behavioral) for a " + safeRole + " with skills: " + safeSkills;
                return Map.of("provider", "gemini", "questionsText", callGemini(prompt));
            } catch (Exception e) {
                log.warn("Gemini interview question fallback: {}", e.getMessage());
            }
        }

        List<String> questions = Arrays.asList(
                "Walk me through a challenging production bug you resolved as a " + safeRole + ".",
                "How do you design REST APIs and database schemas for scalability and data integrity?",
                "Explain how you apply " + safeSkills + " in your day-to-day engineering workflow.",
                "How do you approach automated testing, security validation, and code reviews?",
                "Describe a time you had to balance delivery speed with long-term maintainability."
        );
        return Map.of("provider", "deterministic-fallback", "questions", questions);
    }

    private String sanitizePii(String input) {
        return input
                .replaceAll("[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}", "[REDACTED_EMAIL]")
                .replaceAll("\\+?\\d[\\d\\s().-]{7,}\\d", "[REDACTED_PHONE]");
    }

    private String callGemini(String prompt) throws Exception {
        String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + geminiApiKey;
        Map<String, Object> payload = Map.of(
                "contents", List.of(Map.of("parts", List.of(Map.of("text", prompt))))
        );
        String body = objectMapper.writeValueAsString(payload);
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .header("Content-Type", "application/json")
                .timeout(Duration.ofSeconds(15))
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build();
        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() >= 400) {
            throw new RuntimeException("Gemini HTTP " + response.statusCode());
        }
        JsonNode root = objectMapper.readTree(response.body());
        return root.path("candidates").path(0).path("content").path("parts").path(0).path("text").asText();
    }
}
