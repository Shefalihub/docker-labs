## Deploying Web Application with Nginx & MySQL — 3-Tier Docker Compose Project
A fully containerized Web Application built with Nginx + Django + MySQL, orchestrated using Docker Compose — demonstrating real-world multi-tier architecture, reverse proxying, internal networking, and persistent storage.

## What is this project?
This project is a 3-Tier Containerized Web Application running entirely via Docker Compose.

"3-Tier" means the app is split into three independent layers — Frontend (React), Backend (Django), and Database (MySQL) — each running in its own container.
"Docker Compose" wires all three containers together with a single command, handling networking, volumes, and startup order automatically.

It is built with four components working together:
### 1.  Frontend: React
- **What it does:** Renders the Notes UI that users interact with in the browser.
- **Key Folder:** `mynotes/`
- **How it works:** Built into static files served through Django or Nginx.

### 2. Backend: Django
- **What it does:** Handles all API logic, CRUD operations for notes, and database communication.
- **Key Folder:** `notesapp/`
- **How it works:** Runs on port `8000` inside its container, receives traffic forwarded by Nginx.

### 3. Database: MySQL
- **What it does:** Persistently stores all notes data.
- **How it works:** Runs in its own container, connected to Django via the custom Docker network using the service name as a hostname.

### 4. Reverse Proxy: Nginx
- **What it does:** Acts as the entry point — receives all incoming traffic and forwards it to the Django backend.
- **Key Folder:** `nginx/`
- **How it works:** Listens on port `80` and proxies requests to `http://django:8000`.

---

##  Project Architecture

| Layer | Technology | Description |
|---|---|---|
| Frontend | React | User interface |
| Backend | Django | API and business logic |
| Database | MySQL | Persistent data storage |
| Reverse Proxy | Nginx | Routes traffic to Django backend |

> All containers communicate internally using a **custom Docker bridge network** — no external networking required between services.

---

##  Project Structure Explained

```text
django-notes-app/
│
├── api/                  # API-related backend code
├── mynotes/              # Frontend React application
├── nginx/                # Nginx configuration folder
│   └── default.conf      # Reverse proxy config
├── notesapp/             # Django backend application
│   └── settings.py       # Django settings (DB config, etc.)
├── staticfiles/          # Static output (React build / Django static files)
│
├── .env                  # Environment variables (DB credentials, host)
├── .gitignore            # Git ignore list
├── Dockerfile            # Dockerfile for Django app
├── docker-compose.yml    # Orchestrates all 3 services
├── Jenkinsfile           # CI/CD pipeline config (Jenkins)
├── manage.py             # Django project management script
├── requirements.txt      # Python dependencies
└── README.md             # This instruction file
```

---

## ✅ Prerequisites

Before running this project, make sure you have:

- **Docker**
- **Docker Compose**
- **Linux / macOS / Windows** *(WSL recommended for Windows users)*

---

## 🚀 How to Run (Step-by-Step)

### Step 1: Clone the Repository

```bash
git clone https://github.com/LondheShubham153/django-notes-app.git
cd django-notes-app
```

### Step 2: Install Docker & Update System

```bash
sudo apt-get update
sudo apt-get install docker docker-compose -y
```

### Step 3: Create Custom Docker Network

```bash
docker network create notesapp -d bridge
```

> This network allows **Nginx**, **Django**, and **MySQL** to communicate internally using service names as hostnames.

### Step 4: Create External Docker Volume (MySQL)

```bash
docker volume create mysql-data
```

> This volume ensures **database data persists** even if the MySQL container is stopped or recreated.

### Step 5: Configure Environment Variables

Create or update the `.env` file in the project root:

```env
DB_NAME=notesdb
DB_USER=root
DB_PASSWORD=root
DB_HOST=mysql
DB_PORT=3306
```

> ⚠️ **Important:** `DB_HOST` must exactly match the MySQL **service name** defined in `docker-compose.yml`.

### Step 6: Build & Run All Services

```bash
docker-compose up --build -d
```

>  `--build` is required whenever `Dockerfile` or configuration files change — Docker may otherwise use a cached image.

---

##  Nginx Reverse Proxy Configuration

**File Path:** `nginx/default.conf`

```nginx
server {
    listen 80;

    location / {
        proxy_pass http://django:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

Here:
- Nginx listens on port `80` and forwards all traffic to the Django container
- `django` is the **Docker service name** — not `localhost`

📖 Reference: [Nginx Beginner's Guide](https://nginx.org/en/docs/beginners_guide.html)

---

##  Health Checks

Health checks ensure services are fully ready before dependent containers start — preventing race condition crashes.

**Example for Django in `docker-compose.yml`:**

```yaml
healthcheck:
  test: ["CMD-SHELL", "curl -f http://localhost:8000/admin || exit 1"]
  interval: 30s
  timeout: 10s
  retries: 5
```

This guarantees:
- Django is fully up before Nginx starts routing traffic
- MySQL is ready before Django attempts a DB connection

---

## 🗄️ Django Database Configuration

Ensure `notesapp/settings.py` reads from environment variables:

```python
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.mysql',
        'NAME': os.getenv('DB_NAME'),
        'USER': os.getenv('DB_USER'),
        'PASSWORD': os.getenv('DB_PASSWORD'),
        'HOST': os.getenv('DB_HOST'),
        'PORT': os.getenv('DB_PORT'),
    }
}
```

---

## 🐛 Common Errors & Fixes

### ❌ `service django depends on undefined service mysql`

**Cause:** Incorrect service name used in `depends_on`

**Fix:** Ensure the MySQL service is named exactly `mysql` in `docker-compose.yml`:

```yaml
services:
  mysql:        # ✅ Must match this exactly

depends_on:
  - mysql       # ✅ Reference must match service name
```

---

### ❌ `Unknown host 'db'` / `Unknown host 'mysql'`

**Cause:** Services are not connected to the same Docker network

**Fix:** Attach all services to the custom network in `docker-compose.yml`:

```yaml
networks:
  - notesapp
```

---

### ❌ Changes Not Reflected After Update

**Cause:** Docker Compose is using a cached image

**Fix:**

```bash
docker-compose down
docker-compose up --build -d
```

---

### ❌ `Container name already in use`

**Fix:**

```bash
docker ps -a
docker stop <container_id>
docker rm <container_id>
```

---

### ❌ `Port already allocated`

**Cause:** Another container or service is already using the same port

**Fix:**
- Use a different port mapping in `docker-compose.yml`, **OR**
- Stop and remove the conflicting container

---

### ❌ MySQL container not running / Volume not mounting

**Cause:** Incorrect volume path — missing `./` prefix

**Fix:**

```yaml
volumes:
  - mysql-data:/var/lib/mysql    # ✅ Named volume — correct
```

---

### ❌ Django cannot connect to MySQL

**Fix Checklist:**

1. Verify `DB_HOST` in `.env` matches the MySQL service name in `docker-compose.yml`
2. Confirm `settings.py` is reading from environment variables *(see DB config section above)*
3. Rebuild all containers:

```bash
docker-compose down
docker-compose up --build -d
```

---

##  Quick Reference Commands

```bash
# Start all services (with fresh build)
docker-compose up --build -d

# Stop all services
docker-compose down

# View running containers
docker ps

# Check logs for a specific service
docker logs <container_name>

# Rebuild a single service
docker-compose up --build -d django

# List all Docker networks
docker network ls

# List all Docker volumes
docker volume ls
```

---

##  Key Learnings

- **Docker service names act as DNS hostnames** — use `mysql`, `django`, `nginx` instead of `localhost`
- **Custom networks enable internal container communication** — services on the same network can reach each other by name
- **Health checks prevent race conditions** — ensures services start in the right order
- **Volumes ensure data persistence** — MySQL data survives container restarts
- **Always rebuild after config changes** — never rely on Docker's cache when files have changed
- **`--build` flag is your best friend** — always use it when something doesn't behave as expected
