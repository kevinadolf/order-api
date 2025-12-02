# Desafio Jitterbit - Construção de API 

Fiz essa pequena API para o desafio: Express + Mongo, mapeando o payload antes de salvar. Mantive tudo direto, com validações básicas e códigos HTTP claros. 
Se tivesse mais tempo, meus próximos passos seria adicionar testes e validação mais granular por item, mas para o escopo creio que atenda bem.

Como o Gmail bloqueia arquivos com extensão .js, pensei em transformar o arquivo server.js em .txt e peço para que o "re-transformem" em um arquivo .js

É necessário ter instalado o framework 'Express' e o 'Mongoose'.

## Como rodar
- `npm install`
- `npm start`

Endpoints: `POST /order`, `GET /order/:orderId`, `GET /order/list`, `PUT /order/:orderId`, `DELETE /order/:orderId`.
