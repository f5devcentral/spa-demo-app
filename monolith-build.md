# Build steps for monolith vm

Create Ubuntu 24.04 VM, 2 CPU, 4 GB RAM, 20 GB storage

### Docker

https://docs.docker.com/engine/install/ubuntu/

Install Docker

```shell
sudo apt-get update && sudo apt-get upgrade -y
sudo apt-get install -y net-tools ca-certificates curl git jq
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu noble stable" | sudo tee /etc/apt/sources.list.d/docker.list
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo usermod -aG docker ${USER}
sudo su - ${USER}
```

Build "Monolithic" Docker container

Run Docker containers

```shell
git clone https://github.com/f5devcentral/spa-demo-app.git
cd spa-demo-app
docker compose up -d --build
```


Set up an NGINX Proxy in a docker container to create a proxy for the UDF Access method. It sends everything to the `spa` container, which forwards API and image requests to the other services:

```shell
mkdir ~/nginx-proxy && cd ~/nginx-proxy

cat <<'EOF' > proxy.conf
user www-data;
worker_processes auto;
worker_rlimit_nofile 8192;
pid /run/nginx.pid;

events {
    worker_connections 4096;
}

http {
    upstream spa {
        server 10.1.1.4:8081;
    }

    server {
        listen 80;
        location / {
            proxy_pass http://spa;
        }
    }
}
EOF

docker run --restart unless-stopped --name nginx-proxy-container -d -p 80:80 -v "$(pwd)/proxy.conf:/etc/nginx/nginx.conf:ro" nginx

```

