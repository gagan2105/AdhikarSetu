# Stage 1: Build Vite React Application
FROM node:20-alpine AS build-stage

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm ci

COPY . .

# Set Vite API url build variable
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build

# Stage 2: Serve static contents via Nginx
FROM nginx:alpine

COPY --from=build-stage /usr/src/app/dist /usr/share/nginx/html

# Replace default Nginx configuration to support Single Page Application routes
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
