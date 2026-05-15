# Terraform — skeleton

Placeholder cho IaC. Triển khai mục tiêu:

- **MVP**: VPS đơn (CMC Cloud / Viettel IDC), Docker Compose.
- **Production**: Kubernetes (FKE / VKS / VinCSS), RDS Postgres, ElastiCache
  Redis, S3 trong nước (CMC S3 / VNG CloudStore).

Tất cả lưu trữ trong DC Việt Nam (data residency theo
`ART-PDPD-2023-13-26`). Không có cấu hình AWS public — chỉ provider AWS
SDK-compatible host trong nước.

Sẽ thêm trong sprint infra:

- `network.tf` — VPC + subnet privately-only DB
- `rds.tf` — Postgres 16 + pg_extensions
- `s3.tf` — sources / derived / publications buckets
- `ecs.tf` — service per app
- `secrets.tf` — Vault hoặc AWS Secrets Manager compat
