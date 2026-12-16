# Fintech API

Servidor Express que disponibiliza endpoints de integração e simulação de respostas para operações financeiras. Erros aleatórios ajudam a testar como sistemas clientes lidam com falhas.

## Requisitos

- Node.js 22.x
- npm

## Executar localmente

Instale as dependências:

```bash
npm ci
```

O token é gerado pelo próprio servidor. Não é necessário configurar um serviço OAuth externo.

Inicie o servidor:

```bash
npm start
```

Por padrão, o servidor fica disponível em `http://localhost:3000`. A porta pode ser alterada pela variável `PORT`.

## Deploy no Vercel

1. Importe este repositório no Vercel.
2. Faça o deploy usando Node.js 22.x.

O arquivo raiz `index.js` configura e exporta a aplicação Express para o Vercel e só abre um listener local fora desse ambiente. O `vercel.json` publica essa aplicação como uma Function Node e encaminha as rotas do projeto para o Express. A raiz `/` redireciona para `/visualizaLogs`.

O endpoint `/token-external` gera um token Bearer aleatório, mantém o mesmo token por cinco minutos e informa o tempo restante em `expires_in`.

## Endpoints

| Método | Caminho | Campos JSON utilizados | Comportamento |
| --- | --- | --- | --- |
| `POST` | `/token-external` | — | Gera e retorna um token Bearer, reutilizado por cinco minutos. |
| `POST` | `/notification-external` | Corpo livre | Registra a notificação recebida e responde `201`. |
| `POST` | `/taxes-utilities` | `status`, `clientIdentifier` | Simula a operação; pode responder com erro aleatório. |
| `POST` | `/dda` | `clientDocument` | Simula a operação DDA; pode responder com erro aleatório. |
| `POST` | `/vehicle-info` | `documentNumber` | Simula a consulta veicular; pode responder com erro aleatório. |
| `POST` | `/payment-vehicle` | `paymentStatus`, `transactionInfo.clientIdentifier` | Simula o pagamento veicular; pode responder com erro aleatório. |
| `GET` | `/visualizaLogs` | — | Exibe os registros recentes do processo atual. |

Os endpoints de operação respondem `201` quando não há erro. Há 50% de chance de erro aleatório nos quatro endpoints de operação. Em `/taxes-utilities` e `/payment-vehicle`, um `clientIdentifier` contendo `teste-resiliencia-` também força um erro.

### Privacidade dos logs

Nomes e documentos são registrados com pelo menos metade dos caracteres mascarados. Tokens, credenciais, identificadores, mensagens e outros campos sensíveis são totalmente ocultados. Os endpoints registram apenas os campos necessários para diagnóstico, não o corpo completo das requisições.

### Obter token

Envie uma requisição `POST` para `/token-external`. O endpoint não precisa de credenciais no corpo. A resposta contém `access_token`, `token_type`, `expires_in` e `scope`.

### Resposta de erro simulada

Os erros simulados respondem HTTP `400` com JSON. A mensagem varia conforme o endpoint, por exemplo:

```json
{
  "statusCode": 400,
  "message": "Invalid document number"
}
```

## Organização do código

```text
index.js                 Entrada Express e exportação para Vercel
src/
  routes/
    logs.js              Página HTML de logs
    notifications.js     Endpoint de notificações
    token.js             Endpoint de token
    transactions.js      Endpoints de operações
  services/
    logger.js            Armazenamento de logs em memória
    tokenService.js      Geração e rotação do token
```

## Observações sobre execução serverless

O token atual e os logs são mantidos apenas na memória de cada instância. Instâncias distintas no Vercel ou no Render podem gerar tokens diferentes, e reiniciar a instância gera um novo token antes do prazo de cinco minutos.
