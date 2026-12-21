-- Extended tables for Companies, Contact Messages, and Audit Logs (Flyway V2)
CREATE TABLE IF NOT EXISTS companies (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    industry VARCHAR(150),
    size VARCHAR(100),
    headquarters VARCHAR(255),
    website VARCHAR(500),
    description TEXT,
    verified BIT(1) NOT NULL DEFAULT b'0',
    owner_user_id BIGINT,
    created_at DATETIME(6),
    CONSTRAINT fk_company_owner FOREIGN KEY (owner_user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS contact_messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'NEW',
    created_at DATETIME(6)
);

CREATE INDEX idx_jobs_status ON jobs(status);
CREATE INDEX idx_jobs_type ON jobs(job_type);
CREATE INDEX idx_app_status ON applications(status);
