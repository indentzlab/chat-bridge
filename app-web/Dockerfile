FROM node:20-alpine

WORKDIR /app
ARG VITE_API_BASE
ENV VITE_API_BASE=$VITE_API_BASE

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build && npm i -g serve

EXPOSE 80
CMD ["serve", "-s", "dist", "-l", "80"]
