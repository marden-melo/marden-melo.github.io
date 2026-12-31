import { mkdirSync, writeFileSync } from 'node:fs'
import { projects } from './projects.mjs'

const SITE = 'https://marden-melo.github.io'
const GITHUB = 'https://github.com/marden-melo'
const STARTER = 'https://github.com/search?q=user%3Amarden-melo+label%3A%22good+first+issue%22+state%3Aopen&type=issues'

const copy = {
  pt: {
    lang: 'pt-BR',
    path: '/pt/',
    title: 'Marden Melo: descubra o que quebra antes do seu usuário',
    description:
      'Dezesseis ferramentas grátis e de código aberto para testar no seu computador o que costuma falhar só em produção: pedido perdido, pagamento repetido, serviço que não responde.',
    skip: 'Pular para o conteúdo',
    nav: [['Como usar', '#como-usar'], ['Ferramentas', '#ferramentas'], ['Telas', '#telas'], ['Resultados', '#resultados'], ['Perguntas', '#perguntas']],
    menu: 'Menu',
    other: { label: 'English', href: '/', lang: 'en' },
    github: 'Ver no GitHub',
    status: 'Dezesseis ferramentas, grátis e de código aberto',
    h1: 'Descubra o que quebra antes do seu usuário.',
    lead: 'Pedido perdido no deploy, pagamento avisado duas vezes, serviço que nunca responde. Cada sala deste prédio provoca um problema desses no seu computador e mostra o que o seu sistema faz.',
    cta: 'Escolher uma ferramenta',
    how: 'Ver como usar',
    scene: 'Prédio com uma sala para cada ferramenta',
    night: 'Noite',
    day: 'Dia',
    open: 'Ver a ferramenta',
    previous: 'Sala anterior',
    next: 'Próxima sala',
    what: {
      tag: 'O que é',
      title: 'Uma sala para cada coisa que dá errado.',
      text: 'Sou Marden Melo, desenvolvedor em Minas Gerais. Faço sistemas com pagamento, agentes de IA e aplicativos, e estes são os problemas que costumam aparecer só depois que tudo está no ar. Fiz uma ferramenta para cada um.',
      rows: [
        ['Funciona com o sistema rodando', 'Elas testam o seu sistema de verdade, em vez de só ler o código.'],
        ['Diz onde está o problema', 'O resultado mostra o que falhou e, sempre que dá, o arquivo, o campo ou a correção.'],
        ['Você pode abrir e conferir', 'O código está todo no GitHub, com licença MIT.'],
      ],
    },
    steps: {
      tag: 'Como usar',
      title: 'Da dúvida à correção, em quatro passos.',
      items: [
        ['Escolha a sala', 'Comece pelo problema que mais preocupa você hoje.'],
        ['Rode um comando', 'A maioria começa com npx, sem instalar nada no projeto.'],
        ['Leia o resultado', 'Ele cabe na tela e diz o que aconteceu com o seu sistema.'],
        ['Corrija e repita', 'Rode de novo e veja o problema sumir.'],
      ],
    },
    tools: {
      tag: 'As ferramentas',
      title: 'O que acontece quando…',
      text: 'Escolha a pergunta. O resultado ao lado é de verdade, às vezes encurtado.',
      copy: 'Copiar',
      copied: 'Copiado',
      copyLabel: 'Copiar o comando',
      output: 'Resultado do',
      expected: 'O que acontece na vida real, e o que o seu sistema deve fazer:',
      guide: 'Ler o guia',
      npm: 'Ver no npm',
      soon: 'Chega ao npm em breve. O código já está no GitHub.',
    },
    screens: {
      tag: 'As telas',
      title: 'Duas delas abrem um painel no navegador.',
      text: 'Tudo ali é de mentira: nenhum pagamento é cobrado e nenhuma nota tem valor fiscal.',
      items: {
        maquininha: ['Venda no Pix sem gastar um centavo', 'Digite um valor, aperte o verde e veja o aviso chegar ao seu sistema. Gire o botão para ele chegar repetido, atrasado ou falso.'],
        notinha: ['Emita nota de serviço sem certificado', 'Faça a resposta se perder no caminho e veja se a mesma venda terminou com duas notas.'],
      },
    },
    results: {
      tag: 'Um resultado',
      title: 'Quanto tempo um agente de IA espera por um servidor mudo.',
      text: 'O Hangup abriu a conexão e parou de responder. Este é o tempo que cada cliente MCP ficou travado, com as opções de fábrica.',
      note: 'Medido em 23 de dezembro de 2026, no Node.js 24 e no Python 3.15.',
      link: 'Ver os oito testes',
      over: 'mais de 6 min',
    },
    faq: {
      tag: 'Perguntas',
      title: 'Antes de rodar.',
      items: [
        ['É grátis mesmo?', 'É. As dezesseis ferramentas têm licença MIT: você pode usar, mudar e colocar em produto pago.'],
        ['Funciona com qual linguagem?', 'lastorders, hangup, cnpj-com-letra, maquininha, notinha e pipeproof servem para qualquer linguagem. As outras são para sistemas em Node.js.'],
        ['Posso usar em produção?', 'pagou e upsertmany são bibliotecas feitas para isso. As outras são de teste e devem ficar no seu computador.'],
        ['Preciso de qual versão do Node.js?', 'A 22.18 ou mais nova. O stillcooking e o midsentence pedem a 22.19, e o wherelost, a 22.22.3 ou a 24.12.'],
        ['Achei um erro. E agora?', `Abra uma issue no repositório da ferramenta, em português ou inglês. Para contribuir com código, comece pelas marcadas como <a href="${STARTER.replace('&', '&amp;')}">good first issue</a>.`],
      ],
    },
    closing: { title: 'Teste uma hoje.', text: 'Se ela achar algo no seu sistema, uma estrela no GitHub ajuda outras pessoas a encontrar o projeto.' },
    foot: { tools: 'Ferramentas', meet: 'Conheça', support: 'Apoie', donate: ['Apoiar pelo Mercado Pago', 'https://link.mercadopago.com.br/hangup'], by: 'Feito em Minas Gerais por Marden Melo.', oryns: 'Oryns, sua equipe de IA' },
  },
  en: {
    lang: 'en',
    path: '/',
    title: 'Marden Melo: find out what breaks before your users do',
    description:
      'Sixteen free, open source tools to test on your computer what usually fails only in production: lost requests, repeated payments, services that never answer.',
    skip: 'Skip to content',
    nav: [['How to use', '#como-usar'], ['Tools', '#ferramentas'], ['Screens', '#telas'], ['Results', '#resultados'], ['Questions', '#perguntas']],
    menu: 'Menu',
    other: { label: 'Português', href: '/pt/', lang: 'pt-BR' },
    github: 'See on GitHub',
    status: 'Sixteen tools, free and open source',
    h1: 'Find out what breaks before your users do.',
    lead: 'A request lost in a deploy, a payment announced twice, a service that never answers. Each room in this building causes one of these problems on your computer and shows what your system does.',
    cta: 'Choose a tool',
    how: 'See how to use them',
    scene: 'Building with one room for each tool',
    night: 'Night',
    day: 'Day',
    open: 'See the tool',
    previous: 'Previous room',
    next: 'Next room',
    what: {
      tag: 'What it is',
      title: 'One room for each thing that goes wrong.',
      text: 'I’m Marden Melo, a developer in Minas Gerais, Brazil. I build systems with payments, AI agents and mobile apps, and these are the problems that tend to show up only after everything is live. I made a tool for each one.',
      rows: [
        ['They test the running system', 'They try your real system, instead of only reading its code.'],
        ['They say where the problem is', 'The result shows what failed and, whenever possible, the file, the field or the fix.'],
        ['You can open them and check', 'All the code is on GitHub, under the MIT license.'],
      ],
    },
    steps: {
      tag: 'How to use',
      title: 'From doubt to fix, in four steps.',
      items: [
        ['Choose a room', 'Start with the problem that worries you most today.'],
        ['Run a command', 'Most of them start with npx, and add nothing to your project.'],
        ['Read the result', 'It fits on the screen and says what happened to your system.'],
        ['Fix and repeat', 'Run it again and watch the problem go away.'],
      ],
    },
    tools: {
      tag: 'The tools',
      title: 'What happens when…',
      text: 'Choose the question. The result beside it is real, and sometimes shortened.',
      copy: 'Copy',
      copied: 'Copied',
      copyLabel: 'Copy the command',
      output: 'Result of',
      expected: 'What happens in real life, and what your system should do:',
      guide: 'Read the guide',
      npm: 'See on npm',
      soon: 'Coming to npm soon. The code is already on GitHub.',
    },
    screens: {
      tag: 'The screens',
      title: 'Two of them open a panel in your browser.',
      text: 'Everything in there is pretend: no payment is charged and no invoice is valid. Both are made for Brazilian services, so the panels are in Portuguese.',
      items: {
        maquininha: ['Sell with Pix without spending a cent', 'Type an amount, press the green key and watch the notice reach your system. Turn the dial to make it arrive twice, late or fake.'],
        notinha: ['Issue service invoices without a certificate', 'Lose the reply on the way and see if the same sale ended up with two invoices.'],
      },
    },
    results: {
      tag: 'One result',
      title: 'How long an AI agent waits for a silent server.',
      text: 'Hangup opened the connection and stopped answering. This is how long each MCP client stayed stuck, with its default options.',
      note: 'Measured on December 23, 2026, on Node.js 24 and Python 3.15.',
      link: 'See the eight tests',
      over: 'over 6 min',
    },
    faq: {
      tag: 'Questions',
      title: 'Before you run them.',
      items: [
        ['Are they really free?', 'Yes. All sixteen have the MIT license: you can use them, change them and put them in a paid product.'],
        ['Which languages do they work with?', 'lastorders, hangup, cnpj-com-letra, maquininha, notinha and pipeproof work with any language. The others are for Node.js systems.'],
        ['Can I use them in production?', 'pagou and upsertmany are libraries made for that. The others are for testing and belong on your computer.'],
        ['Which version of Node.js do I need?', '22.18 or newer. stillcooking and midsentence need 22.19, and wherelost needs 22.22.3 or 24.12.'],
        ['I found a bug. What now?', `Open an issue in the repository of the tool, in English or Portuguese. To contribute code, start with the ones marked <a href="${STARTER.replace('&', '&amp;')}">good first issue</a>.`],
      ],
    },
    closing: { title: 'Try one today.', text: 'If it finds something in your system, a star on GitHub helps other people find the project.' },
    foot: { tools: 'Tools', meet: 'More', support: 'Support', donate: ['GitHub Sponsors', 'https://github.com/sponsors/marden-melo'], by: 'Made in Minas Gerais, Brazil, by Marden Melo.', oryns: 'Oryns, AI employees for companies' },
  },
}

const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const mark = (text) => escape(text).replace(/\[\[(.+?)\]\]/g, '<b>$1</b>')
const tag = (number, text) => `<p class="tag"><span>${String(number).padStart(2, '0')}</span> ${text}</p>`
const guideOf = (p, key) => (p[key] ? `${GITHUB}/${p.id}/blob/main/${p[key]}` : `${GITHUB}/${p.id}`)

function evidence(p, t, key) {
  if (p.table) {
    const rows = p.table.rows[key].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')
    const caption = p.image ? `<p class="caption">${t.tools.expected}</p>` : ''
    return `${caption}<dl class="output">${rows}</dl>`
  }
  return `<pre class="output" tabindex="0" role="region" aria-label="${t.tools.output} ${p.id}"><code>${mark(p.output)}</code></pre>`
}

function toolPanel(p, t, key) {
  const start = p.npm
    ? `<div class="command"><code tabindex="0">${escape(p.command)}</code><button type="button" hidden data-done="${t.tools.copied}" aria-label="${t.tools.copyLabel}: ${escape(p.command)}">${t.tools.copy}</button></div>`
    : `<p class="soon">${t.tools.soon}</p>`
  return `
        <article id="${p.id}" role="tabpanel" aria-labelledby="tab-${p.id}">
          <h3>${p.id}</h3>
          <p>${p.text[key]}</p>
          ${start}
          ${evidence(p, t, key)}
          <p class="links"><a href="${guideOf(p, key)}">${t.tools.guide}</a>${p.npm ? `<a href="https://www.npmjs.com/package/${p.npm}">${t.tools.npm}</a>` : ''}</p>
        </article>`
}

function page(key) {
  const t = copy[key]
  const nav = t.nav.map(([label, href]) => `<a href="${href}">${label}</a>`).join('')
  const bars = [['TypeScript SDK v1', 60, '60 s'], ['TypeScript SDK v2', 60, '60 s'], ['AI SDK', 300, '5 min'], ['Python SDK', 300, '5 min'], ['FastMCP', 360, t.results.over]]
  const screens = ['maquininha', 'notinha'].map((id) => projects.find((p) => p.id === id))
  const logo = `<a class="logo" href="${t.path}"><i></i>marden melo</a>`
  return `<!doctype html>
<html lang="${t.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${t.title}</title>
  <meta name="description" content="${t.description}">
  <link rel="canonical" href="${SITE}${t.path}">
  <link rel="alternate" hreflang="en" href="${SITE}/">
  <link rel="alternate" hreflang="pt-BR" href="${SITE}/pt/">
  <link rel="alternate" hreflang="x-default" href="${SITE}/">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${SITE}${t.path}">
  <meta property="og:title" content="${t.title}">
  <meta property="og:description" content="${t.description}">
  <meta property="og:image" content="${SITE}/img/social-${key}.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#0c1626">
  <link rel="icon" href="/favicon.ico" sizes="32x32">
  <link rel="icon" href="/icon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="preload" href="/fonts/unbounded-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/onest-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/style.css">
  <script>document.documentElement.classList.add('js')</script>
  <script type="module" src="/js/page.js"></script>
</head>
<body>
  <a class="skip" href="#conteudo">${t.skip}</a>
  <header class="nav">
    <div class="wrap">
      ${logo}
      <nav>${nav}</nav>
      <div class="actions">
        <a class="language" href="${t.other.href}" lang="${t.other.lang}" hreflang="${t.other.lang}">${t.other.label}</a>
        <a class="button" href="${GITHUB}"><span>${t.github.replace('GitHub', '')}</span>GitHub</a>
        <details class="menu"><summary aria-label="${t.menu}"><i></i></summary><div>${nav}<a href="${t.other.href}" lang="${t.other.lang}" hreflang="${t.other.lang}">${t.other.label}</a></div></details>
      </div>
    </div>
  </header>

  <main id="conteudo">
    <section class="open">
      <div class="wrap">
        <div>
          <p class="status">${t.status}</p>
          <h1>${t.h1}</h1>
        </div>
        <div>
          <p>${t.lead}</p>
          <p class="buttons"><a class="button" href="#ferramentas">${t.cta}</a><a class="button ghost" href="#como-usar">${t.how}</a></p>
        </div>
      </div>
      <div class="stage" data-scene="night" role="group" aria-label="${t.scene}">
        <div class="view">
          <picture>
            <source media="(max-width: 900px)" srcset="/img/scene-small.webp" width="750" height="760">
            <img src="/img/scene.webp" width="2400" height="1040" alt="" fetchpriority="high">
          </picture>
        </div>
        <div class="rooms">${projects.map((p) => `<button type="button" data-room="${p.id}" aria-pressed="false">${p.id}</button>`).join('')}</div>
        <div class="light"><button type="button" data-light="night" aria-pressed="true">${t.night}</button><button type="button" data-light="day" aria-pressed="false">${t.day}</button></div>
        <div class="card">
          <p class="card-name">${projects[0].id}</p>
          <p class="card-question" aria-live="polite"></p>
          <div>
            <a class="button" href="#${projects[0].id}">${t.open}</a>
            <button type="button" class="step" data-step="-1" aria-label="${t.previous}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.500 4.500 7 10l5.500 5.500"/></svg></button>
            <button type="button" class="step" data-step="1" aria-label="${t.next}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.500 4.500 13 10l-5.500 5.500"/></svg></button>
          </div>
        </div>
      </div>
    </section>

    <section class="band line">
      <div class="wrap split">
        <div>
          ${tag(1, t.what.tag)}
          <h2>${t.what.title}</h2>
          <p class="text">${t.what.text}</p>
        </div>
        <div class="rows">${t.what.rows.map(([a, b]) => `<div><h3>${a}</h3><p>${b}</p></div>`).join('')}</div>
      </div>
    </section>

    <section class="band chalk" id="como-usar">
      <div class="wrap">
        ${tag(2, t.steps.tag)}
        <h2>${t.steps.title}</h2>
        <ol class="steps">${t.steps.items.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol>
      </div>
    </section>

    <section class="band" id="ferramentas">
      <div class="wrap">
        ${tag(3, t.tools.tag)}
        <h2>${t.tools.title}</h2>
        <p class="text">${t.tools.text}</p>
        <div class="tools">
          <div role="tablist" aria-orientation="vertical" aria-label="${t.tools.tag}">${projects.map((p) => `<button type="button" role="tab" id="tab-${p.id}" aria-controls="${p.id}" data-tool="${p.id}" data-question="${escape(`${t.tools.title.replace('…', '')} ${p.when[key]}`)}">${p.when[key]}</button>`).join('')}</div>
          <div class="panels">${projects.map((p) => toolPanel(p, t, key)).join('')}
          </div>
        </div>
      </div>
    </section>

    <section class="band deep line" id="telas">
      <div class="wrap">
        ${tag(4, t.screens.tag)}
        <h2>${t.screens.title}</h2>
        <p class="text">${t.screens.text}</p>
        <div class="screens">${screens.map((p) => `
          <figure>
            <img src="/img/${p.image.src}" width="${p.image.width}" height="${p.image.height}" alt="${escape(p.image.alt[key])}" loading="lazy">
            <figcaption><h3>${t.screens.items[p.id][0]}</h3><p>${t.screens.items[p.id][1]}</p><a href="#${p.id}">${p.id}</a></figcaption>
          </figure>`).join('')}
        </div>
      </div>
    </section>

    <section class="band chalk" id="resultados">
      <div class="wrap split">
        <div>
          ${tag(5, t.results.tag)}
          <h2>${t.results.title}</h2>
          <p class="text">${t.results.text}</p>
          <p class="links"><a href="${GITHUB}/hangup#how-popular-clients-do">${t.results.link}</a></p>
        </div>
        <div class="chart">
          <dl>${bars.map(([name, seconds, label]) => `<div><dt>${name}</dt><dd><i style="width:${(seconds / 360) * 100}%"></i>${label}</dd></div>`).join('')}</dl>
          <p>${t.results.note}</p>
        </div>
      </div>
    </section>

    <section class="band" id="perguntas">
      <div class="wrap split">
        <div>
          ${tag(6, t.faq.tag)}
          <h2>${t.faq.title}</h2>
        </div>
        <div class="faq">${t.faq.items.map(([q, a]) => `<details><summary>${q}<i></i></summary><p>${a}</p></details>`).join('')}</div>
      </div>
    </section>

    <section class="closing">
      <div class="wrap">
        <div><h2>${t.closing.title}</h2><p class="text">${t.closing.text}</p></div>
        <p class="buttons"><a class="button" href="#ferramentas">${t.cta}</a><a class="button ghost" href="${GITHUB}">${t.github}</a></p>
      </div>
    </section>
  </main>

  <footer>
    <div class="wrap">
      <div>${logo}<p>${t.foot.by}</p></div>
      <div class="wide"><h2>${t.foot.tools}</h2><ul>${projects.map((p) => `<li><a href="${GITHUB}/${p.id}">${p.id}</a></li>`).join('')}</ul></div>
      <div><h2>${t.foot.meet}</h2><ul><li><a href="https://oryns.com.br">${t.foot.oryns}</a></li><li><a href="${GITHUB}">GitHub</a></li><li><a href="https://www.linkedin.com/in/marden-melo/">LinkedIn</a></li></ul></div>
      <div><h2>${t.foot.support}</h2><ul><li><a href="${t.foot.donate[1]}">${t.foot.donate[0]}</a></li><li><a href="${STARTER.replace('&', '&amp;')}">good first issues</a></li></ul></div>
    </div>
  </footer>
</body>
</html>
`
}

mkdirSync('docs/pt', { recursive: true })
writeFileSync('docs/index.html', page('en'))
writeFileSync('docs/pt/index.html', page('pt'))
writeFileSync('docs/.nojekyll', '')
writeFileSync(
  'docs/site.webmanifest',
  JSON.stringify({
    name: 'Marden Melo',
    short_name: 'Marden Melo',
    start_url: '/',
    display: 'browser',
    background_color: '#0c1626',
    theme_color: '#0c1626',
    icons: [192, 512].map((size) => ({ src: `/icon-${size}.png`, sizes: `${size}x${size}`, type: 'image/png', purpose: 'any maskable' })),
  }),
)
writeFileSync('docs/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`)
writeFileSync(
  'docs/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE}/</loc></url>
  <url><loc>${SITE}/pt/</loc></url>
</urlset>
`,
)
