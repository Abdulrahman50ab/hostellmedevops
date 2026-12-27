# HostellMe

Verified student accommodation marketplace for out-station university students in Lahore.

This repository is the DevOps build of HostellMe. The product will be built in Next.js. The current runnable slice is a temporary three-container Compose demo: frontend, backend, and PostgreSQL.

## Run with Docker Compose

```bash
docker compose up -d --build
```

- Frontend: http://localhost:8080
- Backend health: http://localhost:5000/api/health
- Hostel list: http://localhost:5000/api/hostels

Stop the stack:

```bash
docker compose down
```

## GitHub Actions

`HostellMe Compose Pipeline` builds the images, starts the three containers, checks the frontend and hostel list, and then stops the stack.

## Stack

The planned HostellMe screens and features will be built in Next.js, with PostgreSQL, and delivered through GitHub, Docker, and Kubernetes.

## Plan

- [Project plan](docs/PLAN.md): scope, data model, screens, and build phases

## Design note

Existing screens use coral orange `#f2765a`. The written requirements mentioned a deep teal accent. This build follows the existing screens and uses coral orange.

Repository: https://github.com/Abdulrahman50ab/hostellmedevops
