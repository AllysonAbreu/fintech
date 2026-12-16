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

Configure a URL completa do serviço OAuth que fornece o token:

```bash
export TOKEN_EXTERNAL_URL="https://seu-servico/oauth/token"
```

No PowerShell:

```powershell
$env:TOKEN_EXTERNAL_URL = "https://seu-servico/oauth/token"
```

Inicie o servidor:

```bash
npm start
```

Por padrão, o servidor fica disponível em `http://localhost:3000`. A porta pode ser alterada pela variável `PORT`.

## Deploy no Vercel

1. Importe este repositório no Vercel.
2. Configure `TOKEN_EXTERNAL_URL` nas variáveis de ambiente do projeto, para cada ambiente necessário.
3. Faça o deploy usando Node.js 22.x.

O arquivo raiz `index.js` configura e exporta a aplicação Express para o Vercel e só abre um listener local fora desse ambiente. O `vercel.json` publica essa aplicação como uma Function Node e encaminha as rotas do projeto para o Express. A raiz `/` redireciona para `/visualizaLogs`.

## Endpoints

| Método | Caminho | Campos JSON utilizados | Comportamento |
| --- | --- | --- | --- |
| `POST` | `/token-external` | `client_id`, `client_secret`, `grant_type` | Busca o token no serviço configurado e o reutiliza em cache por até cinco minutos. |
| `POST` | `/notification-external` | Corpo livre | Registra a notificação recebida e responde `201`. |
| `POST` | `/taxes-utilities` | `status`, `clientIdentifier` | Simula a operação; pode responder com erro aleatório. |
| `POST` | `/dda` | `clientDocument` | Simula a operação DDA; pode responder com erro aleatório. |
| `POST` | `/vehicle-info` | `documentNumber` | Simula a consulta veicular; pode responder com erro aleatório. |
| `POST` | `/payment-vehicle` | `paymentStatus`, `transactionInfo.clientIdentifier` | Simula o pagamento veicular; pode responder com erro aleatório. |
| `GET` | `/visualizaLogs` | — | Exibe os registros recentes do processo atual. |

Os endpoints de operação respondem `201` quando não há erro. Há 50% de chance de erro aleatório nos quatro endpoints de operação. Em `/taxes-utilities` e `/payment-vehicle`, um `clientIdentifier` contendo `teste-resiliencia-` também força um erro.

### Obter token

Envie `client_id`, `client_secret` e `grant_type` no corpo JSON:

```json
{
  "client_id": "seu-client-id",
  "client_secret": "seu-client-secret",
  "grant_type": "client_credentials"
}
```

O servidor encaminha essas credenciais ao endereço definido em `TOKEN_EXTERNAL_URL` usando `application/x-www-form-urlencoded`. O `access_token` é armazenado em cache por até cinco minutos, limitado também pelo `expires_in` informado pelo serviço. Não registre nem versione credenciais ou tokens.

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
    tokenService.js      Busca e cache do token
```

## Observações sobre execução serverless

O cache de token e os logs são mantidos apenas na memória de cada instância. No Vercel, instâncias podem ser encerradas ou escaladas separadamente; portanto, esses dados não são persistentes nem compartilhados entre instâncias.
