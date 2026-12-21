# AWS Deployment Guide — Job Portal

## Target Architecture (Free Tier / Credit-Only)
- **Database:** Amazon RDS for MySQL (`job_portal_db` / `jobportal-db`), Single-AZ, `db.t3.micro`, 20 GiB gp3, encrypted.
- **Compute:** Amazon EC2 Ubuntu 24.04 LTS (`t2.micro` / `t3.micro`) running Nginx + Spring Boot `systemd` service.
- **Ports:**
  - `80` / `443` (Public HTTP/HTTPS via Nginx + Certbot Let's Encrypt)
  - `8080` (Localhost-only Spring Boot backend behind Nginx)
  - `3306` (Private RDS access from EC2 security group only — disable public access after local setup)

## 1. Build Artifacts Locally
```bash
# Frontend
cd frontend
npm ci
npm run build

# Backend (Java 17)
cd ../backend
./mvnw clean package
```

## 2. EC2 Server Setup (Ubuntu 24.04 LTS)
```bash
sudo apt update && sudo apt install -y openjdk-17-jre-headless nginx certbot python3-certbot-nginx
sudo useradd -r -s /bin/false jobportal || true
sudo mkdir -p /opt/jobportal /var/www/jobportal /var/log/jobportal
sudo chown -R jobportal:jobportal /opt/jobportal /var/log/jobportal
```

## 3. Systemd Service (`/etc/systemd/system/jobportal.service`)
```ini
[Unit]
Description=Job Portal Spring Boot Service
After=network.target

[Service]
User=jobportal
WorkingDirectory=/opt/jobportal
EnvironmentFile=/etc/jobportal/jobportal.env
ExecStart=/usr/bin/java -Xms256m -Xmx512m -Dspring.profiles.active=aws -jar /opt/jobportal/backend-0.0.1-SNAPSHOT.jar
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

## 4. Nginx Configuration (`/etc/nginx/sites-available/jobportal`)
```nginx
server {
    listen 80;
    server_name _;
    client_max_body_size 15M;

    root /var/www/jobportal;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:8080/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```
Enable & start:
```bash
sudo ln -sf /etc/nginx/sites-available/jobportal /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
sudo systemctl enable --now jobportal
```

## 5. Cost & Cleanup
- Keep EC2 + RDS within Free Tier (`750 hrs/month` `t2.micro`/`t3.micro` + `20 GiB` gp3) or your existing AWS credits.
- To clean up all resources and stop billing: terminate the EC2 instance and delete the RDS instance (skip final snapshot or delete snapshots).
