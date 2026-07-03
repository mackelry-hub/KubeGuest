# Decisions

This file records the main design decisions for KubeGuest.

## Why Kubernetes

Kubernetes is the central learning target of this portfolio project. A guestbook app is small enough to understand quickly but still needs the core primitives: Deployments, Services, ConfigMaps, Secrets, probes, Ingress, and persistent storage.

## Why PostgreSQL

PostgreSQL is a production-grade relational database and a familiar choice for application persistence. It makes the storage lesson real: app Pods can be disposable, but database data needs durability.

## Why Prisma

Prisma keeps database access readable and type-aware. It also gives the project a clear migration workflow, which is useful when teaching how application schema changes reach a running environment.

## Why Docker Compose Still Exists

Docker Compose is included for fast local feedback. It is not the primary deployment model. It lets someone run the app and database without first setting up a Kubernetes cluster.

## Why Raw Manifests Instead of Helm for v1

Raw manifests are more verbose, but they make the learning surface explicit. For a first version, seeing every Deployment, Service, ConfigMap, Secret, PVC, and Ingress is more valuable than hiding details behind Helm templates.

## Why This Project Intentionally Stays Small

The app is a portfolio MVP. Its purpose is to teach Kubernetes clearly, not to become a full social product. Keeping the app small leaves room to focus on infrastructure fundamentals, documentation, and clean boundaries.

## Why Runtime Metadata Is Shown in the UI

Kubernetes routing can feel invisible in a small demo. Showing the current Pod, namespace, node, and app version makes the cluster concrete for reviewers. Saving the handling Pod with each message demonstrates that a Service can route different write requests to different healthy replicas without changing the public app URL.

## Tradeoffs

- The PostgreSQL manifest is educational, not a production database architecture.
- Secrets contain placeholders and need replacement in real environments.
- Migrations are run manually in Kubernetes for v1.
- The Docker image favors clarity over minimum size.
- Raw manifests repeat labels and metadata that Helm or Kustomize could centralize later.
- Runtime metadata is educational observability, not a replacement for real tracing or metrics.

## Future Improvements

- Add a Kubernetes Job for Prisma migrations.
- Add Kustomize overlays for local and production environments.
- Add TLS and a real ingress controller configuration.
- Add CI/CD with image publishing.
- Add backup and restore documentation.
- Move PostgreSQL to a managed service or database operator for production.
