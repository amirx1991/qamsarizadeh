# Technical Plan: Shared Infrastructure, Kubernetes, Ingress & CI/CD

## 1. Directory Layout

```text
docker/
  cv-frontend.Dockerfile
  cv-backend.Dockerfile
  assistance.Dockerfile
  cv-frontend-entrypoint.sh
  cv-backend-entrypoint.sh
  nginx.Dockerfile
  nginx/nginx.conf

infrastructure/
  kubernetes/
    base/
      cv/
        kustomization.yaml
        serviceaccount.yaml
        configmap.yaml
        secret.example.yaml
        pvc.yaml
        backend-deployment.yaml
        backend-service.yaml
        frontend-deployment.yaml
        frontend-service.yaml
        networkpolicy.yaml
        backup-cronjob.yaml
      assistance/
        kustomization.yaml
        serviceaccount.yaml
        configmap.yaml
        secret.example.yaml
        deployment.yaml
        service.yaml
        networkpolicy.yaml
    overlays/
      staging/
        kustomization.yaml
        cv/kustomization.yaml
        assistance/kustomization.yaml
      production/
        kustomization.yaml
        cv/kustomization.yaml
        assistance/kustomization.yaml
  ingress/
    kustomization.yaml
    ingress-cv-production.yaml
    ingress-assistance-production.yaml
    ingress-cv-staging.yaml
    ingress-assistance-staging.yaml
    nginx-ingress-values.yaml
  cert-manager/
    kustomization.yaml
    cluster-issuer-staging.yaml
    cluster-issuer-production.yaml

.github/
  workflows/
    cv.yml
    assistance.yml
    infrastructure.yml

scripts/
  validate-manifests.py
  backup-cv.sh
  deploy-k8s.sh
```

## 2. Key Decisions

- **Ingress Routing**:
  - `qamsarizadeh.ir`:
    - `/api/`, `/admin/`, `/static/`, `/media/` → `cv-backend-service:8000`
    - `/` → `cv-service:3000`
  - `assistance.qamsarizadeh.ir`:
    - `/` → `assistance-service:3000`
- **TLS**: cert-manager `ClusterIssuer` using HTTP-01 solver via `ingressClassName: nginx` with `cert-manager.io/cluster-issuer` annotations.
- **Non-Root Security**:
  - `cv-frontend`: UID/GID `1001` (`nextjs:nodejs`)
  - `cv-backend`: UID/GID `1001` (`django:django`)
  - `assistance`: UID/GID `1001` (`nextjs:nodejs`)
- **Rolling Updates**:
  - Stateless deployments (`cv-frontend`, `assistance`): `replicas: 2` in production, `maxUnavailable: 0`, `maxSurge: 1`.
  - Stateful SQLite deployment (`cv-backend`): `replicas: 1`, `strategy: Recreate` (to avoid RWO PVC multi-attach deadlock); documented upgrade path to Postgres for multi-replica HA.
- **Validation**: Since `kubectl`/`kustomize` are unavailable in this environment, `scripts/validate-manifests.py` validates YAML parsing, required K8s fields, security contexts, probes, resource limits, and Kustomize resource references. CI workflows run official `kustomize build` as well.
