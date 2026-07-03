# KubeGuest

Engineering Portfolio Series — Project 02 of 12

KubeGuest is a small educational guestbook application built to demonstrate the practical building blocks of a Kubernetes-deployed web app: a containerized Next.js service, PostgreSQL persistence, Prisma migrations, service networking, probes, configuration, secrets, and readable deployment manifests.

The project intentionally stays small. The goal is to make Kubernetes visible and teachable, not to hide it behind a large framework.

## Skills Demonstrated

- Next.js App Router with React and TypeScript
- Thin API route handlers with service-layer business logic
- Safe input validation with Zod
- Prisma schema design and PostgreSQL persistence
- Docker image creation and Docker Compose local development
- Kubernetes Namespace, Deployment, Service, ConfigMap, Secret, PVC, and Ingress
- Readiness and liveness probes
- Local cluster deployment with Minikube or kind
- Vitest unit and route tests
- Production-style documentation and decision records

## Screenshots

Screenshots can be added after the first local run:

- `docs/screenshots/guestbook-home.png`
- `docs/screenshots/learn-page.png`
- `docs/screenshots/kubernetes-workloads.png`

## Tech Stack

- Next.js App Router
- React
- TypeScript
- Prisma
- PostgreSQL
- Docker
- Docker Compose
- Kubernetes
- Vitest

## Architecture

```mermaid
flowchart LR
  User["Browser"] --> Ingress["Ingress\nkubeguest.local"]
  Ingress --> AppService["Service\nkubeguest-app"]
  AppService --> PodA["Next.js Pod"]
  AppService --> PodB["Next.js Pod"]
  PodA --> Api["/api/messages"]
  PodB --> Api
  Api --> Prisma["Prisma Client"]
  Prisma --> DbService["Service\nkubeguest-postgres"]
  DbService --> Postgres["PostgreSQL Pod"]
  Postgres --> PVC["PersistentVolumeClaim"]
  PodA --> Runtime["Downward API\npod metadata"]
  PodB --> Runtime
```

Request path:

1. The browser loads the Next.js app.
2. The app calls `/api/messages`.
3. The API route delegates to `src/lib/message-service.ts`.
4. Validation runs in `src/lib/validation.ts`.
5. Runtime metadata from the Pod environment is attached to new messages.
6. Prisma writes to PostgreSQL through `src/lib/db.ts`.
7. In Kubernetes, the app reaches PostgreSQL through the `kubeguest-postgres` Service.

## Local Setup With Docker Compose

Create a local environment file:

```bash
cp .env.example .env
```

Install dependencies:

```bash
npm install
```

Start PostgreSQL and the app with Docker Compose:

```bash
docker compose up --build
```

Open the app:

```text
http://localhost:3000
```

For local development without running the app container:

```bash
docker compose up -d postgres
npm run db:migrate
npm run dev
```

The Compose database is published on `localhost:55432` to avoid colliding with a local PostgreSQL server on the default port.

## Kubernetes Setup

This project uses raw manifests so each resource is easy to inspect.

### Minikube

```bash
minikube start
minikube addons enable ingress
eval $(minikube docker-env)
docker build -t kubeguest:local .
```

Deploy the database first:

```bash
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/postgres/
kubectl wait --namespace kubeguest --for=condition=available deployment/kubeguest-postgres --timeout=120s
```

Deploy the app:

```bash
kubectl apply -f k8s/app/
kubectl wait --namespace kubeguest --for=condition=available deployment/kubeguest-app --timeout=120s
```

Run the Prisma migration once:

```bash
kubectl exec --namespace kubeguest deployment/kubeguest-app -- npx prisma migrate deploy
```

Map the local hostname:

```bash
echo "$(minikube ip) kubeguest.local" | sudo tee -a /etc/hosts
```

Open:

```text
http://kubeguest.local
```

### kind

```bash
kind create cluster --name kubeguest
docker build -t kubeguest:local .
kind load docker-image kubeguest:local --name kubeguest
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/postgres/
kubectl apply -f k8s/app/
kubectl wait --namespace kubeguest --for=condition=available deployment/kubeguest-postgres --timeout=120s
kubectl wait --namespace kubeguest --for=condition=available deployment/kubeguest-app --timeout=120s
kubectl exec --namespace kubeguest deployment/kubeguest-app -- npx prisma migrate deploy
kubectl port-forward --namespace kubeguest service/kubeguest-app 3000:3000
```

Open:

```text
http://localhost:3000
```

## Kubernetes Resources

- `Namespace`: isolates the demo resources under `kubeguest`
- `Deployment`: runs the Next.js app and PostgreSQL workloads
- `Service`: gives app and database Pods stable cluster DNS names
- `ConfigMap`: stores non-secret app settings
- `Secret`: stores database connection details with placeholder values
- `PersistentVolumeClaim`: gives PostgreSQL durable storage
- `Ingress`: routes local HTTP traffic to the app Service
- `Readiness probe`: keeps traffic away from Pods that are not ready
- `Liveness probe`: lets Kubernetes restart stuck containers

Basic scaling:

```bash
kubectl scale --namespace kubeguest deployment/kubeguest-app --replicas=3
```

Equivalent form:

```bash
kubectl scale deployment kubeguest-app --replicas=3 -n kubeguest
```

The app can scale horizontally because it stores state in PostgreSQL. The database stays at one replica in this MVP because production database scaling needs replication, backups, failover, and stronger operational controls.

When the app has multiple replicas, Kubernetes Services route requests across healthy Pods. The runtime panel and per-message "Handled by pod" badge make that routing visible in the UI.

## API Documentation

### `GET /api/messages`

Returns the latest guestbook messages.

```json
{
  "messages": [
    {
      "id": "clx...",
      "author": "Ada Lovelace",
      "body": "Kubernetes makes the moving parts visible.",
      "handledByPod": "kubeguest-app-7d9f8c9b6f-x2abc",
      "podNamespace": "kubeguest",
      "nodeName": "minikube",
      "appVersion": "0.1.0",
      "createdAt": "2026-07-03T00:00:00.000Z"
    }
  ]
}
```

### `POST /api/messages`

Creates a guestbook message.

Request:

```json
{
  "author": "Grace Hopper",
  "body": "Clear systems beat clever systems."
}
```

Validation:

- `author` is required and must be 80 characters or fewer.
- `body` is required and must be 500 characters or fewer.

Success response:

```json
{
  "message": {
    "id": "clx...",
    "author": "Grace Hopper",
    "body": "Clear systems beat clever systems.",
    "handledByPod": "kubeguest-app-7d9f8c9b6f-x2abc",
    "podNamespace": "kubeguest",
    "nodeName": "minikube",
    "appVersion": "0.1.0",
    "createdAt": "2026-07-03T00:00:00.000Z"
  }
}
```

### `GET /api/runtime`

Returns the runtime metadata for the app instance that handled the request.

```json
{
  "runtime": {
    "podName": "kubeguest-app-7d9f8c9b6f-x2abc",
    "podNamespace": "kubeguest",
    "nodeName": "minikube",
    "appVersion": "0.1.0",
    "isKubernetes": true
  }
}
```

## Testing

Run unit and route tests:

```bash
npm run test
```

Run lint:

```bash
npm run lint
```

Run a production build:

```bash
npm run build
```

Build the Docker image:

```bash
docker build -t kubeguest:local .
```

Validate Kubernetes YAML syntax:

```bash
ruby -e 'require "yaml"; ARGV.each { |f| YAML.load_stream(File.read(f)); puts f }' k8s/**/*.yaml
```

## Folder Structure

```text
/
  README.md
  ARCHITECTURE.md
  LEARN.md
  DECISIONS.md
  CONTRIBUTING.md
  CHANGELOG.md
  LICENSE
  .env.example
  .gitignore
  Dockerfile
  docker-compose.yml
  package.json
  prisma/
    schema.prisma
    migrations/
  src/
    app/
      page.tsx
      learn/page.tsx
      api/messages/route.ts
      api/runtime/route.ts
    components/
      GuestbookForm.tsx
      GuestbookList.tsx
      KubernetesRuntimePanel.tsx
    lib/
      db.ts
      runtime.ts
      validation.ts
      message-service.ts
  k8s/
    namespace.yaml
    postgres/
    app/
```

## Roadmap

- Add screenshots after the first visual QA pass.
- Add a Kubernetes Job manifest for migrations.
- Add structured logging and request IDs.
- Add CI checks for lint, tests, build, Docker build, and YAML validation.
- Add production-ready secret management through External Secrets or a cloud secret manager.

## Lessons Learned

- Kubernetes is easiest to understand when every resource has a narrow job.
- Services make Pod replacement boring by giving workloads stable names.
- The Downward API makes Pod identity visible without hard-coding Kubernetes details into the image.
- Stateless app replicas are simple to scale; stateful databases require more care.
- Docker Compose is useful for local feedback, but Kubernetes is the real deployment model in this project.
- Raw manifests are verbose, but they are excellent teaching material for a v1 portfolio project.
