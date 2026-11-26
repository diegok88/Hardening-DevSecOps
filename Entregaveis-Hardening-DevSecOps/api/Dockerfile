# Imagem base oficial enxuta (requisito obrigatório)
FROM node:22-alpine

# Diretório de trabalho da aplicação
WORKDIR /app

# Cria grupo de sistema dedicado (GID 10001) e usuário não-privilegiado (UID 10001)
# -D: sem senha e sem shell de login interativo
RUN addgroup -g 10001 appgroup && \
    adduser -u 10001 -G appgroup -D -h /app appuser

# Copia apenas os arquivos de dependência primeiro (melhor aproveitamento de cache de camada)
COPY package*.json ./

# Instala apenas dependências de produção e remove o cache do npm
# --omit=dev é a forma atual recomendada (equivalente ao antigo --only=production)
RUN npm ci --omit=dev && \
    npm cache clean --force

# Copia o restante do código com posse já definida para o usuário não-root
COPY --chown=appuser:appgroup . .

# Cria o diretório de dados do SQLite e garante a posse correta
# (necessário porque o volume nomeado será montado em /app/data em runtime)
RUN mkdir -p /app/data && \
    chown -R appuser:appgroup /app/data

# Garante que a execução final ocorra sob o contexto do usuário restrito
USER 10001:10001

# Porta da aplicação
EXPOSE 3000

# Forma exec (JSON) — recomendada pelo Hadolint (DL3025) e melhor para sinais
CMD ["npm", "start"]

