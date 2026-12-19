# Entendimento do projeto — Confere Aí

[← Apresentação do projeto](../README.md)

## 1. O que motivou você a fazer esse projeto?

**Resposta:**

Trabalho como analista de sistemas e passo boa parte do tempo pensando em como proteger sistemas: senha, token, verificação em duas etapas, permissões. O golpe por mensagem passa por cima de tudo isso, porque não ataca o sistema. Ele ataca a pessoa. O aplicativo do banco pode ser seguro, mas, se alguém se passa pelo filho e pede um Pix "urgente", a própria vítima faz a transferência. A Febraban registra exatamente isso: os aplicativos dos bancos não têm registro de violação, e os golpes mais comuns com Pix usam engenharia social, como o falso parente com número novo, a falsa central e o pedido do código do WhatsApp (referência B3).

Esse problema não é pequeno. Segundo o Anuário Brasileiro de Segurança Pública 2026, o Brasil registrou **2.261.055 estelionatos em 2025**, crescimento de **429,8% desde 2018**. O estelionato se consolidou como o principal crime patrimonial do país. Só os estelionatos por meio eletrônico somaram 346.753 registros, alta de 20,6% em relação a 2024 (referência B1). O mesmo Anuário mostra que mais de 97% dos estelionatos registrados não chegam ao Poder Judiciário (referência B1). Por isso, **evitar que o golpe aconteça** vale mais do que tentar resolver depois.

As pessoas idosas são um alvo frequente. A cartilha do Ministério dos Direitos Humanos sobre violência patrimonial e financeira cita **21.435 denúncias** desse tipo contra pessoas idosas no Painel da Ouvidoria Nacional de Direitos Humanos. Ela descreve golpes como o do motoboy que vai "buscar o cartão" e o do parente que pede dinheiro (referência B2).

O que me motivou foi o **momento antes do pagamento**. Na hora em que a mensagem chega, a pessoa costuma estar sozinha, com pressa e com medo de deixar um filho na mão. Quis fazer uma ferramenta simples, que qualquer pessoa consiga usar no celular, para dar um minuto de calma, explicar por que a mensagem é suspeita e chamar a família para perto antes do Pix.

## 2. Qual o impacto social do seu projeto?

**Resposta:**

**Quem usa:**

- **A pessoa que recebe a mensagem**, principalmente idosa (público que o Estatuto da Pessoa Idosa manda proteger com prioridade, referência B7) e com pouca familiaridade com tecnologia. Ela cola a mensagem e recebe uma resposta clara, com letra grande e a opção de ouvir em voz alta.
- **O familiar de confiança**, que recebe o aviso pelo WhatsApp e pode ligar para confirmar junto antes de qualquer pagamento.
- **Quem orienta** (filhos, netos, agentes de centros de convivência, de assistência social ou de igrejas), que pode deixar o site instalado na tela do celular da pessoa e usar os exemplos fictícios para ensinar.

**O que muda:**

- A decisão de pagar deixa de ser tomada sozinha e na pressa. O site diz "não faça o Pix, ligue no número de sempre" e, com um toque, chama o familiar.
- A pessoa entende **por que** a mensagem é suspeita ("diz que trocou de número", "pede Pix", "o link usa o nome 'caixa', mas não é o site oficial"). Assim ela aprende a reconhecer o próximo golpe sozinha.
- O trecho enviado ao familiar vai **sem o link perigoso e sem dados**. O golpe não se espalha, e ninguém clica no link por engano.
- Para quem já pagou, o site mostra o caminho: banco, MED do Pix e boletim de ocorrência, que é exigido para acionar o MED (referência B8).

**Como pode crescer:**

- **Custo quase zero:** é um site estático, sem servidor, sem banco de dados e sem chave de API. Hospedar para mil ou para um milhão de pessoas custa praticamente o mesmo.
- **Sem cadastro e sem loja:** basta um link ou um QR code. Uma prefeitura, um CRAS, uma agência bancária, uma igreja ou um Procon pode imprimir um cartaz com o QR code ou pôr o link no próprio site.
- **Reaproveitável:** o código é aberto e o motor (`js/analisador.js`) é um arquivo só, com regras identificadas. Outra instituição pode acrescentar regras da sua região, traduzir ou incluir o motor em outro sistema sem refazer o projeto.
- **Funciona sem internet** depois da primeira visita, o que ajuda quem tem plano de dados limitado.

**Como verificar se o impacto acontece:**

O site de propósito não coleta nada. Por isso, a verificação seria feita com pilotos, sem dados pessoais:

1. **Teste antes e depois:** num grupo de pessoas idosas (por exemplo, num centro de convivência), mostrar 10 mensagens fictícias e medir quantas a pessoa identifica como golpe **antes** e **depois** de usar o site por uma semana.
2. **Uso da rede de apoio:** perguntar, de forma anônima, quantas pessoas cadastraram um familiar e quantas vezes usaram o botão do WhatsApp para confirmar uma mensagem.
3. **Qualidade das regras:** acompanhar o resultado de `npm run avaliar` a cada versão, com novos golpes fictícios baseados nos alertas públicos de bancos e órgãos oficiais. Uma regra nova só entra se não gerar alarme falso nas mensagens normais.

Hoje, o que foi medido é só o comportamento das regras em mensagens fictícias (ver pergunta 3). Não houve teste com pessoas durante o hackathon.

## 3. Como o seu projeto funciona?

**Resposta:**

**Percurso principal:**

1. A pessoa abre o site, que também pode ser instalado na tela do celular, e cola a mensagem.
2. O motor (`js/analisador.js`) roda **no próprio navegador**:
   - deixa o texto em minúsculas e sem acentos;
   - aplica **20 regras com identificador**, cada uma com um peso: forte (6 pontos), média (3) ou fraca (1). Exemplos: `NUMERO_NOVO`, `PEDE_DINHEIRO`, `PEDE_CODIGO`, `CONTA_SEGURA`, `BUSCAR_CARTAO`, `ENCOMENDA_PROBLEMA`, `BENEFICIO` e `LUCRO_GARANTIDO`;
   - algumas regras têm uma **trava contra alarme falso**. Por exemplo, "Seu código é 123456. **Não compartilhe**" e "o banco **nunca** manda motoboy" não disparam alerta;
   - duas **combinações** reforçam sinais que juntos são mais fortes, como "alerta de banco" mais "ligue para este número";
   - os **links** passam por uma checagem própria: encurtador, final suspeito (`.top`, `.xyz`...), imitação de marca (com troca de letras por números, como `c0rreios`), endereço por IP e punycode. Links de sites oficiais conhecidos não somam pontos.
3. A soma define o nível: **6 pontos ou mais é "golpe"**, **3 ou mais é "atenção"** e abaixo disso é **"normal"**. Urgência ou "oi mãe" sozinhos nunca geram alerta. O tipo de golpe é o que mais somou pontos no texto.
4. A tela mostra o nível, o tipo, o que fazer e os sinais encontrados. Tem os botões **Avisar no WhatsApp**, **Ligar**, **Ouvir** e **Ver o aviso que chega ao familiar**.
5. O texto para o familiar passa por uma **máscara** que troca links, telefones, CPF, e-mail, chave Pix e valores por marcadores.

**Tecnologias e por quê:**

- **HTML, CSS e JavaScript puros:** carregam rápido em celular simples, rodam sem servidor e cabem em qualquer hospedagem, inclusive na HostGator.
- **Regras em vez de IA na nuvem:** respondem na hora, funcionam sem internet, não mandam a mensagem para terceiros e são **explicáveis**, porque cada alerta mostra o motivo.
- **Link oficial do WhatsApp** (referência B4): a família já usa o WhatsApp, então o aviso chega por onde ela já está.
- **Notifications API e Service Worker** (referência B5): permitem mostrar uma notificação real e usar o site sem internet.
- **Web Speech API** (referência B6): lê o resultado em voz alta, ajudando quem tem dificuldade de leitura ou de visão.

**Dados:**

Não há dados pessoais. As mensagens de teste em `dados/` são **fictícias**, escritas para este projeto a partir dos padrões de golpe descritos em alertas públicos (referências B2 e B3). Nomes, telefones (como `(11) 90000-0000`), valores e links são inventados. Os domínios de golpe, como `correios-rastreio-br.top`, são inventados para imitar o padrão desses golpes.

**Resultados medidos** com `npm run avaliar`:

- **Conjunto principal** (36 golpes, 30 normais e 6 ambíguas, escritos junto com as regras): 36 de 36 golpes marcados como golpe, tipo correto em 35 de 36 e nenhum alarme falso em 30 mensagens normais.
- **Conjunto de validação** (12 golpes e 10 normais, escritos depois das regras):
  - na **primeira rodada, sem ajuste**, 9 de 12 golpes foram marcados como golpe, 1 como "atenção" e 2 passaram. Houve 1 alarme falso em 10 normais: um aviso de prevenção que dizia "o banco nunca manda motoboy";
  - depois de corrigir essas falhas, 12 de 12, sem alarme falso. Como as regras foram ajustadas depois de ver esse conjunto, o número da primeira rodada é o mais honesto.
- **Testes automáticos:** 10 de 10 passando (`npm test`).

Esses números valem só para esses conjuntos pequenos e fictícios. **Não são uma taxa de acerto no mundo real.**

**O que funciona:** todo o percurso acima. O SMS ao familiar é **simulado**, e isso aparece escrito na tela.

**Limitações:**

- A pessoa precisa colar a mensagem, porque o navegador não lê o WhatsApp nem o SMS.
- As regras podem não reconhecer golpes com textos muito diferentes.
- O aviso ao familiar depende de tocar no botão.
- No iPhone, a notificação do navegador só funciona com o site na Tela de Início.

## 4. Faça o pitch do seu projeto

**Resposta:**

O pitch tem três formatos: este texto com prints, um [vídeo de 37 s](pitch/confere-ai-pitch.mp4) com legenda na tela ([roteiro](roteiro-pitch.md)) e [slides em PDF](pitch/confere-ai-apresentacao.pdf).

**"mãe, mudei de número, me faz um Pix?"** Essa mensagem não tem arma nem violência, mas leva as economias de muitas famílias. O golpe acontece em minutos, quando a pessoa está sozinha, com pressa e com medo de deixar um filho na mão.

O **Confere Aí** coloca alguém do lado dela nesse momento. A pessoa cola a mensagem e, em um segundo, lê em letras grandes: **"Isso parece golpe. Tipo: falso parente. Não faça o Pix. Ligue no número de sempre."**

![Tela inicial do Confere Aí no celular, com o campo para colar a mensagem e o botão Conferir](imagens/01-inicio.png)

Ela não precisa entender de tecnologia: o site explica **por que** desconfiar, com frases como "diz que trocou de número", "pede Pix" e "diz que o app do banco travou". Também pode ler o resultado em voz alta.

![Resultado "Isso parece golpe" para o exemplo fictício de falso filho pedindo Pix, com o que fazer, os botões de avisar e ligar e os motivos](imagens/02-resultado-golpe.png)

Com um toque, **a família entra na conversa**. O WhatsApp abre com a mensagem pronta para o familiar de confiança, sem o link perigoso e sem dados pessoais. O familiar liga, os dois conferem juntos, e o Pix não acontece.

![Simulação do celular do familiar recebendo a notificação e o SMS de alerta](imagens/03-aviso-familiar.png)

O site também reconhece **links falsos** que imitam bancos, Correios e governo, mesmo quando trocam letras por números.

![Resultado "Link falso" para um endereço que imita a Caixa](imagens/04-link-falso.png)

Quando a mensagem é normal, ele não assusta à toa.

![Resultado "Não achamos sinais de golpe" para uma mensagem comum de família](imagens/05-mensagem-normal.png)

**Por que importa e por que pode crescer:** tudo roda no próprio celular. A mensagem não vai para servidor nenhum, o site funciona sem internet e o custo para atender mais gente é praticamente zero. Basta um link ou um QR code num cartaz da UBS, do CRAS, da igreja ou da agência bancária. O código é aberto e as regras são legíveis, então qualquer instituição pode adaptar o Confere Aí à sua cidade.

**Segurança pública também é proteger o Pix da vó.** O Confere Aí dá à pessoa um minuto de calma e um familiar do lado na hora em que mais precisa.

## Bibliografia

Todas as fontes foram abertas e conferidas em 17/12/2026.

### B1 — 20º Anuário Brasileiro de Segurança Pública: 2026

- **Autor ou instituição:** Fórum Brasileiro de Segurança Pública (FBSP)
- **Publicação:** 2026, com dados de 2025
- **Link ou identificação da fonte:** https://forumseguranca.org.br/publicacoes/anuario-brasileiro-de-seguranca-publica (PDF: https://forumseguranca.org.br/wp-content/uploads/2026/07/anuario-2026.pdf)
- **Data de acesso:** 17/12/2026
- **Informação utilizada:**
  - "Em 2025, foram registradas 2.261.055 ocorrências de estelionato no Brasil [...] Em comparação com 2018 [...] o número de registros cresceu impressionantes 429,8%" (Texto 06, p. 121);
  - "A consolidação dos estelionatos como principal crime patrimonial do país" (título do Texto 06);
  - estelionato por meio eletrônico: 286.226 registros em 2024 e 346.753 em 2025, variação de 20,6% (Tabela 17);
  - "mais de 97% de todos os estelionatos relatados às polícias brasileiras não chegam ao Poder Judiciário" (Texto 06).
- **Onde foi utilizada:** pergunta 1 e "Sobre o projeto" do README

### B2 — Cartilha de Apoio à Pessoa Idosa: enfrentamento à violência patrimonial e financeira

- **Autor ou instituição:** Ministério dos Direitos Humanos e da Cidadania (MDHC), Secretaria Nacional dos Direitos da Pessoa Idosa
- **Publicação:** Brasília-DF, 2024
- **Link ou identificação da fonte:** https://www.gov.br/mdh/pt-br/navegue-por-temas/pessoa-idosa/publicacoes/cartilha_setembro_2024.pdf
- **Data de acesso:** 17/12/2026
- **Informação utilizada:**
  - "das informações obtidas no Painel de Dados da Ouvidoria Nacional de Direitos Humanos, 21.435 denúncias foram categorizadas como violência patrimonial e financeira contra a pessoa idosa";
  - a descrição do golpe do motoboy, em que um suposto funcionário do banco vai buscar o cartão;
  - a descrição do golpe do parente que pede transferência;
  - a orientação "Nunca compartilhe informações confidenciais, como números de cartão de crédito, senhas ou códigos de segurança, por telefone".
- **Onde foi utilizada:** pergunta 1, regra `BUSCAR_CARTAO` do motor e seção "Combinados da família" do site

### B3 — Tentativas de fraudes e golpes mais comuns com o Pix: conheça quais são e saiba como evitá-los

- **Autor ou instituição:** Federação Brasileira de Bancos (Febraban)
- **Publicação:** 07/03/2023 (data exibida na página)
- **Link ou identificação da fonte:** https://portal.febraban.org.br/noticia/3903/pt-br/
- **Data de acesso:** 17/12/2026
- **Informação utilizada:**
  - não há registro de violação da segurança dos aplicativos dos bancos;
  - golpe da falsa central, que pede para ligar num falso "0800": "Os bancos [...] nunca pedem dados como senhas, token e outros dados pessoais nestas ligações. Os bancos também nunca ligam e pedem para clientes que façam transferências ou Pix";
  - clonagem do WhatsApp, em que o golpista pede o código enviado por SMS;
  - golpe do número novo: "Ao receber uma mensagem de algum contato com um número novo, é preciso certificar-se que a pessoa realmente mudou seu número de telefone. Não faça o Pix ou qualquer tipo de transferência até falar com a pessoa que está solicitando o dinheiro".
- **Onde foi utilizada:** pergunta 1, regras do motor, mensagens fictícias e textos de "O que fazer agora" do site

### B4 — Como usar o recurso de conversa em um clique

- **Autor ou instituição:** WhatsApp (Central de Ajuda)
- **Publicação:** página de ajuda, sem data
- **Link ou identificação da fonte:** https://faq.whatsapp.com/5913398998672934/?locale=pt_BR
- **Data de acesso:** 17/12/2026
- **Informação utilizada:** o recurso oficial de conversa em um clique, com o link `https://wa.me/<número>?text=<texto>` (número com código do país, só dígitos). O título da página foi conferido; o texto da página é carregado por script e não pôde ser lido automaticamente.
- **Onde foi utilizada:** botão "Avisar meu familiar no WhatsApp" e pergunta 3

### B5 — Notification: requestPermission() static method

- **Autor ou instituição:** MDN Web Docs (Mozilla)
- **Publicação:** documentação on-line
- **Link ou identificação da fonte:** https://developer.mozilla.org/en-US/docs/Web/API/Notification/requestPermission_static
- **Data de acesso:** 17/12/2026
- **Informação utilizada:** o recurso só funciona em contexto seguro (HTTPS) e devolve uma Promise com a escolha da pessoa ("granted" ou "denied")
- **Onde foi utilizada:** botão "Mostrar notificação de verdade", orientação de publicar com HTTPS e pergunta 3

### B6 — SpeechSynthesis

- **Autor ou instituição:** MDN Web Docs (Mozilla)
- **Publicação:** documentação on-line
- **Link ou identificação da fonte:** https://developer.mozilla.org/pt-BR/docs/Web/API/SpeechSynthesis
- **Data de acesso:** 17/12/2026
- **Informação utilizada:** "A interface SpeechSynthesis da Web Speech API é a interface controladora para o serviço de fala", usada para ler o resultado em voz alta com as vozes do próprio aparelho
- **Onde foi utilizada:** botão "Ouvir o resultado" e pergunta 3

### B7 — Estatuto da Pessoa Idosa (Lei nº 10.741, de 1º de outubro de 2003)

- **Autor ou instituição:** Presidência da República
- **Publicação:** 2003, texto compilado com as alterações posteriores
- **Link ou identificação da fonte:** https://www.planalto.gov.br/ccivil_03/leis/2003/l10.741compilado.htm
- **Data de acesso:** 17/12/2026
- **Informação utilizada:**
  - art. 3º: "É obrigação da família, da comunidade, da sociedade e do poder público assegurar à pessoa idosa, com absoluta prioridade, a efetivação do direito à vida, à saúde, [...] à dignidade, ao respeito e à convivência familiar e comunitária" (redação dada pela Lei nº 14.423, de 2022);
  - art. 4º: "Nenhuma pessoa idosa será objeto de qualquer tipo de negligência, discriminação, violência, crueldade ou opressão [...]".
- **Onde foi utilizada:** pergunta 2, no público do projeto

### B8 — Novas ferramentas de segurança do Pix facilitam bloqueio e recuperação de recursos em casos de fraude

- **Autor ou instituição:** Governo Federal (gov.br), com informações do Banco Central
- **Publicação:** 23/11/2021, atualizado em 26/10/2026
- **Link ou identificação da fonte:** https://www.gov.br/pt-br/noticias/financas-impostos-e-gestao-publica/2021/11/novas-ferramentas-de-seguranca-do-pix-facilitam-bloqueio-e-recuperacao-de-recursos-em-casos-de-fraude
- **Data de acesso:** 17/12/2026
- **Informação utilizada:** o Mecanismo Especial de Devolução (MED) do Pix "pode ser acionado tanto pela instituição bancária como pela vítima do suposto golpe. Para usar a funcionalidade, é necessário registrar um boletim de ocorrência e comunicar o ocorrido à sua instituição financeira pelos canais oficiais"
- **Onde foi utilizada:** seção "Já fez o Pix ou passou dados?" do site e pergunta 2

### B9 — Projeto Sina (código aberto)

- **Autor ou instituição:** João Henrique (licença MIT)
- **Publicação:** 2026
- **Link ou identificação da fonte:** projeto Sina, site sina.ia.br, repositório do autor no GitHub (usuário JoaoHenriqueDev)
- **Data de acesso:** 17/12/2026
- **Informação utilizada:** **apenas inspiração**: a ideia de alertar a pessoa idosa sobre golpes por mensagem e avisar um familiar. Nenhum código, regra, texto ou dado desse projeto foi copiado. O Confere Aí foi escrito do zero durante o hackathon, como site, com outra forma de uso (colar a mensagem) e outro motor de regras.
- **Onde foi utilizada:** concepção da ideia
