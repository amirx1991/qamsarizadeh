# Kubernetes, Ingress, DNS & TLS Deployment Guide

## 1. Prerequisites

- A Kubernetes cluster (v1.28+) with `kubectl` and `helm` access.
- DNS control for `qamsarizadeh.ir`.
- Container registry access (default: `ghcr.io/amirx1991/*`).

## 2. Install NGINX Ingress Controller & cert-manager

```bash
helm repo add ingress-nginx https://kubernetes.github.io/ingress-nginx
helm repo add jetstack https://charts.jetstack.io
helm repo update

helm upgrade --install ingress-nginx ingress-nginx/ingress-nginx \
  --namespace ingress-nginx --create-namespace \
  -f infrastructure/ingress/nginx-ingress-values.yaml

helm upgrade --install cert-manager jetstack/cert-manager \
  --namespace cert-manager --create-namespace \
  --set crds.enabled=true
```

Apply the Let's Encrypt ClusterIssuers (update the `email:` field first):

```bash
kubectl apply -k infrastructure/cert-manager
```

## 3. Configure DNS Records

Point the following `A` / `AAAA` (or `CNAME`) records to the external IP/hostname of the `ingress-nginx-controller` LoadBalancer Service:

| Hostname | Environment |
| --- | --- |
| `qamsarizadeh.ir` | Production |
| `www.qamsarizadeh.ir` | Production |
| `assistance.qamsarizadeh.ir` | Production |
| `staging.qamsarizadeh.ir` | Staging |
| `staging-assistance.qamsarizadeh.ir` | Staging |

## 4. Create Namespaces & Secrets (Never Commit Real Secrets)

```bash
kubectl create namespace qamsari-cv-prod --dry-run=client -o yaml | kubectl apply -f -
kubectl create namespace qamsari-assistance-prod --dry-run=client -o yaml | kubectl apply -f -
kubectl create namespace qamsari-cv-staging --dry-run=client -o yaml | kubectl apply -f -
kubectl create namespace qamsari-assistance-staging --dry-run=client -o yaml | kubectl apply -f -

# Copy and populate secret.example.yaml offline (or use ExternalSecrets / SealedSecrets):
kubectl -n qamsari-cv-prod create secret generic cv-secrets \
  --from-literal=DJANGO_SECRET_KEY='<long-random-value>' \
  --from-literal=DJANGO_SUPERUSER_USERNAME='admin' \
  --from-literal=DJANGO_SUPERUSER_PASSWORD='<strong-password>' \
  --from-literal=DJANGO_SUPERUSER_EMAIL='admin@example.com' \
  --from-literal=GITHUB_TOKEN=''

kubectl -n qamsari-assistance-prod create secret generic assistance-secrets \
  --from-literal=ASSISTANCE_ADMIN_TOKEN='<long-random-token>' \
  --from-literal=ASSISTANCE_API_UPSTREAM=''
```

## 5. Deploy Applications & Ingress

```bash
./scripts/deploy-k8s.sh all staging
./scripts/deploy-k8s.sh all production
kubectl apply -k infrastructure/ingress
```

Verify certificates and ingress:

```bash
kubectl get ingress -A
kubectl get certificate -A
```

## 6. Legacy `api.qamsarizadeh.ir` Note

If an external legacy PAIOS/assistance backend still handles LinkedIn OAuth callbacks on `api.qamsarizadeh.ir`, keep its DNS and reverse-proxy rule active until migration to `assistance.qamsarizadeh.ir` is complete.
