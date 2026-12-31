# Troubleshooting & Rollback

## Common Checks

```bash
# Pods, deployments & events
kubectl get pods,svc,ingress -n qamsari-cv-prod
kubectl get pods,svc,ingress -n qamsari-assistance-prod
kubectl describe pod <pod-name> -n <namespace>
kubectl logs deploy/cv-backend -n qamsari-cv-prod --tail=100
kubectl logs deploy/cv-frontend -n qamsari-cv-prod --tail=100
kubectl logs deploy/assistance -n qamsari-assistance-prod --tail=100
```

## TLS Certificate Stuck in Pending

1. Verify DNS resolves to the `ingress-nginx-controller` external IP.
2. Inspect cert-manager status:
   ```bash
   kubectl describe certificate -n qamsari-cv-prod
   kubectl get challenges -A
   ```
3. Test with `letsencrypt-staging` before switching to `letsencrypt-prod` to avoid ACME rate limits.

## Rollback a Deployment

```bash
kubectl rollout undo deployment/cv-frontend -n qamsari-cv-prod
kubectl rollout undo deployment/cv-backend -n qamsari-cv-prod
kubectl rollout undo deployment/assistance -n qamsari-assistance-prod

kubectl rollout status deployment/cv-frontend -n qamsari-cv-prod
```

## Health Endpoints

- CV Frontend: `GET https://qamsarizadeh.ir/api/health` *(Note: Ingress routes `/api/v1` to Django; add an explicit `/api/health` route to `cv-service:3000` if probing externally, or probe in-cluster.)*
- CV Backend: `GET https://qamsarizadeh.ir/api/v1/health/`
- Assistance: `GET https://assistance.qamsarizadeh.ir/api/health`
