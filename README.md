# Dockerized Node.js Application with Kubernetes, CI/CD, and Terraform for AWS

This repository is a production-oriented DevOps starter for a small Node.js service. It includes:

- A containerized Express.js API
- Kubernetes manifests with rollout and availability safeguards
- A GitHub Actions CI/CD pipeline
- Terraform for AWS deployment on private EC2 instances behind an Application Load Balancer

## Architecture Overview

- **Application**: Express.js API with `/health`, `/livez`, and `/readyz`, request IDs, JSON logging, graceful shutdown, and security headers.
- **Containerization**: Docker image built on `node:20-alpine` with a container health check.
- **Kubernetes**: Namespace, ConfigMap, Deployment, Service, Ingress, HPA, and PodDisruptionBudget.
- **CI/CD**: GitHub Actions pipeline for test, Docker build validation, Docker Hub push, and Kubernetes rollout.
- **AWS IaC**: Terraform for VPC, public and private subnets, NAT gateway, ALB, IAM instance profile, launch template, and Auto Scaling.

## Project Structure

```text
.
|-- .github/
|   `-- workflows/
|       `-- ci-cd.yml
|-- app/
|   |-- .dockerignore
|   |-- .env.example
|   |-- .npmrc
|   |-- Dockerfile
|   |-- healthcheck.js
|   |-- package-lock.json
|   |-- package.json
|   |-- src/
|   |   |-- app.js
|   |   |-- config.js
|   |   |-- logger.js
|   |   |-- runtime-state.js
|   |   `-- server.js
|   `-- tests/
|       `-- health.test.js
|-- k8s/
|   |-- configmap.yaml
|   |-- deployment.yaml
|   |-- hpa.yaml
|   |-- ingress.yaml
|   |-- namespace.yaml
|   |-- pdb.yaml
|   `-- service.yaml
|-- terraform/
|   |-- main.tf
|   |-- outputs.tf
|   |-- terraform.tfvars.example
|   |-- user_data.sh.tftpl
|   |-- variables.tf
|   `-- versions.tf
|-- .gitignore
`-- README.md
```

## Prerequisites

- Node.js 20 or newer
- Docker
- Docker Hub account
- Kubernetes cluster and `kubectl`
- Terraform 1.6 or newer
- AWS credentials configured for Terraform
- GitHub repository with Actions enabled

## Local Setup

1. Create a local environment file:

   ```bash
   cp app/.env.example app/.env
   ```

2. Install dependencies:

   ```bash
   cd app
   npm install --no-audit --no-fund
   ```

3. Start the application:

   ```bash
   npm run dev
   ```

4. Verify the endpoints:

   ```bash
   curl http://localhost:3000/health
   curl http://localhost:3000/livez
   curl http://localhost:3000/readyz
   ```

## Available Commands

Run these from `app/`:

```bash
npm install --no-audit --no-fund
npm test
npm start
npm run dev
```

## Application Behavior

- `/health`: general health with readiness status
- `/livez`: liveness probe endpoint
- `/readyz`: readiness probe endpoint
- Request IDs are generated automatically and returned in the `x-request-id` response header
- Logs are emitted as structured JSON for centralized logging systems

## Docker Usage

Build the image:

```bash
docker build -t <dockerhub-username>/nodejs-devops-app:latest ./app
```

Run the container:

```bash
docker run -p 3000:3000 --env-file app/.env <dockerhub-username>/nodejs-devops-app:latest
```

## Kubernetes Deployment

The Kubernetes deployment uses image placeholders:

- `${DOCKERHUB_USERNAME}`
- `${IMAGE_TAG}`

Render and deploy manually:

```bash
export DOCKERHUB_USERNAME=<dockerhub-username>
export IMAGE_TAG=latest
envsubst < k8s/deployment.yaml > k8s/deployment.rendered.yaml
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/service.yaml
kubectl apply -f k8s/deployment.rendered.yaml
kubectl apply -f k8s/ingress.yaml
kubectl apply -f k8s/hpa.yaml
kubectl apply -f k8s/pdb.yaml
kubectl rollout status deployment/nodejs-devops-app -n devops-demo
```

### Kubernetes Hardening Included

- RollingUpdate strategy with `maxUnavailable: 0`
- Separate liveness, readiness, and startup probes
- Pod anti-affinity and topology spread hints
- Resource requests and limits
- PodDisruptionBudget
- Read-only root filesystem with ephemeral `/tmp`
- Graceful termination window

## GitHub Actions CI/CD Pipeline

The workflow in `.github/workflows/ci-cd.yml` does the following:

1. Installs Node.js dependencies with `npm ci`.
2. Runs the application smoke tests.
3. Builds the Docker image on both pull requests and pushes.
4. Pushes the image to Docker Hub only from `main`.
5. Renders and deploys Kubernetes manifests only from `main`.
6. Waits for a successful rollout.

### Required GitHub Secrets

- `DOCKERHUB_USERNAME`
- `DOCKERHUB_TOKEN`
- `KUBE_CONFIG_DATA`

Example kubeconfig encoding command:

```bash
base64 -w 0 ~/.kube/config
```

## Terraform Deployment to AWS

The Terraform stack provisions:

- A VPC with two public subnets and two private subnets
- An internet gateway and a single NAT gateway
- An internet-facing Application Load Balancer
- Private EC2 instances in an Auto Scaling group
- IAM instance profile with AWS Systems Manager access
- Optional HTTPS support through ACM
- EC2 bootstrap automation that installs Docker and runs the app through systemd

### Terraform Files

- `terraform/versions.tf`: provider and version constraints
- `terraform/variables.tf`: input variables
- `terraform/main.tf`: networking, security, load balancer, IAM, and compute
- `terraform/user_data.sh.tftpl`: EC2 bootstrap logic
- `terraform/outputs.tf`: deployment outputs
- `terraform/terraform.tfvars.example`: example variable values

### Deploy with Terraform

1. Copy the example variables:

   ```bash
   cp terraform/terraform.tfvars.example terraform/terraform.tfvars
   ```

2. Update at least these values:

   - `dockerhub_username`
   - `image_tag`
   - `acm_certificate_arn` if HTTPS is required
   - `key_name` and `ssh_ingress_cidrs` only if SSH is intentionally required

3. Run Terraform:

   ```bash
   cd terraform
   terraform init
   terraform plan
   terraform apply
   ```

4. Retrieve the application URL:

   ```bash
   terraform output application_url
   ```

### Terraform Notes

- EC2 instances live in private subnets by default.
- Session Manager is the preferred access path for operations.
- The single NAT gateway is cost-conscious but not fully multi-AZ resilient.
- The Docker image must already exist in Docker Hub before `terraform apply`.

## Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | Application listening port |
| `NODE_ENV` | `production` | Runtime environment |
| `LOG_LEVEL` | `info` | Minimum log level |
| `APP_VERSION` | `1.0.0` | Version returned by health endpoints |
| `TRUST_PROXY` | `false` | Enables proxy awareness behind ingress or ALB |
| `SHUTDOWN_TIMEOUT_MS` | `10000` | Graceful shutdown timeout |
| `REQUEST_TIMEOUT_MS` | `15000` | HTTP request timeout |
| `KEEP_ALIVE_TIMEOUT_MS` | `5000` | HTTP keep-alive timeout |
| `HEADERS_TIMEOUT_MS` | `16000` | HTTP headers timeout |

## Scaling

Kubernetes manual scaling:

```bash
kubectl scale deployment/nodejs-devops-app --replicas=4 -n devops-demo
```

Kubernetes autoscaling:

- Min replicas: `2`
- Max replicas: `5`
- CPU target: `70%`
- Memory target: `75%`

AWS autoscaling:

- Min instances: controlled by `min_size`
- Desired instances: controlled by `desired_capacity`
- Max instances: controlled by `max_size`
- Target tracking policy: average CPU at `60%`

## Deployment Flow Summary

### Kubernetes Path

1. Push code to `main`.
2. GitHub Actions runs tests.
3. The Docker image is built and pushed to Docker Hub.
4. The deployment manifest is rendered with the image tag.
5. Kubernetes rolls out the new version.

### AWS Path

1. Build and push the Docker image to Docker Hub.
2. Update `terraform.tfvars` with the image tag.
3. Run `terraform apply`.
4. Terraform provisions the infrastructure.
5. EC2 user data installs Docker and launches the container automatically.

## Operational Notes

- Update `k8s/ingress.yaml` with a real hostname before public use.
- Add `imagePullSecrets` if your cluster pulls from a private registry.
- Attach an ACM certificate to the Terraform stack for HTTPS.
- For higher resilience on AWS, consider one NAT gateway per availability zone.
