package com.jobportal.service;

import com.jobportal.dto.UserDto;
import com.jobportal.entity.Role;
import com.jobportal.entity.User;
import com.jobportal.entity.Application;
import com.jobportal.entity.Job;
import com.jobportal.repository.ApplicationRepository;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;

    public Map<String, Object> getGlobalStats() {
        long totalUsers = userRepository.count();
        long totalRecruiters = userRepository.countByRole(Role.RECRUITER);
        List<Job> allJobs = jobRepository.findAll();
        List<Application> allApplications = applicationRepository.findAll();

        long totalJobs = allJobs.size();
        long totalApplications = allApplications.size();

        Map<Application.ApplicationStatus, Long> statusCounts = allApplications.stream()
                .collect(Collectors.groupingBy(Application::getStatus, Collectors.counting()));

        Map<Long, Long> appCountsByJobId = allApplications.stream()
                .filter(a -> a.getJob() != null && a.getJob().getId() != null)
                .collect(Collectors.groupingBy(a -> a.getJob().getId(), Collectors.counting()));

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", totalUsers);
        stats.put("totalJobs", totalJobs);
        stats.put("totalApplications", totalApplications);
        stats.put("totalRecruiters", totalRecruiters);

        // For compatibility with RecruiterOverview
        stats.put("totalJobsPosted", totalJobs);
        stats.put("totalApplicationsReceived", totalApplications);
        stats.put("activeJobs", totalJobs);
        stats.put("shortlistedCandidates", statusCounts.getOrDefault(Application.ApplicationStatus.SHORTLISTED, 0L));

        // Add status distribution
        Map<String, Long> statusDist = new HashMap<>();
        for (Application.ApplicationStatus status : Application.ApplicationStatus.values()) {
            statusDist.put(status.name(), statusCounts.getOrDefault(status, 0L));
        }
        stats.put("statusDistribution", statusDist);

        // Add applications per job (Top 10 jobs by application count)
        Map<String, Long> appsPerJob = allJobs.stream()
                .sorted((j1, j2) -> Long.compare(
                        appCountsByJobId.getOrDefault(j2.getId(), 0L),
                        appCountsByJobId.getOrDefault(j1.getId(), 0L)))
                .limit(10)
                .collect(Collectors.toMap(
                        Job::getTitle,
                        j -> appCountsByJobId.getOrDefault(j.getId(), 0L),
                        (v1, v2) -> v1,
                        HashMap::new
                ));
        stats.put("applicationsPerJob", appsPerJob);

        return stats;
    }

    public List<UserDto> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public UserDto toggleUserStatus(Long userId) {
        Objects.requireNonNull(userId, "User ID must not be null");
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setStatus(!user.isStatus());
        return mapToDto(userRepository.save(user));
    }

    @org.springframework.transaction.annotation.Transactional
    public void deleteJob(Long jobId) {
        Objects.requireNonNull(jobId, "Job ID must not be null");
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));
        applicationRepository.deleteAll(applicationRepository.findByJobId(jobId));
        jobRepository.delete(job);
    }

    private UserDto mapToDto(User user) {
        return UserDto.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole().name())
                .status(user.isStatus())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
