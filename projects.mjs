// The outputs below are real. Marks: [[text]] is shown in orange.
export const projects = [
  {
    id: 'lastorders',
    npm: 'lastorders',
    command: 'npx lastorders -- node server.js',
    pt: 'README.pt-BR.md',
    when: {
      en: 'you deploy in the middle of a request?',
      pt: 'você publica no meio de um pedido?',
    },
    text: {
      en: 'lastorders starts your server, sends it the signal that a deploy sends, and counts the requests that got no answer. It works with any language, on macOS and Linux.',
      pt: 'O lastorders liga o seu servidor, manda o sinal que um deploy manda e conta os pedidos que ficaram sem resposta. Funciona com qualquer linguagem, no macOS e no Linux.',
    },
    output: `lastorders  node server.js
SIGTERM to http://localhost:3000/, assuming requests keep arriving for 3 s

In progress       5 of 5 answered
Open connections  closed by the server first
New connections   0 of 30 answered. refused, first at 52 ms
Process           ended after 402 ms with exit code 0

[[30 of 35 requests were lost.]]`,
  },
  {
    id: 'daylater',
    npm: 'daylater',
    command: 'npx daylater +31d npm run dev',
    pt: 'README.pt-BR.md',
    when: {
      en: 'the free trial ends?',
      pt: 'o período grátis acaba?',
    },
    text: {
      en: 'daylater runs your Node.js app as if it were another date, without touching the code or the clock of your computer. It also runs your tests on future dates and tells you the first day each one breaks.',
      pt: 'O daylater roda o seu app em Node.js como se fosse outro dia, sem mexer no código nem no relógio do computador. Ele também roda os seus testes em datas futuras e diz o primeiro dia em que cada um quebra.',
    },
    output: `$ npx daylater +31d pnpm dev

daylater: the app sees [[Sat 2027-01-23]] 16:51:50 GMT-3.
It is really Wed 2026-12-23 16:51:50 GMT-3.`,
  },
  {
    id: 'whoknows',
    npm: 'whoknows',
    command: 'npx whoknows -- npm run dev',
    pt: 'README.pt-BR.md',
    when: {
      en: 'your error tracker gets a customer’s ID?',
      pt: 'o CPF de um cliente vai parar no Sentry?',
    },
    text: {
      en: 'whoknows runs your Node.js app and shows which personal data each outside service received, and in which field. Your code stays as it is, and whoknows itself connects to nothing.',
      pt: 'O whoknows roda o seu app em Node.js e mostra quais dados pessoais cada serviço de fora recebeu, e em qual campo. O código continua igual, e o próprio whoknows não se conecta a nada.',
    },
    output: `api.openai.com       cpf, email in body messages[].content
api.resend.com       email in body to, body from
api.stripe.com       email in body email
o1.ingest.sentry.io  [[cpf in body user.cpf,]]
                     [[body request.data.customer.cpf]]
stock.example.com    nothing found`,
  },
  {
    id: 'hangup',
    npm: 'hangup',
    command: 'npx hangup -- node agent.js',
    pt: 'README.pt-BR.md',
    when: {
      en: 'your AI agent loses its connection?',
      pt: 'o seu agente de IA perde a conexão?',
    },
    text: {
      en: 'Hangup breaks MCP connections on purpose, in eight ways, and measures how long your agent stays stuck. The table shows popular clients with their default options when the server goes silent.',
      pt: 'O Hangup derruba conexões MCP de propósito, de oito jeitos, e mede quanto tempo o seu agente fica travado. A tabela mostra clientes conhecidos, com as opções de fábrica, quando o servidor se cala.',
    },
    table: {
      rows: {
        en: [
          ['TypeScript SDK v1', '60 s'],
          ['TypeScript SDK v2', '60 s'],
          ['AI SDK', '5 min'],
          ['Python SDK', '5 min'],
          ['FastMCP', 'over 6 min'],
        ],
        pt: [
          ['TypeScript SDK v1', '60 s'],
          ['TypeScript SDK v2', '60 s'],
          ['AI SDK', '5 min'],
          ['Python SDK', '5 min'],
          ['FastMCP', 'mais de 6 min'],
        ],
      },
    },
  },
  {
    id: 'kyberscope',
    npm: 'kyberscope',
    command: 'npx kyberscope -- node app.js',
    pt: 'README.pt-BR.md',
    when: {
      en: 'post-quantum encryption is switched off?',
      pt: 'a criptografia pós-quântica está desligada?',
    },
    text: {
      en: 'kyberscope watches a running Node.js app and shows which of its outgoing connections use a post-quantum key exchange, and why the others do not.',
      pt: 'O kyberscope acompanha um app em Node.js e mostra quais conexões de saída usam troca de chaves pós-quântica, e por que as outras não usam.',
    },
    output: `api.github.com       [[switched off]]  ecdhCurve: 'prime256v1'
api.mercadopago.com  not yet       the server chose X25519
api.stripe.com       protected     X25519MLKEM768
viacep.com.br        not yet       the server chose X25519

1 of 4 hosts with a post-quantum key exchange.`,
  },
  {
    id: 'midsentence',
    npm: 'midsentence',
    command: 'npx midsentence --cut 30 -- npm run dev',
    pt: 'README.pt-BR.md',
    when: {
      en: 'the AI stops in the middle of an answer?',
      pt: 'a IA para no meio da resposta?',
    },
    text: {
      en: 'Half an answer arrives like a whole one, with a 200. midsentence runs your Node.js app, finds the answers that were cut, and shows if the app used them as if they were complete. It can also make the model stop early, to test it.',
      pt: 'Meia resposta chega igual a uma inteira, com 200. O midsentence roda o seu app em Node.js, acha as respostas que foram cortadas e mostra se o app usou como se estivessem completas. Ele também faz o modelo parar antes, para você testar.',
    },
    output: `200: Revenue fell 4%. The report is ready.

midsentence  Node.js 22.24.0, 1 AI answer

[[Used as if it were complete]]
  GET /summary  pretend-1 got to the limit of 7 tokens, after 37 characters
    the app answered 200 to its client, with no sign of it
    asked at examples/summary.js:9`,
  },
  {
    id: 'stillcooking',
    npm: 'stillcooking',
    command: 'npx stillcooking --leave 1s -- npm run dev',
    pt: 'README.pt-BR.md',
    when: {
      en: 'somebody closes the page while the AI answers?',
      pt: 'alguém fecha a página enquanto a IA responde?',
    },
    text: {
      en: 'The model writes the whole answer, nobody reads it, and you pay for it. stillcooking runs your Node.js app and shows what goes on after the client has left: calls to an AI, to other services and to the database, for how long, and who asked.',
      pt: 'O modelo escreve a resposta inteira, ninguém lê, e você paga. O stillcooking roda o seu app em Node.js e mostra o que continua depois que o cliente saiu: chamadas à IA, a outros serviços e ao banco, por quanto tempo e quem pediu.',
    },
    output: `The model made 100 tokens, and you pay for them.

stillcooking  Node.js 22.24.0

[[Went on after the client left]]
  POST /chat  the client left after 1.0 s
    POST localhost:34413/v1/chat/completions  went on for 4.0 s more, and 1.3 kB more came
      asked at examples/chat.js:9`,
  },
  {
    id: 'onhold',
    npm: 'onhold-cli',
    command: 'npx onhold-cli -- npm run dev',
    pt: 'README.pt-BR.md',
    when: {
      en: 'a service you use never answers?',
      pt: 'um serviço que você usa não responde?',
    },
    text: {
      en: 'onhold watches your Node.js app and lists each call to another service that could wait forever, with the file and the line. It can also silence one of them, so you see what a person would see.',
      pt: 'O onhold acompanha o seu app em Node.js e lista cada chamada a outro serviço que pode esperar para sempre, com o arquivo e a linha. Ele também silencia um serviço, para você ver o que uma pessoa veria.',
    },
    output: `onhold  Node.js 24.21.0, 4 calls to 4 services

[[Can wait forever]]
  brasilapi.com.br  examples/server.js:16  http
  viacep.com.br     examples/server.js:8   axios

Can wait longer than 60 s
  api.github.com  examples/server.js:23  fetch  5 min

Ends within 60 s
  api.frankfurter.dev  examples/server.js:29  fetch  5 s`,
  },
  {
    id: 'wherelost',
    npm: 'wherelost',
    command: 'npx wherelost -- npm run dev',
    pt: 'README.pt-BR.md',
    when: {
      en: 'two people use your app at the same time?',
      pt: 'duas pessoas usam o app ao mesmo tempo?',
    },
    text: {
      en: 'Many Node.js apps keep the user of each request in an AsyncLocalStorage. If a library loses it on the way, one person can get the data of another, with no error. wherelost shows where that happens and which line lost it.',
      pt: 'Muitos apps em Node.js guardam o usuário de cada requisição em um AsyncLocalStorage. Se uma biblioteca perde isso no caminho, uma pessoa pode receber os dados de outra, sem erro nenhum. O wherelost mostra onde isso acontece e qual linha perdeu.',
    },
    output: `[req-ana] found Customer ana
[req-ana] found Customer bia
[req-ana] found Customer caio

wherelost  Node.js 22.24.0

[[Got the context of somebody else]]
  lost by examples/batch.js:12, when it called examples/server.js:12
    read at examples/server.js:7, called from examples/server.js:13  2 times`,
  },
  {
    id: 'halfsaved',
    npm: 'halfsaved',
    command: 'npx halfsaved -- npm test',
    pt: 'README.pt-BR.md',
    when: {
      en: 'a sale fails halfway?',
      pt: 'a venda falha no meio?',
    },
    text: {
      en: 'The order is undone, but the points stay. halfsaved runs your Node.js app or your tests and shows what was written outside of the PostgreSQL transaction, with the line. It works with Prisma, Drizzle, Knex, TypeORM and others.',
      pt: 'O pedido é desfeito, mas os pontos ficam. O halfsaved roda o seu app em Node.js ou os seus testes e mostra o que foi gravado fora da transação do PostgreSQL, com a linha. Funciona com Prisma, Drizzle, Knex, TypeORM e outros.',
    },
    output: `halfsaved  Node.js 22.24.0, 3 transactions

[[Written outside of the transaction]]
  transaction at examples/database.js:8, called from examples/shop.js:8
    INSERT shop_points  examples/database.js:21
      called from examples/shop.js:10
      stayed after the transaction was undone`,
  },
  {
    id: 'pipeproof',
    npm: 'pipeproof',
    command: 'npx pipeproof -- node list.js --json',
    pt: 'README.pt-BR.md',
    when: {
      en: 'another program reads your command?',
      pt: 'outro programa lê a saída do seu comando?',
    },
    text: {
      en: 'In the terminal the list is complete. Through a pipe, only the first 64 KB may arrive, and the command still says that all went well. pipeproof tests your command and shows the line that cuts the output.',
      pt: 'No terminal, a lista sai inteira. Quando passa para outro programa, podem chegar só os primeiros 64 KB, e o comando ainda diz que deu certo. O pipeproof testa o seu comando e mostra a linha que corta a saída.',
    },
    output: `pipeproof  node examples/list.js --json
214,146 bytes to a file, exit code 0

[[The output is cut when the reader is slow]]
  65,536 of 214,146 bytes arrived, and the exit code was 0
  process.exit at examples/list.js:10`,
  },
  {
    id: 'upsertmany',
    npm: 'prisma-extension-upsertmany',
    command: 'npm install prisma-extension-upsertmany',
    pt: 'README.pt-BR.md',
    when: {
      en: 'half the rows already exist?',
      pt: 'metade da lista já está cadastrada?',
    },
    text: {
      en: 'Prisma can create many rows or update many rows, but not both at once. upsertmany adds that to Prisma 7 with PostgreSQL. If one row fails, none is saved.',
      pt: 'O Prisma cria várias linhas ou atualiza várias linhas, mas não faz as duas coisas de uma vez. O upsertmany acrescenta isso ao Prisma 7 com PostgreSQL. Se uma linha falhar, nenhuma é gravada.',
    },
    output: `const result = await prisma.product.upsertMany({
  by: ['sku'],
  data: [
    { sku: 'A1', name: 'Coffee', stock: 10 },
    { sku: 'B2', name: 'Sugar', stock: 4 },
  ],
})
// [[{ count: 2, created: 1, updated: 1 }]]`,
  },
  {
    id: 'maquininha',
    npm: 'maquininha',
    command: 'npx maquininha',
    en: 'README.en.md',
    when: {
      en: 'a payment notice never arrives?',
      pt: 'o cliente paga e o aviso não chega?',
    },
    text: {
      en: 'maquininha is a pretend card machine for Mercado Pago and Asaas, two Brazilian payment services. Test Pix and webhooks on your computer, with late, repeated, lost and fake notices. You need no account and no key.',
      pt: 'A maquininha imita o Mercado Pago e o Asaas no seu computador. Teste Pix e webhooks com avisos atrasados, repetidos, perdidos e falsos, sem conta e sem chave.',
    },
    table: {
      rows: {
        en: [
          ['Notice arrives twice', 'release the order once'],
          ['Notice is late', 'do not cancel too soon'],
          ['Notice never arrives', 'ask for the payment status'],
          ['Notice is fake', 'refuse it'],
        ],
        pt: [
          ['Aviso repetido', 'liberar o pedido uma vez só'],
          ['Aviso atrasado', 'não cancelar antes da hora'],
          ['Aviso perdido', 'consultar a cobrança'],
          ['Aviso falso', 'recusar'],
        ],
      },
    },
    image: {
      src: 'maquininha.webp',
      width: 1440,
      height: 880,
      alt: {
        en: 'The maquininha panel: a card machine with an approved payment of 49.90 reais, a dial that chooses how the notice arrives, and the notices printed on a paper roll.',
        pt: 'Painel da maquininha: um Pix de R$ 49,90 aprovado, um botão que escolhe como o aviso chega e os avisos impressos na bobina.',
      },
    },
  },
  {
    id: 'pagou',
    npm: 'pagou-webhook',
    command: 'npm install pagou-webhook',
    when: {
      en: 'the same payment notice arrives twice?',
      pt: 'o aviso de pagamento chega duas vezes?',
    },
    text: {
      en: 'pagou receives payment notices from Mercado Pago, Asaas, Stripe, PagBank, Pagar.me, AbacatePay and Woovi. Your code runs once for each payment, and fake notices are refused.',
      pt: 'A pagou recebe os avisos do Mercado Pago, Asaas, Stripe, PagBank, Pagar.me, AbacatePay e Woovi. O seu código roda uma vez por pagamento, e avisos falsos são recusados.',
    },
    output: `export const webhook = pagou({
  mercadopago: {
    accessToken: process.env.MP_ACCESS_TOKEN!,
    webhookSecret: process.env.MP_WEBHOOK_SECRET!,
  },
  // [[Roda uma vez só na vida do pagamento]]
  async onPaid(payment) {
    await liberarPedido(payment.reference, payment.amount)
  },
})`,
  },
  {
    id: 'cnpj-com-letra',
    npm: 'cnpj-com-letra',
    command: 'npx cnpj-com-letra demo',
    en: 'README.en.md',
    when: {
      en: 'a Brazilian company ID has letters?',
      pt: 'um CNPJ vem com letras?',
    },
    text: {
      en: 'Since July 2026, new Brazilian company numbers (CNPJ) can have letters, and many systems still erase them. cnpj-com-letra sends your running system the same request with an old number and a new one, and compares what comes back.',
      pt: 'Desde julho de 2026 a Receita emite CNPJ com letras, e muitos sistemas ainda apagam essas letras. O cnpj-com-letra manda ao seu sistema o mesmo pedido com um CNPJ antigo e um novo, e compara o que volta.',
    },
    output: `                 Só números       Com letras
Enviado          79758669000105   38VLL7G699XF12
Resposta         aceito (201)     aceito (201)
Depois de salvo  voltou inteiro   [[38769912]]

[[FALHOU]]  As letras sumiram no caminho, sem nenhum erro.`,
  },
  {
    id: 'notinha',
    npm: 'notinha',
    command: 'npx notinha',
    en: 'README.en.md',
    when: {
      en: 'the invoice goes out and the reply doesn’t?',
      pt: 'a nota sai e a resposta não volta?',
    },
    text: {
      en: 'notinha is a pretend version of Brazil’s national service invoice API. Issue, cancel and replace test invoices, choose what goes wrong, and see whether your system ended up with two invoices for one sale.',
      pt: 'A notinha imita a API da NFS-e Nacional no seu computador. Emita, cancele e substitua notas de teste, escolha o que vai dar errado e veja se a mesma venda terminou com duas notas.',
    },
    table: {
      rows: {
        en: [
          ['Reply never arrives', 'check before you try again'],
          ['Service is down', 'try later, same request'],
          ['Too many calls', 'wait as long as it asks'],
          ['Cancellation refused', 'keep the invoice as valid'],
        ],
        pt: [
          ['A resposta não chega', 'consultar antes de repetir'],
          ['Serviço fora do ar', 'tentar mais tarde'],
          ['Limite de chamadas', 'esperar o tempo pedido'],
          ['Cancelamento recusado', 'manter a nota valendo'],
        ],
      },
    },
    image: {
      src: 'notinha.webp',
      width: 1440,
      height: 1155,
      alt: {
        en: 'The notinha panel: a shop sends an invoice to the pretend tax office and the reply is lost on the way. For each sale, the invoice kept by the pretend tax office beside the one your system knows. One sale ended up with two invoices.',
        pt: 'Painel da notinha: a loja envia a nota para a Sefin de mentira e a resposta cai no caminho. Cada venda mostra a nota que ficou na Sefin de mentira e a que o seu sistema conhece. Uma venda ficou com duas notas.',
      },
    },
  },
]
