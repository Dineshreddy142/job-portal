package com.jobportal.service;

import com.jobportal.entity.Notification;
import com.jobportal.entity.Role;
import com.jobportal.entity.User;
import com.jobportal.repository.NotificationRepository;
import com.jobportal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
@Slf4j
public class SecurityService {

    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;

    private boolean isVerifiableRole(Role role) {
        return role == Role.RECRUITER || role == Role.JOB_SEEKER;
    }

    public List<User> getUnverifiedRecruiters() {
        log.info("Fetching all unverified users (Job Seekers & Recruiters)");
        return userRepository.findAll().stream()
                .filter(user -> isVerifiableRole(user.getRole()) && !user.isVerified())
                .toList();
    }

    public List<User> getVerifiedRecruiters() {
        log.info("Fetching all verified users (Job Seekers & Recruiters)");
        return userRepository.findAll().stream()
                .filter(user -> isVerifiableRole(user.getRole()) && user.isVerified())
                .toList();
    }

    @Transactional
    public void verifyRecruiter(Long userId, boolean verify) {
        log.info("Updating verification status for user ID: {} to {}", userId, verify);
        Long id = Objects.requireNonNull(userId, "User ID must not be null");
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!isVerifiableRole(user.getRole())) {
            throw new RuntimeException("Only Job Seeker and Recruiter accounts require proof verification");
        }

        user.setVerified(verify);
        userRepository.save(Objects.requireNonNull(user));

        Notification notification = Notification.builder()
                .user(user)
                .message(verify
                        ? "Your verification proof has been approved! You now have full access to apply for jobs or post openings."
                        : "Your verification status was revoked. Please upload an updated verification proof in Profile Setting.")
                .build();
        notificationRepository.save(Objects.requireNonNull(notification));
    }
}
