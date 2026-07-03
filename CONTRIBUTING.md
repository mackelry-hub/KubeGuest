# Contributing

KubeGuest is designed as a focused portfolio project. Contributions should preserve clarity and keep Kubernetes concepts easy to learn.

## Local Development

```bash
cp .env.example .env
npm install
docker compose up postgres
npm run db:migrate
npm run dev
```

Open `http://localhost:3000`.

## Checks

Before opening a pull request, run:

```bash
npm run lint
npm run test
npm run build
docker build -t kubeguest:local .
```

## Guidelines

- Keep route handlers thin.
- Put business logic in `src/lib/message-service.ts`.
- Put validation in `src/lib/validation.ts`.
- Put database setup in `src/lib/db.ts`.
- Do not commit real secrets.
- Keep Kubernetes manifests readable and explicit.
- Prefer documentation that teaches the concept behind the command.
