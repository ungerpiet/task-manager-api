# Go Task API

Eine REST-API zur Aufgabenverwaltung (Task Management), gebaut mit **Go (Gin Framework)** und **PostgreSQL**, vollständig containerisiert mit **Docker** und bereitgestellt für **Docker Compose** sowie **Kubernetes**.

## Features

- **CRUD-Operationen** für Tasks (Erstellen, Lesen, Aktualisieren, Löschen)
- **Automatische Datenbankschema-Erstellung** beim ersten Start
- **Resilientes Connection-Pooling** mit `pgxpool` für automatische Wiederverbindung bei Datenbank-Neustarts
- **Health-Check-Endpunkt (`/health`)** inklusive aktivem Datenbank-Ping für Kubernetes Readiness- und Liveness-Probes
- **Kubernetes-Deployment** mit 2 Backend-Replikaten (Self-Healing), `Secrets` für Zugangsdaten und `PersistentVolumeClaim` für dauerhafte PostgreSQL-Daten

## Voraussetzungen

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- Optional für das Kubernetes-Setup: [kubectl](https://kubernetes.io/docs/tasks/tools/) und [kind](https://kind.sigs.k8s.io/)

## Schnellstart

### Option A: Docker Compose

1. **Container bauen und starten:**
   ```bash
   docker compose up --build
   ```
2. **Anwendung aufrufen:**
   `http://localhost:8080`

### Option B: Kubernetes (lokal mit kind)

1. **Image bauen, Cluster erstellen und Image laden:**
   ```bash
   docker build -t task-backend:v1 .
   kind create cluster --name task-cluster
   kind load docker-image task-backend:v1 --name task-cluster
   ```
2. **Kubernetes-Manifeste anwenden:**
   ```bash
   kubectl apply -f k8s/
   ```
3. **Service lokal weiterleiten:**
   ```bash
   kubectl port-forward svc/backend 8080:8080
   ```
   Die Anwendung ist anschließend unter `http://localhost:8080` erreichbar.