# Confere Aí

**Hackathon de Natal — Papo de Dev RJ · 2026**  
**Tema:** Segurança Pública  
**Participante:** Anny Gabrielly Gonçalves de Oliveira  
**Área de atuação:** Analista de Sistemas  
**Formato da entrega:** Site (aplicação web que funciona no navegador e pode ser instalada na tela do celular)  
**Pitch:** descritivo com prints no [documento complementar](docs/perguntas-projeto.md#4-faça-o-pitch-do-seu-projeto), [vídeo de 37 s](docs/pitch/confere-ai-pitch.mp4) e [slides em PDF](docs/pitch/confere-ai-apresentacao.pdf)  
**Perfil para divulgação em caso de premiação:** https://www.linkedin.com/in/annygabrielly/ · GitHub: https://github.com/annygabb · Portfólio: https://portfolioanny.vercel.app/

## Sobre o projeto

O Brasil registrou 2.261.055 estelionatos em 2025, e o estelionato se tornou o principal crime patrimonial do país (referência B1). Muitos desses golpes começam com uma mensagem no WhatsApp ou por SMS: "mudei de número, me faz um Pix", "sua conta foi invadida", "me passa o código que chegou" (referência B3). As pessoas idosas são um alvo frequente: só no Painel da Ouvidoria Nacional de Direitos Humanos foram 21.435 denúncias de violência patrimonial e financeira contra pessoas idosas (referência B2). E, na hora de decidir se pagam ou não, quem recebe a mensagem muitas vezes está sozinho.

O **Confere Aí** é um site feito para essa pessoa e para a família dela. A pessoa cola a mensagem suspeita e, em menos de um segundo, vê em letras grandes:

- se a mensagem **parece golpe**, pede **atenção** ou **não tem sinais de golpe**;
- qual é o tipo de golpe (falso parente, falsa central do banco, pedido de código, falsa entrega, falso prêmio ou cobrança, falso benefício, falso investimento, link falso);
- o que fazer agora, em passos simples;
- por que o site chegou a essa conclusão.

Com um toque, ela **avisa o familiar de confiança pelo WhatsApp**: a conversa abre com o texto pronto e um trecho da mensagem sem links e sem dados pessoais. Ela também pode **ligar para o familiar** e **ouvir o resultado em voz alta**.

**Toda a análise acontece no navegador.** O site não tem servidor que receba mensagens, não guarda o que a pessoa cola e funciona sem internet depois da primeira visita.

## Acesso à entrega

**Site publicado na HostGator:** https://annygabriellygoncalv1797010220182.2520032.meusitehostgator.com.br/confere-ai/

**Código-fonte:** https://github.com/annygabb/confereai

## Versão entregue

**Identificação da versão:** branch `versao-entregue`: https://github.com/annygabb/confereai/tree/versao-entregue. Ela aponta para o último commit de 20/12/2026, cujo link completo está no e-mail de submissão, e não recebe mais nenhum commit.

A versão acima é a que acompanha o primeiro e-mail de submissão. O site na HostGator corresponde a ela, e o repositório fica acessível e sem alterações de 21 a 25/12/2026, inclusive.

## Funcionalidades e resultados

**Funcionando:**

- **Conferir mensagem.** É possível colar o texto, usar o botão "Colar mensagem" ou testar um dos 6 exemplos fictícios.
- **Análise com 20 regras e 2 combinações de sinais,** cada regra com um identificador. Uma checagem de links própria detecta:
  - encurtadores;
  - finais de endereço muito usados em golpes (`.top`, `.xyz`, `.online`...);
  - imitação de marca (`c0rreios-entrega.com`, `caixa-atualizacao.com.br`);
  - endereço por número (IP);
  - letras disfarçadas (punycode).
- **Resultado em linguagem simples:** nível, tipo de golpe, o que fazer e a explicação de cada sinal encontrado.
- **Avisar o familiar no WhatsApp (de verdade).** Usa o link oficial de "clique para conversar" do WhatsApp (referência B4) com o texto já escrito. O link perigoso e os dados pessoais são trocados por marcadores como `[LINK]`, `[VALOR]` e `[TELEFONE]` antes do envio.
- **Ligar para o familiar** com um toque.
- **Ouvir o resultado em voz alta,** com a voz em português do próprio aparelho (referência B6).
- **Tamanho da letra:** A, A+ e A++.
- **Familiar de confiança:** o nome e o WhatsApp ficam só no próprio aparelho (`localStorage`).
- **Instalar como app e usar sem internet,** com manifest e service worker.
- **Simulação do aviso ao familiar.** Mostra como a notificação e o SMS chegariam no celular do familiar e, com um toque, dispara uma **notificação real do navegador** no próprio aparelho (referência B5).
- **Orientações:** "Combinados da família" (palavra-segredo, ligar no número de sempre) e "Já fez o Pix?" (banco, MED do Pix, boletim de ocorrência).

**Simulado, de forma declarada na tela:** o SMS ao familiar. Enviar SMS de verdade exige um serviço pago e um servidor, que ficam como próximo passo.

**Resultado da avaliação com mensagens fictícias** (`npm run avaliar`):

| Conjunto | Golpes marcados como golpe | Tipo correto | Mensagens normais com alarme falso |
| --- | --- | --- | --- |
| Principal: 36 golpes, 30 normais e 6 ambíguas, escritas junto com as regras | 36 de 36 | 35 de 36 | 0 de 30 |
| Validação: 12 golpes e 10 normais, escritas depois das regras. **Primeira rodada, antes de qualquer ajuste** | 9 de 12 (mais 1 marcado como "atenção") | — | 1 de 10 |
| Validação, depois de corrigir as 4 falhas da primeira rodada | 12 de 12 | 12 de 12 | 0 de 10 |

O número mais honesto é o da primeira rodada da validação: as regras ainda não tinham visto aquelas mensagens. Depois dela, corrigi as falhas encontradas, então o conjunto de validação deixou de ser "cego". Os dois conjuntos são pequenos e foram escritos para este projeto. Eles servem para conferir o comportamento esperado e comparar versões. **Não são uma taxa de acerto medida no mundo real.**

## Tecnologias utilizadas

- HTML, CSS e JavaScript puros, sem framework e sem dependências externas (nem fontes do Google: o site usa as fontes do próprio aparelho).
- Web Speech API (voz), Notifications API e Service Worker (notificação, instalação e uso sem internet), Clipboard API (botão colar).
- Link "clique para conversar" do WhatsApp (`https://wa.me/<número>?text=`).
- Node.js 18 ou mais novo, só para rodar os testes (`node:test`). Não é preciso instalar nenhum pacote.
- Hospedagem: HostGator (Apache). O `.htaccess` define os tipos de arquivo, o cache do service worker e os cabeçalhos de segurança: política de conteúdo (CSP) que só aceita arquivos do próprio site, bloqueio de abertura dentro de outro site (clickjacking), `nosniff`, `Referrer-Policy: no-referrer` (o endereço do site não vai para o WhatsApp), câmera, microfone e localização desligados e listagem de pastas bloqueada.
- **Uso de IA declarado:** o código, as mensagens fictícias e a documentação foram escritos com a ajuda de um assistente de IA (Claude, da Anthropic). A narração do vídeo de pitch é uma voz sintética gerada na ElevenLabs (voz "Raquel") a partir do meu roteiro. As decisões e a revisão final são minhas.

## Como executar e testar

**Requisitos:** um navegador. Para os testes automáticos, Node.js 18 ou mais novo.

Para rodar no computador (o service worker e as notificações precisam de `http://localhost` ou HTTPS; abrir o arquivo direto com `file://` funciona, mas sem esses dois recursos):

```bash
python3 -m http.server 8080
```

Depois, abra `http://localhost:8080`.

Testes automáticos (10 testes):

```bash
npm test
```

Avaliação com as mensagens fictícias, nos dois conjuntos:

```bash
npm run avaliar
```

Para ver cada mensagem, use `node tests/avaliar.js --detalhe`.

### Publicar na HostGator

1. No cPanel, confira se o SSL do domínio está ativo (AutoSSL) e divulgue o endereço com `https://`. A análise funciona com ou sem HTTPS, mas a notificação e a instalação como app só funcionam com HTTPS.
2. No Gerenciador de Arquivos, crie a pasta `public_html/confere-ai/` ou use a raiz `public_html/`.
3. Envie `index.html`, `sw.js`, `manifest.webmanifest`, `.htaccess` e as pastas `css/`, `js/` e `icones/`. As pastas `dados/`, `tests/` e `docs/` não são necessárias para o site funcionar.
4. Abra o endereço e confira um dos exemplos.

## Percurso para avaliação

Todos os dados abaixo são **fictícios**.

1. Abra o site no celular ou no computador.
2. Em **"2. Seu familiar de confiança"**, preencha "Vó Lúcia", "Ana" e "(21) 99999-0000" e toque em **Salvar**.
3. No topo, toque no exemplo **"Falso filho pedindo Pix"**. Resultado esperado: **"Isso parece golpe"**, tipo **"Falso parente ou amigo"**, três passos do que fazer e os sinais encontrados (troca de número, pedido de Pix, "app do banco travou").
4. Toque em **"Avisar Ana no WhatsApp"**. O WhatsApp abre com o texto pronto e o valor trocado por `[VALOR]`.
5. Toque em **"Ver o aviso que chega ao familiar"** e depois em **"Mostrar notificação de verdade"**. Aceite a permissão e veja a notificação no aparelho.
6. Toque em **"Mensagem normal"**. Resultado esperado: **"Não achamos sinais de golpe"**.
7. Cole `Caixa: atualize seus dados em caixa-atualizacao.com.br hoje` e toque em **Conferir**. Resultado esperado: **"Link falso"**, com a explicação de que o link usa o nome "caixa" mas não é o site oficial.
8. Opcional: desligue a internet e recarregue a página. Ela continua funcionando.

## Configuração e variáveis de ambiente

**Não há variáveis de ambiente, chaves nem credenciais.** O site é estático e não usa API externa nem servidor próprio.

## Organização do projeto

```text
README.md
index.html              página única do site
css/estilo.css          visual: letra grande, alto contraste, botões grandes
js/analisador.js        motor de análise: regras, checagem de links e máscara de dados
js/app.js               tela: botões, WhatsApp, voz, simulação e notificação
sw.js                   service worker: uso sem internet e notificação no Android
manifest.webmanifest    instalação como app
.htaccess               configuração da HostGator (Apache) e cabeçalhos de segurança
icones/                 ícone do site e do app
dados/
  mensagens-ficticias.json   conjunto principal (fictício)
  validacao-ficticias.json   conjunto de validação (fictício)
tests/
  analisador.test.js    testes automáticos
  avaliar.js            avaliação com os conjuntos fictícios
docs/
  perguntas-projeto.md  quatro perguntas, pitch e bibliografia
  imagens/              prints do pitch
  pitch/                vídeo do pitch e slides em PDF
  roteiro-pitch.md      roteiro do vídeo, com o tempo de cada frase
```

## Documentação complementar

Consulte o documento de [entendimento do projeto](docs/perguntas-projeto.md). Ele traz as respostas às quatro perguntas obrigatórias (motivação, impacto social, funcionamento e pitch) e a bibliografia com as fontes das informações apresentadas.

Materiais do pitch: [vídeo](docs/pitch/confere-ai-pitch.mp4) (37 s, narrado e com legenda na tela), [slides em PDF](docs/pitch/confere-ai-apresentacao.pdf) e [roteiro](docs/roteiro-pitch.md).

## Limitações e próximos passos

**Limitações atuais:**

- A pessoa precisa **colar** a mensagem. O site não lê o WhatsApp nem o SMS sozinho, porque nenhum navegador permite isso.
- As regras reconhecem padrões conhecidos. Golpes com textos muito diferentes podem passar, e o resultado é uma estimativa, não uma certeza.
- O aviso ao familiar depende de a pessoa tocar no botão do WhatsApp. O SMS automático é só simulado.
- No iPhone, a notificação do navegador só funciona com o site adicionado à Tela de Início.

**Próximos passos:**

- Receber a mensagem por "Compartilhar" no Android (Web Share Target), sem precisar copiar e colar.
- Ler o texto de um print com OCR, no próprio aparelho.
- Aviso automático ao familiar por notificação (Web Push) ou SMS, com um servidor pequeno.
- Uma segunda opinião por IA para mensagens no nível "atenção", só com o texto já mascarado.
- Uma versão para instituições (centros de convivência, CRAS, bancos, Procon) com as regras atualizadas a partir de golpes reportados.
