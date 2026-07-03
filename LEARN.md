# Learn Kubernetes With KubeGuest

KubeGuest is a teaching project. The app is intentionally small so the Kubernetes pieces stay easy to see.

## What Kubernetes Is

Kubernetes is a platform for running containers. You tell it the desired state of your system, such as "run two app Pods" or "expose this group of Pods as a Service," and Kubernetes continuously works to match that state.

## Why Kubernetes Exists

Containers solve packaging, but teams still need:

- Scheduling containers onto machines
- Restarting failed workloads
- Exposing services over the network
- Rolling out new versions
- Scaling replicas
- Managing configuration
- Attaching persistent storage

Kubernetes gives these needs a consistent API.

## Pods

A Pod is the smallest deployable unit in Kubernetes. It wraps one or more containers, shared networking, and optional storage mounts.

In KubeGuest:

- App Pods run the Next.js container.
- The database Pod runs PostgreSQL.

## Deployments

A Deployment manages replicated Pods. It creates and updates ReplicaSets, replaces failed Pods, and supports rolling updates.

In KubeGuest:

- `kubeguest-app` runs two replicas.
- `kubeguest-postgres` runs one replica for local learning.

## Services

A Service gives Pods a stable name and virtual network address. Pods can be replaced, but the Service name stays the same.

In KubeGuest:

- `kubeguest-app` routes traffic to app Pods.
- `kubeguest-postgres` lets the app connect to PostgreSQL by DNS name.

## Ingress

Ingress routes HTTP traffic from outside the cluster to a Service inside the cluster.

In KubeGuest, `kubeguest.local` routes to the app Service.

## ConfigMaps

ConfigMaps store non-secret configuration. They let teams change settings without rebuilding images.

In KubeGuest, the app ConfigMap stores values such as `NODE_ENV` and `APP_NAME`.

## Secrets

Secrets store sensitive configuration such as passwords and connection strings. Kubernetes Secrets are not a full security strategy by themselves, but they keep credentials out of source code.

In KubeGuest:

- PostgreSQL credentials live in `kubeguest-postgres-secret`.
- The app database URL lives in `kubeguest-app-secret`.

The committed values are placeholders and must be changed for real deployments.

## Downward API

The Downward API lets Kubernetes expose safe Pod metadata to a container through environment variables or files.

KubeGuest uses it to set:

- `POD_NAME` from `metadata.name`
- `POD_NAMESPACE` from `metadata.namespace`
- `NODE_NAME` from `spec.nodeName`

The app also reads `APP_VERSION` from a ConfigMap. The runtime panel displays these values, and each saved guestbook message records which Pod handled the create request.

## PersistentVolumes and PVCs

Containers are disposable. Database data should not be. A PersistentVolume is the cluster storage resource, and a PersistentVolumeClaim asks for storage that can be mounted by a Pod.

In KubeGuest, PostgreSQL mounts `kubeguest-postgres-data` so messages survive Pod restarts.

## Cluster Service Communication

Inside Kubernetes, workloads talk to Services by DNS name. The app uses:

```text
kubeguest-postgres
```

That name resolves to the PostgreSQL Service in the same namespace.

Browser traffic also passes through a Service before it reaches app Pods. When the app runs multiple replicas, the Service can route each request to a different healthy Pod.

## Rolling Deployments

During a rolling update, Kubernetes starts new Pods and removes old Pods gradually. The app Deployment sets:

- `maxUnavailable: 0`
- `maxSurge: 1`

That means Kubernetes can add one extra app Pod during the update while keeping existing Pods available.

## Scaling

The app is stateless, so it can scale horizontally:

```bash
kubectl scale --namespace kubeguest deployment/kubeguest-app --replicas=3
```

More app Pods can serve more requests, all using the same PostgreSQL database.

In the UI, the "Handled by pod" badge on each message makes this visible. After scaling the app, new messages may show different Pod names.

## Why Databases Are Harder in Kubernetes

Databases are stateful. They care about:

- Durable disks
- Data consistency
- Backups
- Restore testing
- Replication
- Failover
- Upgrade order
- Storage performance

That is why many production systems use managed databases, or specialized Kubernetes operators, instead of a single hand-written database Deployment.

## How This Maps to Production Systems

KubeGuest mirrors real production patterns:

- The app is packaged as a Docker image.
- The app runs as replicated Pods.
- Services provide stable network names.
- The Downward API exposes Pod identity for debugging and learning.
- ConfigMaps and Secrets inject environment settings.
- Probes help Kubernetes route and restart workloads.
- PostgreSQL uses persistent storage.
- Ingress exposes HTTP traffic.

The production version would add stronger secret management, TLS, observability, backups, migration Jobs, image scanning, and CI/CD.
