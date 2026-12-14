FROM node:24.24.0-alpine

WORKDIR /app

RUN npm install express

COPY static.ts .

CMD ["node", "static.ts"]
