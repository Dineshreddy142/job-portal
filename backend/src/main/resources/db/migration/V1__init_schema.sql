-- Baseline schema for Job Portal (Flyway V1)
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    position VARCHAR(255),
    resume_path VARCHAR(500),
    profile_picture VARCHAR(500),
    company_id_card VARCHAR(500),
    company_id_card_image LONGBLOB,
    is_verified BIT(1) DEFAULT b'0',
    notify_by_email BIT(1) DEFAULT b'1',
    status BIT(1) NOT NULL DEFAULT b'1',
    created_at DATETIME(6),
    reset_password_token VARCHAR(255),
    reset_password_token_expiry DATETIME(6),
    google_refresh_token VARCHAR(512)
);

CREATE TABLE IF NOT EXISTS jobs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    salary VARCHAR(255),
    location VARCHAR(255),
    skills VARCHAR(255),
    recruiter_id BIGINT NOT NULL,
    status VARCHAR(50) NOT NULL,
    job_type VARCHAR(50) NOT NULL,
    created_at DATETIME(6),
    deadline DATETIME(6),
    CONSTRAINT fk_jobs_recruiter FOREIGN KEY (recruiter_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS applications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    job_id BIGINT NOT NULL,
    status VARCHAR(50) NOT NULL,
    resume_path VARCHAR(500),
    applied_at DATETIME(6),
    notes TEXT,
    CONSTRAINT fk_app_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_app_job FOREIGN KEY (job_id) REFERENCES jobs(id)
);

CREATE TABLE IF NOT EXISTS saved_jobs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    job_id BIGINT NOT NULL,
    saved_at DATETIME(6),
    UNIQUE KEY uk_saved_user_job (user_id, job_id),
    CONSTRAINT fk_saved_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_saved_job FOREIGN KEY (job_id) REFERENCES jobs(id)
);

CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    message VARCHAR(500) NOT NULL,
    is_read BIT(1) DEFAULT b'0',
    created_at DATETIME(6),
    CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    reporter_id BIGINT NOT NULL,
    reported_job_id BIGINT,
    reported_user_id BIGINT,
    reason VARCHAR(1000) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    created_at DATETIME(6)
);
