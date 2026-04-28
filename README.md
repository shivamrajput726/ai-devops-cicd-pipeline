# DevOps CI/CD Pipeline Architecture

A production-ready DevOps template featuring a containerized Node.js microservice deployed to Kubernetes, provisioned via Terraform, and orchestrated by a GitHub Actions CI/CD pipeline.

## Key Features

- **Zero-Downtime Deployments:** Rolling updates natively handled by Kubernetes.
- **Security Configuration:** Non-root containers, explicitly dropped privileges, and read-only filesystems.
- **Resilience Engineering:** Liveness/readiness probes, strict resource limits, and Pod Disruption Budgets (PDBs).
- **Scalability:** Horizontal Pod Autoscaler (HPA) configured for dynamic metric-based scaling.
- **Automated Delivery:** GitHub Actions pipeline managing testing, building, patching, and deployment.

## Architecture Flow

```text
[ Developer Commit ] ➔ [ GitHub Actions CI/CD ]
                              ├─ Test: Node.js Suite
                              ├─ Build: Docker Image
                              └─ Push: Docker Hub ➔ [ Automated kubectl apply ]
                                                            ▼
                                                [ Kubernetes Cluster ] ◄─ [ Terraform IaC ]
                                                ├─ Ingress Controller 
                                                ├─ Service (ClusterIP)
                                                └─ Pods (HPA Scaled: 2->5)
```

## Tech Stack

- **Application:** Node.js, Express.js
- **Containerization:** Docker
- **Orchestration:** Kubernetes
- **CI/CD:** GitHub Actions
- **Infrastructure as Code:** Terraform (AWS Provider)

## Project Structure

```text
.
├── .github/workflows/    # CI/CD pipeline definition
├── app/                  # Application source, tests, and Dockerfile
├── k8s/                  # Kubernetes cluster manifest definitions
└── terraform/            # Terraform AWS infrastructure provisioning
```

## Local Setup & Deployment

### 1. Local Development

Navigate to the application directory to run the API directly:
```bash
cd app
cp .env.example .env
npm install
npm run dev
```

### 2. Standalone Docker

Test the multi-stage Docker build locally:
```bash
docker build -t nodejs-devops-app:latest ./app
docker run -d -p 3000:3000 --name devops-app --env-file ./app/.env nodejs-devops-app:latest
```

### 3. Kubernetes Infrastructure

Apply the manifests to an active cluster context (e.g., Minikube, Docker Desktop K8s, EKS):
```bash
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/service.yaml
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/hpa.yaml
```

Monitor rollout status:
```bash
kubectl get pods -n devops-demo -w
```
*(Access service locally: `kubectl port-forward svc/nodejs-devops-app 8080:80 -n devops-demo`)*

### 4. Terraform Provisioning

Deploy infrastructure to the target cloud provider:
```bash
cd terraform
terraform init
terraform apply
```

## CI/CD Workflow (`ci-cd.yml`)

The automated pipeline executes continuous delivery over three decoupled jobs:
1. **Integration:** Runs on `main` and PRs. Installs dependencies, utilizes caching, and runs the Node testing framework.
2. **Build:** Leverages Docker Buildx to validate and construct the container image layers.
3. **Deployment:** Pushes image layers strictly to Docker Hub, patches the `deployment.yaml` via dynamic hash substitution, and applies the rolling update to Kubernetes.

## API Endpoints & Observability

Standard endpoints mapped to Kubernetes telemetry requirements:
- `GET /health`: Comprehensive status check for orchestrators.
- `GET /livez`: General liveness validation indicating functional process loops.
- `GET /readyz`: General readiness indicator for zero-downtime shutdowns.

## Environment Variables

| Variable | Default Value | Description |
|---|---|---|
| `NODE_ENV` | `production` | Execution mode setting |
| `PORT` | `3000` | Port bound by the local express process |
| `LOG_LEVEL` | `info` | JSON structured log verbosity |

## Future Extensibility

- **Monitoring:** Integrate Prometheus/Grafana metric exporters.
- **Service Mesh:** Enable Istio for mTLS cluster network traffic rules.
- **GitOps Methodology:** Map cluster sync states natively via ArgoCD.
