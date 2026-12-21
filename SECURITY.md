# Security & Operations Summary

- **Authentication:** Stateless JWT (`HS256` / 256-bit+ `JWT_SECRET` from env), BCrypt password hashing, Bucket4j rate limiting.
- **Authorization:** `@PreAuthorize` + `SecurityConfig` URL rules + `SecurityUtils` ownership checks.
- **No Hardcoded Prod Secrets:** `application-aws.properties` requires `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`, and `PUBLIC_ORIGIN` via environment variables and sets `server.error.include-stacktrace=never`.
- **Database:** Flyway migrations (`V1__init_schema.sql`, `V2__extended_features.sql`) with `ddl-auto=validate` in `application.properties` and `application-aws.properties`.
- **Rollback & Cleanup:**
  - Rollback: keep previous JAR `/opt/jobportal/backend-prev.jar` and previous `dist/` tarball; swap and `sudo systemctl restart jobportal`.
  - AWS Cleanup: delete EC2 instance, delete RDS instance `job-portal-db`, and delete unused EBS/snapshots to avoid ongoing charges.
