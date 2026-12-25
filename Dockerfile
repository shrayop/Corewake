FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY build.js ./
COPY shared ./shared
COPY client ./client
COPY server ./server
RUN npm run build
USER node
EXPOSE 4173
CMD ["npm","start"]
