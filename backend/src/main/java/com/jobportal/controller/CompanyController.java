package com.jobportal.controller;

import com.jobportal.entity.Company;
import com.jobportal.entity.User;
import com.jobportal.repository.CompanyRepository;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.UserRepository;
import com.jobportal.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/companies")
@RequiredArgsConstructor
public class CompanyController {

    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final SecurityUtils securityUtils;

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getCompanies(@RequestParam(required = false) String search) {
        List<Company> companies = (search != null && !search.isBlank())
                ? companyRepository.findByNameContainingIgnoreCase(search)
                : companyRepository.findAll();

        List<Map<String, Object>> result = companies.stream().map(c -> {
            Map<String, Object> dto = new LinkedHashMap<>();
            dto.put("id", c.getId());
            dto.put("name", c.getName());
            dto.put("industry", c.getIndustry());
            dto.put("size", c.getSize());
            dto.put("headquarters", c.getHeadquarters());
            dto.put("website", c.getWebsite());
            dto.put("description", c.getDescription());
            dto.put("verified", c.isVerified());
            long openJobs = c.getOwner() != null ? jobRepository.findByRecruiterId(c.getOwner().getId()).size() : 0;
            dto.put("openJobs", openJobs);
            return dto;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('RECRUITER', 'ADMIN')")
    public ResponseEntity<Company> createOrUpdateCompany(@RequestBody Company payload, Authentication authentication) {
        Long userId = securityUtils.getAuthenticatedUserId(authentication);
        User owner = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        Company company = Company.builder()
                .name(payload.getName())
                .industry(payload.getIndustry())
                .size(payload.getSize())
                .headquarters(payload.getHeadquarters())
                .website(payload.getWebsite())
                .description(payload.getDescription())
                .verified(owner.isVerified())
                .owner(owner)
                .build();
        return ResponseEntity.ok(companyRepository.save(company));
    }
}
