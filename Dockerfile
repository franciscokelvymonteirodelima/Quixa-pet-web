FROM node:20-slim

WORKDIR /usr/src/app

# Copia apenas dependências primeiro para aproveitar o cache do Docker
COPY package.json ./

# Define o ambiente de produção antes de instalar dependências
ENV NODE_ENV=production
RUN npm install --omit=dev

# Copia o restante do projeto e garante permissões para o usuário não-root
COPY --chown=node:node . .

USER node

# Define porta padrão usada pela aplicação
ENV PORT=3000
EXPOSE 3000

CMD ["npm", "start"]
