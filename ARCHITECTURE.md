# Architecture — Job Portal

## System Overview
The Job Portal is a full-stack recruitment platform built with a **React + Vite + Tailwind CSS** SPA frontend and a **Spring Boot 3 (Java 17)** REST API backend backed by **Amazon RDS for MySQL 8.4** with **Flyway** schema migrations.

```mermaid
flowchart LR
    U[Browser / Mobile] -->|HTTPS 443| N[Nginx Reverse Proxy]
    N -->|Static /var/www/jobportal| R[React + Vite SPA]
    N -->|/api/* proxy| S[Spring Boot 3 :8080]
    S -->|JDBC TLS :3306| D[(Amazon RDS MySQL)]
    S -->|Optional HTTPS| G[Google Gemini / OAuth / SMTP]
```

## Security & Roles
- **Stateless JWT** (`JwtAuthFilter`) with `BCryptPasswordEncoder` and Bucket4j rate limiting (`RateLimitingFilter`).
- **4 Roles:** `JOB_SEEKER`, `RECRUITER`, `SECURITY_ADMIN`, `ADMIN`.
- **Ownership Enforcement:** `SecurityUtils` verifies authenticated user IDs on recruiter/applicant mutations.
- **AI Privacy:** `AiService` requires explicit user consent, redacts email/phone PII before external calls, and provides a deterministic fallback when `GEMINI_API_KEY` is unset.
