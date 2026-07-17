FROM node:20-alpine

# Install build dependencies for tesseract.js and sharp (if needed, though they usually ship with prebuilt binaries)
RUN apk add --no-repeat python3 make g++

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm ci --only=production

COPY . .

EXPOSE 5000

ENV NODE_ENV=production

CMD ["npm", "start"]
