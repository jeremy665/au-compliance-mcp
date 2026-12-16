FROM node:22-alpine

WORKDIR /app

COPY package.json LICENSE CITATION.cff README.md ./
COPY bin/ ./bin/
COPY src/ ./src/

RUN chown -R node:node /app
USER node

ENTRYPOINT ["node", "bin/au-compliance-mcp.js"]
