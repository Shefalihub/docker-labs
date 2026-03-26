🛠️ Troubleshooting Guide — EasyCRUD on Kubernetes (EKS)
A step-by-step breakdown of every issue encountered during the Kubernetes CRUD project build, including root causes and exactly how each one was resolved.
Note: Some of these were not errors initially — they were configuration mismatches that required careful debugging to identify and fix.

## Issues Index
#	Issue	Status
1	ErrImagePull / ImagePullBackOff	✅ Resolved
2	CrashLoopBackOff After Backend Build	✅ Resolved
3	Backend Container Port Mismatch	✅ Resolved
4	[Spring Boot BeanCreationException (JPA/Hibernate)](#4-spring-boot-beancreationexception-jpahib ernate-error)	✅ Resolved
5	MariaDB JDBC Driver Missing	✅ Resolved
6	Pod Recreation After Fixes	✅ Resolved
7	Frontend Issues	✅ Resolved
1.  ErrImagePull / ImagePullBackOff
# Issue
Kubernetes was unable to pull the Docker image when deploying the backend Pod.
# Root Cause
* Kubernetes could not find or access the specified Docker image
* The Docker image was either not built correctly or not pushed to the registry
* There was a port mismatch between the Dockerfile and the Pod configuration
✅ Fix
1. Verified the Dockerfile and ensured the image was built properly
2. Ensured the correct port was exposed in the Dockerfile
3. Rebuilt the Docker image after making corrections:
docker build -t cloudock2026/easycrud-backend:latest .
docker push cloudock2026/easycrud-backend:latest
1. Switched to a multi-stage Dockerfile as a best practice
💡 Why Multi-Stage Dockerfile?
Benefit	Description
✅ Smaller image size	Only the runtime layer is included in the final image
✅ Separation of concerns	Build stage and runtime stage are clearly isolated
✅ Easier to maintain	Each stage has a single responsibility
✅ More secure	Build tools and source code don't ship in the final image
2. CrashLoopBackOff After Backend Build
# Issue
After deploying the backend, the Pod entered a CrashLoopBackOff state.
# What CrashLoopBackOff Means
Container starts
    ↓
Application crashes immediately
    ↓
Kubernetes restarts the container
    ↓
Crash happens again
    ↓
Cycle repeats continuously ♻️
In short: the application is crashing at startup and Kubernetes keeps trying to revive it.
✅ Fix
Diagnosed the root cause by checking Pod logs:
kubectl logs backend
This revealed the specific startup error — see Issues 3, [4](#4-spring-boot-beancreationexception-jpahib ernate-error), and 5 below for the full fix chain.

3.  Backend Container Port Mismatch
# Issue
The backend Pod was crashing due to a port configuration mismatch between the Dockerfile and the Kubernetes manifest.
3 Root Cause
File	Port Configured
Dockerfile	8080
backend-pod.yaml	80 ❌
Spring Boot server	8080
✅ Fix
Updated backend-pod.yaml — changed containerPort from 80 to 8080:
# backend-pod.yaml
containers:
  - name: backend
    image: cloudock2026/easycrud-backend:latest
    ports:
      - containerPort: 8080   # ✅ Changed from 80 to 8080
# Port Consistency Rule
Always ensure these three match:
Dockerfile  →  EXPOSE 8080
Spring Boot →  server.port=8080
Pod YAML    →  containerPort: 8080

4.  Spring Boot BeanCreationException (JPA / Hibernate Error)
# Issue
The backend application failed to start with the following error in the logs:
ConfigServletWebServerApplicationContext : Exception encountered during context initialization
org.springframework.beans.factory.BeanCreationException:
Error creating bean with name 'entityManagerFactory'
# Root Cause
Required Spring Boot dependencies were missing from pom.xml. Without them, the JPA/Hibernate context could not initialize, causing the application to crash at startup.
✅ Fix
Added the following dependencies to pom.xml:
<!-- REST API support -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-web</artifactId>
</dependency>

<!-- JPA / Hibernate for CRUD operations -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-jpa</artifactId>
</dependency>

<!-- MariaDB JDBC Driver -->
<dependency>
    <groupId>org.mariadb.jdbc</groupId>
    <artifactId>mariadb-java-client</artifactId>
</dependency>

<!-- Testing -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-test</artifactId>
    <scope>test</scope>
</dependency>

<!-- Lombok (reduces boilerplate code) -->
<dependency>
    <groupId>org.projectlombok</groupId>
    <artifactId>lombok</artifactId>
    <optional>true</optional>
</dependency>
After adding dependencies, rebuilt the backend image:
mvn clean package -DskipTests
docker build -t cloudock2026/easycrud-backend:latest .
docker push cloudock2026/easycrud-backend:latest

5.  MariaDB JDBC Driver Missing
#  Issue
The backend Pod was crashing because the MariaDB JDBC driver was absent from the Docker image, preventing the application from connecting to AWS RDS.
# Root Cause
The mariadb-java-client dependency was not declared in pom.xml, so Maven did not include it in the JAR — meaning the Docker image had no database driver at runtime.
✅ Fix
1. Added the MariaDB dependency in pom.xml (see Issue 4 above)
2. Rebuilt the backend Docker image:
mvn clean package -DskipTests
docker build -t cloudock2026/easycrud-backend:latest .
docker push cloudock2026/easycrud-backend:latest
1. Deleted the existing Pod and redeployed:
kubectl delete pod backend
kubectl apply -f backend-pod.yaml

6.  Pod Recreation After Fixes
# Issue
After making configuration or code changes, the running Pod did not reflect the updates.
# Root Cause
Kubernetes Pods are immutable. Once created, their configuration cannot be changed in place. You must delete and recreate them to apply any changes.
✅ Fix
# Delete the existing Pod
kubectl delete pod backend

# Recreate with updated configuration
kubectl apply -f backend-pod.yaml

# Verify the new Pod is running
kubectl get pods
kubectl logs backend
💡 Best Practice — Use Deployments Instead of Pods
Standalone Pods require manual deletion and recreation every time. Deployments handle this automatically.
Feature	Standalone Pod	Deployment
Auto-restart on crash	❌	✅
Rolling updates	❌	✅
Easy scaling	❌	✅
Rollback support	❌	✅
# With a Deployment, just restart to pick up new image
kubectl rollout restart deployment backend

7.  Frontend Issues
# Issue
The frontend Pod was not starting or the application was not accessible after deployment.
# Root Cause
Configuration mismatches across frontend files — incorrect ports, wrong image names, or broken service mappings.
✅ Fix
1. Verified every frontend configuration file:
    * Dockerfile — correct port exposed
    * .env — API URL pointing to the correct backend Kubernetes service name
    * frontend-deploy.yml — correct image name and container port
    * frontend-svc.yml — correct port and target port
2. Deleted the existing frontend container before rebuilding:
docker rmi cloudock2026/easycrud-frontend:latest
1. Rebuilt and pushed the frontend Docker image:
docker build -t cloudock2026/easycrud-frontend:latest .
docker push cloudock2026/easycrud-frontend:latest
1. Reapplied Kubernetes manifests:
kubectl apply -f frontend-deploy.yml
kubectl apply -f frontend-svc.yml

# Verify
kubectl get pods
kubectl get svc
✅ After these steps — frontend Pod started successfully, services were created, and the application was accessible via the LoadBalancer DNS.

✅ Key Best Practices Learned
Practice	Why It Matters
🗑️ Always delete existing containers/images before rebuilding	Prevents stale layers from causing unexpected behavior
🔨 Always rebuild Docker images after code or dependency changes	Ensures the latest code is packaged in the image
📦 Use multi-stage Dockerfiles	Smaller, cleaner, more secure images
🚀 Prefer Deployments over standalone Pods	Auto-restart, rolling updates, and scaling out of the box
📋 Always check logs when Pods crash	kubectl logs <pod> is your first debugging tool
🔌 Ensure port consistency everywhere	Dockerfile → Application config → Kubernetes YAML must all match
🔎 Quick Debug Commands Reference
# Check Pod status
kubectl get pods

# View Pod logs (most useful for crash debugging)
kubectl logs <pod-name>

# Describe Pod (shows events and errors)
kubectl describe pod <pod-name>

# Check all services
kubectl get svc

# Delete and recreate a Pod
kubectl delete pod <pod-name>
kubectl apply -f <pod-yaml>

# Restart a Deployment (picks up new image)
kubectl rollout restart deployment <deployment-name>

# Check rollout status
kubectl rollout status deployment <deployment-name>
