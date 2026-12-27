# HostellMe

Verified student accommodation marketplace for out-station university students in Lahore.

This repository is the DevOps build of HostellMe. The product is a Next.js application with PostgreSQL. Students, owners, and staff run as separate portals. A worker handles subscription reminders and auto-downgrade.

## Run with Docker Compose

```bash
docker compose up -d --build
```

- Student portal: http://localhost:3000
- Owner portal: http://localhost:3001
- Staff portal: http://localhost:3002
- Health: http://localhost:3000/api/health
- Hostel list: http://localhost:3000/api/hostels

Demo accounts use password `HostellMe@123`.

- Student OTP phone: `03001234567`
- Owner: `owner@hostellme.local`
- Auditor: `auditor@hostellme.local`
- Admin: `admin@hostellme.local` with MFA `123456`
- Liaison: `liaison@hostellme.local`

Stop the stack:

```bash
docker compose down
```

## Kubernetes

The cluster uses five Deployments: student, owner, staff, worker, and PostgreSQL with a PersistentVolumeClaim.

```bash
minikube start --driver=docker
minikube docker-env
docker build -t hostellme:latest .
kubectl apply -f k8s/
```

- Student: NodePort 30083
- Owner: NodePort 30081
- Staff: NodePort 30082

## GitHub Actions

`HostellMe Compose Pipeline` builds the images, starts the stack, checks the portals and hostel list, and then stops the stack.

## Plan

- [Project plan](docs/PLAN.md): scope, data model, screens, and build phases

## Design note

Existing screens use coral orange `#f2765a`. The written requirements mentioned a deep teal accent. This build follows the existing screens and uses coral orange.

Repository: https://github.com/Abdulrahman50ab/hostellmedevops
