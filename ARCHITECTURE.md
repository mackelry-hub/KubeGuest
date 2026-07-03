# Architecture

KubeGuest is a small database-backed web application designed to make Kubernetes fundamentals visible. It uses a Next.js app for the UI and API, Prisma for database access, PostgreSQL for persistence, Docker for packaging, and Kubernetes manifests for deployment.

## System Overview

The system has two runtime services:

- `kubeguest-app`: a stateless Next.js application that renders the guestbook UI and exposes `/api/messages`.
- `kubeguest-postgres`: a PostgreSQL database with a PersistentVolumeClaim for stored messages.

The app stores no session state and can run multiple replicas. PostgreSQL is stateful and runs as one replica in this MVP.

## Request Flow

1. A user opens the guestbook in a browser.
2. In Kubernetes, Ingress routes HTTP traffic to the `kubeguest-app` Service.
3. The Service forwards traffic to a ready Next.js Pod selected by labels.
4. The UI calls `GET /api/messages` to list messages or `POST /api/messages` to create one.
5. The route handler delegates to `src/lib/message-service.ts`.
6. The service uses `src/lib/validation.ts` to normalize and validate input.
7. The service reads runtime metadata from Pod environment variables.
8. Prisma uses `DATABASE_URL` from the environment to connect to PostgreSQL.
9. PostgreSQL writes message rows to storage mounted from the PVC.

## Kubernetes Deployment Model

The manifests are intentionally raw YAML:

- `k8s/namespace.yaml` creates the isolated `kubeguest` namespace.
- `k8s/app/app-deployment.yaml` runs two app replicas with rolling updates.
- `k8s/app/app-service.yaml` exposes app Pods inside the cluster.
- `k8s/app/app-configmap.yaml` stores non-secret app configuration.
- `k8s/app/app-secret.yaml` stores the app database connection string.
- `k8s/app/app-ingress.yaml` routes browser traffic to the app Service.
- `k8s/postgres/postgres-deployment.yaml` runs PostgreSQL.
- `k8s/postgres/postgres-service.yaml` exposes PostgreSQL inside the cluster.
- `k8s/postgres/postgres-secret.yaml` stores database bootstrap credentials.
- `k8s/postgres/postgres-pvc.yaml` requests durable database storage.

The app Deployment includes readiness and liveness probes. Readiness protects users from Pods that are not ready to serve traffic. Liveness lets Kubernetes restart a container that stops responding.

## Pod, Deployment, Service, and Ingress Relationships

Ingress accepts HTTP traffic for `kubeguest.local` and forwards it to the `kubeguest-app` Service. The Service selects app Pods created by the `kubeguest-app` Deployment. The Deployment owns the desired replica count and replaces Pods during failures or rolling updates. PostgreSQL follows the same basic Deployment and Service pattern, with a PVC added for durable data.

## Service Networking

Pods are disposable and their IP addresses can change. Services provide stable names:

- The browser reaches the app through Ingress and the `kubeguest-app` Service.
- The app reaches PostgreSQL through `kubeguest-postgres`.

Inside the namespace, `kubeguest-postgres` resolves through Kubernetes DNS to the database Service. The Service then routes traffic to matching database Pods using labels.

The same routing model applies to the app. `kubeguest-app` selects healthy app Pods by label. When replicas are scaled up, each request can land on a different Pod while the Service name stays stable. KubeGuest stores the handling Pod name with each message so that routing behavior is visible.

## Database Persistence

PostgreSQL mounts a volume from `kubeguest-postgres-data`. The PVC is the important learning point: database data should outlive a Pod restart.

This MVP uses a Deployment with one PostgreSQL replica. That is fine for local education, but production PostgreSQL in Kubernetes requires a more serious model: StatefulSets or an operator, backups, restore tests, replication, failover, resource tuning, and storage monitoring.

## Environment and Configuration Model

Configuration is split by sensitivity:

- ConfigMap: `NODE_ENV`, `NEXT_TELEMETRY_DISABLED`, `APP_NAME`, `APP_VERSION`
- Secret: `DATABASE_URL`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`
- Downward API: `POD_NAME`, `POD_NAMESPACE`, `NODE_NAME`

The repository includes placeholder Secret values only. Real deployments should replace them with environment-specific secrets and should not commit live credentials.

## Failure Modes

- App Pod crashes: Kubernetes restarts it through the Deployment.
- App Pod is not ready: the readiness probe keeps it out of Service traffic.
- App replica is replaced during deploy: rolling updates keep at least one old Pod serving while the new Pod becomes ready.
- PostgreSQL Pod restarts: data remains on the PVC.
- PostgreSQL volume is lost: messages are lost unless backups exist.
- Secret is wrong: app Pods start, but database operations fail until credentials are corrected.
- Migration not run: the API fails when it tries to query a missing table.

## Scalability Considerations

The app can be scaled with:

```bash
kubectl scale --namespace kubeguest deployment/kubeguest-app --replicas=3
```

That works because app Pods are stateless and share the same database. PostgreSQL is the bottleneck and the stateful component. Scaling the database requires different tools than scaling web Pods.

The runtime panel and message badges are a small observability feature: they show which Pod handled the current runtime request and which Pod saved each message.

## Production Upgrade Path

Reasonable next steps:

- Move migrations into a Kubernetes Job.
- Use unique image tags instead of `kubeguest:local`.
- Store secrets in a cloud secret manager or External Secrets.
- Put PostgreSQL on a managed database service or a proven operator.
- Add backup and restore automation.
- Add TLS to Ingress.
- Add CI checks for tests, lint, build, image scan, and manifest validation.
- Add observability: structured logs, metrics, traces, and alerts.
