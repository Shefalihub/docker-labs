FROM nginx:latest

RUN apt-get update && apt-get install -y wget unzip

# Remove default nginx content
RUN rm -rf /usr/share/nginx/html/*

WORKDIR /tmp

RUN wget https://templatemo.com/download/templatemo_594_nexus_flow -O template.zip

RUN unzip template.zip

# Copy extracted files (correct path)
RUN cp -r /tmp/templatemo_594_nexus_flow/* /usr/share/nginx/html/

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

