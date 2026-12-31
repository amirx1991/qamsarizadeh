# Tasks: Shared Infrastructure, Kubernetes, Ingress & CI/CD

- [ ] T01 Create hardened non-root Dockerfiles (`cv-frontend`, `cv-backend`, `assistance`) and updated entrypoints
- [ ] T02 Update `docker-compose.yml` and `docker/nginx/nginx.conf` for monorepo local development
- [ ] T03 Create Kubernetes base manifests for `cv` and `assistance` (ServiceAccount, ConfigMap, Secret template, Deployments, Services, NetworkPolicies, Backup CronJob)
- [ ] T04 Create Kustomize overlays for `staging` and `production`
- [ ] T05 Create NGINX Ingress manifests (production & staging) with HTTPS redirect and security headers
- [ ] T06 Create cert-manager Let's Encrypt `ClusterIssuer` manifests (staging & production)
- [ ] T07 Create path-filtered GitHub Actions workflows (`cv.yml`, `assistance.yml`, `infrastructure.yml`)
- [ ] T08 Create helper scripts (`validate-manifests.py`, `backup-cv.sh`, `deploy-k8s.sh`)
- [ ] T09 Write comprehensive documentation (`README.md`, `CONTRIBUTING.md`, `docs/*.md`)
- [ ] T10 Run manifest validation and Docker build verification
