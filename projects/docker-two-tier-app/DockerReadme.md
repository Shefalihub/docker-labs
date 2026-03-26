# Flask MySQL Docker App 🐳

This repository contains a **2-Tier Flask Application** connected to **MySQL**, fully containerized using **Docker**.  
The project demonstrates **Docker networking, environment-based configuration, and service dependency handling**.

---

##  Architecture (2-Tier)

```
Browser
   |
   v
Flask Backend (Docker Container)
   |
   v
MySQL Database (Docker Container)
```

- **Tier 1:** Flask backend (Python)
- **Tier 2:** MySQL database
- Containers communicate using a **custom Docker network**

---

## 🚀 Features

- Flask backend application
- MySQL database integration
- Dynamic message storage and retrieval
- AJAX-based message submission
- Dockerized backend service
- Environment variable–based MySQL configuration
- Retry mechanism to handle MySQL startup delay
- Clean UI using HTML, CSS, and jQuery

---

## 📂 Project Structure

```
two-tier-flask-app/
├── app.py
├── Dockerfile
├── requirements.txt
├── templates/
│   └── index.html
└── static/
```

---

##  Technologies Used

- Python (Flask)
- MySQL
- Docker
- HTML / CSS / JavaScript (AJAX)
- Linux (Ubuntu)

---

## 🛠️ Steps Performed (Step-by-Step)

### Installed Docker

```bash
apt update -y
apt install docker.io
```

### Cloned the Repository

```bash
git clone https://github.com/Shefalihub/docker-two-tier-app.git
cd docker-two-tier-app/
```

### Updated Frontend (HTML)

- Modified `templates/index.html`
- Added modern UI styling
- Updated heading:

```html
<h1>Welcome to My 2-Tier Flask Application 🐳</h1>
```

### Updated Backend (`app.py`)

- Configured MySQL using environment variables
- Removed `localhost` dependency
- Added retry logic to wait for MySQL container
- Ensured Flask runs on `0.0.0.0:5000`

```python
app.config['MYSQL_HOST'] = os.environ.get('MYSQL_HOST', 'mysql')
app.config['MYSQL_USER'] = os.environ.get('MYSQL_USER', 'root')
app.config['MYSQL_PASSWORD'] = os.environ.get('MYSQL_PASSWORD', 'root')
app.config['MYSQL_DB'] = os.environ.get('MYSQL_DB', 'devops')
```

### Built Docker Image for Flask Backend

```bash
docker build -t two-tier-backend .
```

### Created Custom Docker Network

```bash
docker network create two-tier
```

###  Ran MySQL Container

```bash
docker run -d \
  --name mysql \
  --network two-tier \
  -e MYSQL_ROOT_PASSWORD=root \
  -e MYSQL_DATABASE=devops \
  mysql:8.0
```

###  Ran Flask Backend Container

```bash
docker run -d \
  --name flask-backend \
  --network two-tier \
  -e MYSQL_HOST=mysql \
  -e MYSQL_USER=root \
  -e MYSQL_PASSWORD=root \
  -e MYSQL_DB=devops \
  -p 5000:5000 \
  two-tier-backend:latest
```

###  Verified Running Containers

```bash
docker ps
```

**Expected Output:**
- `mysql` container → running
- `flask-backend` container → running

---

##  Access the Application

Once both containers are running, access the application at:

```
http://localhost:5000
```

---

## 🔧 Troubleshooting

### MySQL Connection Issues
If the Flask app cannot connect to MySQL:
- Ensure both containers are on the same network (`two-tier`)
- Check MySQL container logs: `docker logs mysql`
- Verify environment variables are correctly passed

### Container Not Starting
- Check logs: `docker logs flask-backend`
- Ensure port 5000 is not already in use
- Verify Docker image was built successfully

---

## Stopping the Application

```bash
docker stop flask-backend mysql
docker rm flask-backend mysql
```

To remove the network:

```bash
docker network rm two-tier
```

---

## License

This project is open-source and available for learning purposes.

