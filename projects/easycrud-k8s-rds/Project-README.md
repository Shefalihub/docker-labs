#  EasyCRUD Deployment on Kubernetes (EKS) with Docker & AWS RDS

A production-ready, full-stack **EasyCRUD** application deployed using **Docker** (containerization), **Kubernetes on Amazon EKS** (orchestration), and **AWS RDS MySQL** (managed database) — following real-world DevOps practices end-to-end.

---

##  What is this project?

This project is a **Cloud-Native Full-Stack Deployment** on AWS.

- **"EasyCRUD"** is a full-stack web app (React + Spring Boot) that performs Create, Read, Update, Delete operations on a student database.
- **"Kubernetes (EKS)"** manages and scales the containerized app automatically in the cloud.
- **"AWS RDS"** provides a fully managed MySQL database — no manual DB server setup needed.

It is built with four main components working together:

### 1.  The Frontend: React
- **What it does:** The user-facing web interface for CRUD operations.
- **Key Files:** `frontend/Dockerfile`, `frontend-deploy.yml`, `frontend-svc.yml`
- **How it works:** Served via a Kubernetes Deployment, exposed through an AWS Load Balancer.

### 2.  The Backend: Spring Boot (Java)
- **What it does:** REST API that handles business logic and communicates with the RDS database.
- **Key Files:** `backend/Dockerfile`, `backend-pod.yaml`, `backend-svc.yaml`, `pom.xml`
- **How it works:** Packaged via Maven, containerized with Docker, and deployed as a Kubernetes Pod.

### 3. 🐳 Containerization: Docker
- **What it does:** Packages both frontend and backend into portable container images.
- **How we use it:** Images are built on the EC2 management node and pushed to Docker Hub.

### 4.  Cloud Infrastructure: AWS (EKS + RDS + EC2)
- **What it does:** Hosts the entire application in a scalable, managed cloud environment.
- **How it works:** EKS runs the containers, RDS stores the data, EC2 acts as the management/build node.

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React |
| Backend | Spring Boot (Java) |
| Containerization | Docker |
| Orchestration | Kubernetes (Amazon EKS) |
| Cloud Provider | AWS |
| Database | AWS RDS (MySQL) |
| Networking | AWS Security Groups, Load Balancer |
| Authentication | IAM Roles & Policies |
| CI/CD Concepts | Image build, push, rollout restart |

---

## 📂 Project Structure Explained

```text
EasyCrud-Kubernetes-RDS-Docker/
│
├── backend/
│   ├── src/                    # Spring Boot source code
│   ├── Dockerfile              # Backend container image definition
│   ├── pom.xml                 # Maven dependencies
│   ├── backend-pod.yaml        # Kubernetes Pod manifest
│   └── backend-svc.yaml        # Kubernetes Service manifest
│
├── frontend/
│   ├── Dockerfile              # Frontend container image definition
│   ├── frontend-deploy.yml     # Kubernetes Deployment manifest
│   ├── frontend-svc.yml        # Kubernetes Service (LoadBalancer)
│   └── .env                    # API URL pointing to backend service
│
└── README.md                   # This instruction file
```

---

## ☁️ AWS Infrastructure Setup (Console-Based)

### Step 1: Create EKS Cluster

1. Go to **AWS Console → EKS → Create cluster**
2. Set the following:
   - **Cluster name:** *(your choice)*
   - **Kubernetes version:** default
   - **Instance type:** `c7i-flex-large`
   - **Networking:** default VPC
3. **Security Group** — use the **same security group** for all of the following:
   - Cluster
   - Node group
   - EC2 instance
   - RDS

---

### Step 2: Create IAM Role for EKS Cluster

Create an IAM role manually:

- **AWS Service:** EKS
- **Use case:** EKS – Cluster
- **Policy attached:** `AmazonEKSClusterPolicy`

> Attach this role while creating the cluster.

---

### Step 3: Add Node Group to EKS Cluster

Once cluster status is **Active**:

1. Go to **Cluster → Compute → Add node group**
2. **Node group name:** *(your choice)*
3. **Instance type:** `c7i-flex-large` *(remove default `t3.micro`)*
4. Create **Node IAM Role** manually:
   - **AWS Service:** EC2
   - **Attach policies:**
     - `AmazonEC2ContainerRegistryReadOnly`
     - `AmazonEKS_CNI_Policy`
     - `AmazonEKSWorkerNodeMinimalPolicy`
     - `AmazonEKSWorkerNodePolicy`
5. **Security Group:** Same as EKS cluster

---

### Step 4: Create RDS MySQL Database

1. Go to **AWS Console → RDS → Create database**
2. Choose **Standard / Full configuration**
3. **Engine:** MySQL / MariaDB
4. Set:
   - Admin username
   - Password
   - **Database name:** `student_db`
5. **Security Group:** Same as EKS & EC2
6. Wait until database status becomes **Available** ✅

---

### Step 5: Launch EC2 Instance (Management Node)

1. Go to **EC2 → Launch instance**
2. Configure:
   - **Instance type:** `c7i-flex-large`
   - **Storage:** `20 GB` *(important for Docker & builds)*
   - **Security Group:** Same as EKS & RDS
3. Launch and connect via **SSH**

---

## 🔧 System & Tool Setup (One-Time on EC2)

```bash
sudo apt update -y
sudo apt install -y docker.io maven mysql-client
```

### Install kubectl

```bash
# Download the latest release
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"

# Download the checksum file
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl.sha256"

# Validate the binary
echo "$(cat kubectl.sha256)  kubectl" | sha256sum --check

# Install kubectl
sudo install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl
```

> **Note:** If you do not have root access, install to your local bin instead:
> ```bash
> chmod +x kubectl
> mkdir -p ~/.local/bin
> mv ./kubectl ~/.local/bin/kubectl
> ```

```bash
# Verify installation
kubectl version --client
```

### Install AWS CLI

```bash
snap install aws-cli --classic
aws configure
aws sts get-caller-identity
```

### Connect to EKS Cluster

```bash
aws eks update-kubeconfig --name kubecluster
kubectl cluster-info
kubectl get nodes
```

### Clone Project Repository

```bash
git clone <your-repo-url>
cd EasyCRUD-Updated
```

---

## ⚙️ Backend Configuration (Spring Boot + RDS)

### Navigate to Backend

```bash
cd backend
```

### Update DB Configuration

```bash
vim src/main/resources/application.properties
# Add your RDS endpoint, username, and password
```

### Build the Backend Application

```bash
# Install Maven if not already installed
apt install maven

# Build the JAR (skip tests for speed)
mvn clean package -DskipTests
```

### Build & Push Backend Docker Image

```bash
docker login
docker build -t cloudock2026/easycrud-backend:latest .
docker push cloudock2026/easycrud-backend:latest
```

### Deploy Backend to Kubernetes

```bash
kubectl apply -f backend-pod.yaml
kubectl get pods

kubectl apply -f backend-svc.yaml
kubectl get svc

# Verify — check logs for any errors
kubectl logs backend
```

### ✅ Verify RDS Connectivity (Optional but Recommended)

```bash
mysql -h database-1.c7myaymq812v.ap-south-1.rds.amazonaws.com -u admin -p
```

---

##  Frontend Configuration (React)

### Navigate to Frontend

```bash
cd ../frontend
```

### Update Environment Variables

```bash
vim .env
# Point the API URL to the backend Kubernetes service name
```

### Build & Push Frontend Docker Image

```bash
docker build -t cloudock2026/easycrud-frontend:latest .
docker push cloudock2026/easycrud-frontend:latest
```

### Deploy Frontend to Kubernetes

```bash
kubectl apply -f frontend-deploy.yml
kubectl get pods

kubectl apply -f frontend-svc.yml
kubectl get svc
```

### Restart Deployment (If Image Updated)

```bash
kubectl rollout restart deployment frontend
```

---

## 🌐 Access the Application

```bash
# Get the external LoadBalancer DNS
kubectl get svc
```

Copy the **EXTERNAL-IP** of the frontend service and open it in your browser:

```
http://<EXTERNAL-IP>:<PORT>
```

> 🎉 **EasyCRUD Application is LIVE!**

---

## 🗄️ Verify Data in Database

```bash
# Install MySQL client (if not already installed)
apt install mysql-client

# Connect to RDS
mysql -h database-1.c7myaymq812v.ap-south-1.rds.amazonaws.com -u admin -p password
```

Run the following SQL commands to inspect saved data:

```sql
show databases;
use student_db;
show tables;
select * from user;
```

---

## ✅ Features

- **Cloud-Native Architecture**: Fully containerized and orchestrated on AWS EKS
- **Managed Database**: AWS RDS handles backups, scaling, and availability
- **Zero-Downtime Deployments**: Rolling updates via `kubectl rollout restart`
- **Secure Networking**: IAM roles, security groups, and VPC isolation
- **Scalable**: Kubernetes handles pod scaling automatically
- **Production-Ready**: Load Balancer exposes the app with a public DNS endpoint
