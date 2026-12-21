package com.jobportal.config;

import com.jobportal.entity.Application;
import com.jobportal.entity.Company;
import com.jobportal.entity.Job;
import com.jobportal.entity.Notification;
import com.jobportal.entity.Report;
import com.jobportal.entity.Role;
import com.jobportal.entity.SavedJob;
import com.jobportal.entity.User;
import com.jobportal.repository.ApplicationRepository;
import com.jobportal.repository.CompanyRepository;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.NotificationRepository;
import com.jobportal.repository.ReportRepository;
import com.jobportal.repository.SavedJobRepository;
import com.jobportal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Objects;

@Component
@org.springframework.context.annotation.Profile("!aws")
@Order(2) // Run after AdminUserSeeder
@RequiredArgsConstructor
@Slf4j
public class JobSeeder implements CommandLineRunner {

    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final ApplicationRepository applicationRepository;
    private final SavedJobRepository savedJobRepository;
    private final NotificationRepository notificationRepository;
    private final ReportRepository reportRepository;
    private final CompanyRepository companyRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.recruiter.email:recruiter@jobportal.com}")
    private String recruiterEmail;

    @Value("${app.recruiter.password:recruiter123}")
    private String recruiterPassword;

    @Value("${app.seeker.email:seeker@jobportal.com}")
    private String seekerEmail;

    @Value("${app.seeker.password:seeker123}")
    private String seekerPassword;

    private User ensureUser(String name, String email, String rawPassword, Role role,
                            boolean verified, String position) {
        return userRepository.findByEmail(email).orElseGet(() -> {
            User u = User.builder()
                    .name(name)
                    .email(email)
                    .password(passwordEncoder.encode(rawPassword))
                    .role(role)
                    .status(true)
                    .isVerified(verified)
                    .position(position)
                    .build();
            return userRepository.save(Objects.requireNonNull(u));
        });
    }

    @Override
    public void run(String... args) {
        // 1. Seed Recruiters (Verified + Pending Verification for Security Admin)
        User recruiter1 = ensureUser(
                "TechCorp Solutions", recruiterEmail, recruiterPassword, Role.RECRUITER, true,
                "Lead Technical Recruiter"
        );
        User recruiter2 = ensureUser(
                "CloudScale Systems", "hiring@cloudscale.io", recruiterPassword, Role.RECRUITER, true,
                "VP of Talent"
        );
        User pendingRecruiter = ensureUser(
                "FinPulse Labs", "talent@finpulse.com", recruiterPassword, Role.RECRUITER, false,
                "HR Manager"
        );

        // 2. Seed Job Seekers with rich profiles
        User seeker1 = ensureUser(
                "Alex Rivera", seekerEmail, seekerPassword, Role.JOB_SEEKER, true,
                "Full Stack Software Engineer"
        );
        User seeker2 = ensureUser(
                "Priya Sharma", "priya.sharma@example.com", seekerPassword, Role.JOB_SEEKER, true,
                "Senior Frontend & UI Engineer"
        );
        User seeker3 = ensureUser(
                "Marcus Chen", "marcus.chen@example.com", seekerPassword, Role.JOB_SEEKER, true,
                "Cloud & DevOps Engineer"
        );

        // 3. Seed Jobs (add rich catalog if fewer than 8 jobs exist)
        if (jobRepository.count() < 8) {
            List<Job> newJobs = Arrays.asList(
                    Job.builder()
                            .title("Senior Frontend Architect")
                            .description("Lead our frontend platform using React 18, TypeScript, Vite, and Tailwind CSS. Design reusable component libraries and mentor engineers.")
                            .salary("₹18,00,000 - ₹24,00,000 PA")
                            .location("Remote")
                            .skills("React, Tailwind, TypeScript, Redux")
                            .recruiter(recruiter1)
                            .status(Job.JobStatus.ACTIVE)
                            .jobType(Job.JobType.REMOTE)
                            .deadline(LocalDateTime.now().plusDays(30))
                            .build(),
                    Job.builder()
                            .title("Backend Engineer (Java/Spring)")
                            .description("Build resilient microservices with Java 17+, Spring Boot 3, Spring Security, and MySQL on AWS RDS.")
                            .salary("₹14,00,000 - ₹20,00,000 PA")
                            .location("Bangalore, India")
                            .skills("Java, Spring Boot, MySQL, Docker, AWS")
                            .recruiter(recruiter1)
                            .status(Job.JobStatus.ACTIVE)
                            .jobType(Job.JobType.FULL_TIME)
                            .deadline(LocalDateTime.now().plusDays(25))
                            .build(),
                    Job.builder()
                            .title("Cloud & DevOps Engineer (AWS)")
                            .description("Own our AWS infrastructure, ECS/EC2 deployments, CI/CD pipelines, and RDS database reliability.")
                            .salary("₹16,00,000 - ₹22,00,000 PA")
                            .location("Hyderabad, India")
                            .skills("AWS, Docker, Kubernetes, Terraform, CI/CD")
                            .recruiter(recruiter2)
                            .status(Job.JobStatus.ACTIVE)
                            .jobType(Job.JobType.FULL_TIME)
                            .deadline(LocalDateTime.now().plusDays(20))
                            .build(),
                    Job.builder()
                            .title("AI / Machine Learning Engineer")
                            .description("Develop candidate-job matching pipelines, NLP resume parsers, and ranking models in Python.")
                            .salary("₹20,00,000 - ₹28,00,000 PA")
                            .location("Remote")
                            .skills("Python, PyTorch, NLP, FastAPI, SQL")
                            .recruiter(recruiter2)
                            .status(Job.JobStatus.ACTIVE)
                            .jobType(Job.JobType.REMOTE)
                            .deadline(LocalDateTime.now().plusDays(35))
                            .build(),
                    Job.builder()
                            .title("Full Stack Web Developer")
                            .description("End-to-end feature delivery across React, Node.js, and relational databases in a fast-paced SaaS team.")
                            .salary("₹10,00,000 - ₹15,00,000 PA")
                            .location("Mumbai, India")
                            .skills("React, Node.js, TypeScript, MySQL, Tailwind")
                            .recruiter(recruiter1)
                            .status(Job.JobStatus.ACTIVE)
                            .jobType(Job.JobType.FULL_TIME)
                            .deadline(LocalDateTime.now().plusDays(18))
                            .build(),
                    Job.builder()
                            .title("UI/UX Product Designer")
                            .description("Craft intuitive web and mobile user journeys, interactive prototypes, and design tokens in Figma.")
                            .salary("₹90,000 - ₹1,30,000 / month")
                            .location("Remote")
                            .skills("Figma, Prototyping, Design Systems, User Research")
                            .recruiter(recruiter2)
                            .status(Job.JobStatus.ACTIVE)
                            .jobType(Job.JobType.CONTRACT)
                            .deadline(LocalDateTime.now().plusDays(22))
                            .build(),
                    Job.builder()
                            .title("QA Automation Engineer")
                            .description("Build end-to-end Playwright and JUnit test suites integrated into GitHub Actions.")
                            .salary("₹9,00,000 - ₹13,00,000 PA")
                            .location("Pune, India")
                            .skills("Playwright, Java, Selenium, JUnit, CI/CD")
                            .recruiter(recruiter1)
                            .status(Job.JobStatus.ACTIVE)
                            .jobType(Job.JobType.FULL_TIME)
                            .deadline(LocalDateTime.now().plusDays(28))
                            .build(),
                    Job.builder()
                            .title("Product Management Intern")
                            .description("Work directly with product leads on user analytics, sprint planning, and roadmap experiments.")
                            .salary("₹30,000 / month")
                            .location("Hyderabad, India")
                            .skills("Analytics, Agile, SQL, Communication")
                            .recruiter(recruiter2)
                            .status(Job.JobStatus.ACTIVE)
                            .jobType(Job.JobType.PART_TIME)
                            .deadline(LocalDateTime.now().plusDays(15))
                            .build()
            );
            jobRepository.saveAll(newJobs);
            log.info("Seeded {} jobs into database.", newJobs.size());
        }

        List<Job> allJobs = jobRepository.findAll();

        // 4. Seed Applications across statuses if none exist
        if (applicationRepository.count() == 0 && allJobs.size() >= 5) {
            List<Application> apps = Arrays.asList(
                    Application.builder()
                            .applicant(seeker1)
                            .job(allJobs.get(0))
                            .status(Application.ApplicationStatus.SHORTLISTED)
                            .notes("Interview scheduled for Friday 11:00 AM IST via Google Meet. Strong Spring Boot + React background.")
                            .build(),
                    Application.builder()
                            .applicant(seeker1)
                            .job(allJobs.get(1))
                            .status(Application.ApplicationStatus.APPLIED)
                            .notes("Application under initial technical review.")
                            .build(),
                    Application.builder()
                            .applicant(seeker2)
                            .job(allJobs.get(0))
                            .status(Application.ApplicationStatus.SHORTLISTED)
                            .notes("Portfolio reviewed — invited to System Design & UI Architecture round.")
                            .build(),
                    Application.builder()
                            .applicant(seeker2)
                            .job(allJobs.get(4))
                            .status(Application.ApplicationStatus.APPLIED)
                            .build(),
                    Application.builder()
                            .applicant(seeker3)
                            .job(allJobs.get(2))
                            .status(Application.ApplicationStatus.SHORTLISTED)
                            .notes("Strong AWS & Kubernetes experience. Technical interview confirmed.")
                            .build(),
                    Application.builder()
                            .applicant(seeker3)
                            .job(allJobs.get(3))
                            .status(Application.ApplicationStatus.REJECTED)
                            .notes("Looking for deeper PyTorch NLP production experience.")
                            .build()
            );
            applicationRepository.saveAll(apps);
            log.info("Seeded {} sample applications.", apps.size());
        }

        // 5. Seed Saved Jobs
        if (savedJobRepository.count() == 0 && allJobs.size() >= 4) {
            savedJobRepository.saveAll(Arrays.asList(
                    SavedJob.builder().user(seeker1).job(allJobs.get(2)).build(),
                    SavedJob.builder().user(seeker1).job(allJobs.get(3)).build(),
                    SavedJob.builder().user(seeker2).job(allJobs.get(1)).build()
            ));
        }

        // 6. Seed Notifications
        if (notificationRepository.count() == 0) {
            notificationRepository.saveAll(Arrays.asList(
                    Notification.builder()
                            .user(seeker1)
                            .message("Congratulations! You have been SHORTLISTED for " + allJobs.get(0).getTitle() + ".")
                            .isRead(false)
                            .build(),
                    Notification.builder()
                            .user(seeker1)
                            .message("Your application for " + allJobs.get(1).getTitle() + " was received.")
                            .isRead(true)
                            .build(),
                    Notification.builder()
                            .user(recruiter1)
                            .message("New applicant Alex Rivera applied for " + allJobs.get(0).getTitle() + ".")
                            .isRead(false)
                            .build()
            ));
        }

        // 7. Seed Reports for Admin & Security Review
        if (reportRepository.count() == 0 && !allJobs.isEmpty()) {
            Report r1 = new Report();
            r1.setReporterId(seeker2.getId());
            r1.setReportedJobId(allJobs.get(0).getId());
            r1.setReason("Salary range formatting verification requested by candidate.");
            r1.setStatus("PENDING");

            Report r2 = new Report();
            r2.setReporterId(seeker3.getId());
            r2.setReportedUserId(pendingRecruiter.getId());
            r2.setReason("Verify corporate domain & company ID card for FinPulse Labs.");
            r2.setStatus("REVIEWED");

            reportRepository.saveAll(Arrays.asList(r1, r2));
        }

        // 8. Seed Companies
        if (companyRepository.count() == 0) {
            companyRepository.saveAll(Arrays.asList(
                    Company.builder()
                            .name("TechCorp Solutions")
                            .industry("Enterprise Software")
                            .size("500-1000 employees")
                            .headquarters("Bangalore, India")
                            .website("https://techcorp.example.com")
                            .description("Enterprise engineering teams building next-generation hiring and cloud platforms.")
                            .verified(true)
                            .owner(recruiter1)
                            .build(),
                    Company.builder()
                            .name("CloudScale Systems")
                            .industry("Cloud Infrastructure")
                            .size("200-500 employees")
                            .headquarters("Hyderabad, India")
                            .website("https://cloudscale.example.com")
                            .description("High-growth cloud infrastructure company scaling distributed systems globally.")
                            .verified(true)
                            .owner(recruiter2)
                            .build(),
                    Company.builder()
                            .name("FinPulse Labs")
                            .industry("FinTech")
                            .size("50-200 employees")
                            .headquarters("Mumbai, India")
                            .website("https://finpulse.example.com")
                            .description("Digital payments and wealth-tech startup awaiting company ID verification.")
                            .verified(false)
                            .owner(pendingRecruiter)
                            .build()
            ));
        }
    }
}
