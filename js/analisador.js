/*
 * Confere Aí — motor de análise de mensagens.
 *
 * Roda inteiro no navegador (e no Node, para os testes). Nada é enviado
 * para servidor nenhum: a mensagem colada é analisada aqui mesmo.
 *
 * Como funciona:
 *   1. O texto é normalizado (minúsculas, sem acento, espaços simples).
 *   2. Cada regra procura um sinal de golpe e soma pontos:
 *        forte = 6, média = 3, fraca = 1.
 *   3. Os links da mensagem passam por uma checagem própria
 *      (encurtador, domínio estranho, imitação de marca, punycode, IP).
 *   4. Soma >= 6 → "golpe"; soma >= 3 → "atenção"; abaixo disso → "normal".
 *   5. O tipo de golpe é o que mais somou pontos.
 */
(function (raiz, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else raiz.Analisador = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const PESO = { forte: 6, media: 3, fraca: 1 };
  const LIMITE_GOLPE = 6;
  const LIMITE_ATENCAO = 3;

  // ---------------------------------------------------------------------
  // Tipos de golpe e o que a pessoa deve fazer em cada um
  // ---------------------------------------------------------------------
  const TIPOS = {
    FALSO_PARENTE: {
      nome: 'Falso parente ou amigo',
      fazer: [
        'Não faça o Pix nem transferência.',
        'Ligue para a pessoa no número antigo, o de sempre, e confirme com ela.',
        'Se combinaram uma palavra-segredo na família, peça a palavra.',
      ],
    },
    FALSA_CENTRAL: {
      nome: 'Falsa central do banco ou de empresa',
      fazer: [
        'Não passe senha, código nem dados do cartão.',
        'Não ligue para o número da mensagem.',
        'Ligue para o banco pelo número que está atrás do seu cartão.',
      ],
    },
    PEDIDO_CODIGO: {
      nome: 'Pedido de código (roubo de WhatsApp ou de conta)',
      fazer: [
        'Nunca passe o código que chegou por SMS, nem para conhecidos.',
        'Esse código dá acesso à sua conta ou ao seu WhatsApp.',
        'Ative a confirmação em duas etapas no WhatsApp.',
      ],
    },
    FALSA_ENTREGA: {
      nome: 'Falsa entrega ou taxa de encomenda',
      fazer: [
        'Não pague taxa por link de mensagem.',
        'Confira a encomenda só no site ou no app oficial da loja ou dos Correios.',
        'Não clique no link.',
      ],
    },
    FALSO_PREMIO: {
      nome: 'Falso prêmio, cobrança ou ameaça',
      fazer: [
        'Ninguém precisa pagar para receber prêmio.',
        'Dívida de verdade se confere no site oficial, não por link de mensagem.',
        'Não clique no link e não responda.',
      ],
    },
    FALSO_BENEFICIO: {
      nome: 'Falso benefício do governo',
      fazer: [
        'Benefícios do governo se consultam no aplicativo ou no site gov.br.',
        'O governo não cobra taxa para liberar benefício.',
        'Não clique no link e não informe seus dados.',
      ],
    },
    FALSO_INVESTIMENTO: {
      nome: 'Falso investimento ou renda fácil',
      fazer: [
        'Lucro garantido e rápido não existe.',
        'Não deposite dinheiro para "liberar" ganhos.',
        'Converse com alguém de confiança antes de investir.',
      ],
    },
    LINK_FALSO: {
      nome: 'Link falso',
      fazer: [
        'Não clique no link.',
        'Se for do banco ou de uma loja, abra o app oficial que você já usa.',
        'Apague a mensagem.',
      ],
    },
  };

  // ---------------------------------------------------------------------
  // Regras de texto. Rodam sobre o texto normalizado (sem acento).
  // "senao" é uma trava: se casar, a regra não vale (evita falso alarme em
  // mensagens legítimas como "não compartilhe este código").
  // ---------------------------------------------------------------------
  const NEGA_PEDIDO = /\b(nao|nunca|jamais)\b.{0,15}\b(compartilhe|compartilhar|informe|informar|passe|passar|repasse|envie|enviar|forneca|fornecer|pedimos|solicitamos|pede|pedira|solicita|digite)\b/;

  const REGRAS = [
    // --- Falso parente ---------------------------------------------------
    {
      id: 'NUMERO_NOVO', peso: 'media', tipo: 'FALSO_PARENTE',
      texto: 'Diz que trocou de número ou de celular',
      re: /\b(mudei|troquei|trocamos|mudamos)\b.{0,12}\b(numero|celular|telefone|zap|whats|whatsapp|chip)\b|\b(meu|o) numero novo\b|\bnumero novo\b.{0,20}\b(salva|anota|grava)|\b(salva|anota|grava)\b.{0,12}\b(esse|este|meu|o)\b.{0,6}\b(numero|contato)\b|\b(meu )?celular\b.{0,10}\b(quebrou|caiu|molhou|foi roubado|roubaram|estragou)\b|\bperdi (o|meu) (celular|chip|telefone)\b|\b(meu|esse e (o )?meu|e o meu)\b.{0,4}\b(whats|zap|whatsapp|numero|celular|contato) novo\b|\bcelular (antigo |velho )?(deu|teve|esta com|ta com) (pane|defeito|problema)\b/,
    },
    {
      id: 'PEDE_DINHEIRO', peso: 'media', tipo: 'FALSO_PARENTE',
      texto: 'Pede Pix, transferência ou dinheiro',
      re: /\b(faz|faca|fazer|manda|mande|mandar|transfere|transferir|deposita|depositar|empresta|emprestar|arruma|arrumar|paga|pagar|passa)\b(?! [ao] codigo).{0,40}\b(pix|dinheiro|transferencia|deposito|grana|r\$ ?\d|\d+ reais)|\bconsegue (me )?(fazer|mandar|transferir|emprestar|pagar)\b|\b(consegue|pode|poderia) me ajudar com (r\$ ?)?\d|\bme (empresta|ajuda com|arruma)\b|\bpreciso (de|do) (um )?(pix|dinheiro|ajuda com um pagamento)\b/,
      senao: /\b(ja )?(fiz|fizemos|recebi|recebeu|recebemos|caiu)\b.{0,10}\b(o )?pix\b|\bpix (recebido|enviado|realizado|efetuado)\b|\bcomprovante\b/,
    },
    {
      id: 'APP_TRAVOU', peso: 'media', tipo: 'FALSO_PARENTE',
      texto: 'Diz que o app do banco travou ou a conta está bloqueada (desculpa comum do golpe)',
      re: /\b(meu|o meu|minha)\b.{0,6}\b(app|aplicativo|conta|banco)\b.{0,20}\b(travou|travado|bloqueou|bloqueado|bloqueada|nao (ta |esta )?(funciona|funcionando|abre|abrindo)|deu (erro|problema)|ta com problema|esta com problema|atingiu o limite|estourou o limite)\b|\b(limite|pix) (diario |do dia )?(estourou|acabou|atingido)\b/,
    },
    {
      id: 'CONTA_DE_TERCEIRO', peso: 'media', tipo: 'FALSO_PARENTE',
      texto: 'Pede pagamento em nome de outra pessoa',
      re: /\b(no|em) nome (de|do|da) (um |uma |meu |minha )?(amigo|amiga|colega|socio|socia|chefe|fornecedor|terceiro|outra pessoa|namorad[oa]|cunhad[oa]|esposa|marido)\b|\b(conta|chave|pix)\b.{0,15}\b(ta|esta|e) (no|em) nome (de|do|da)\b|\bvai aparecer (o )?(outro )?nome\b|\bvai sair (no|em) nome\b/,
    },
    {
      id: 'SEGREDO', peso: 'media', tipo: 'FALSO_PARENTE',
      texto: 'Pede segredo ("não conta para ninguém")',
      re: /\bnao (conta|fala|comenta|diz|avisa)\b.{0,12}\b(ninguem|pai|mae|papai|mamae|irmao|irma|vo|vovo|meu pai|minha mae)\b|\b(fica|e|isso e) (so )?entre (a gente|nos|nos dois)\b|\bsegredo nosso\b/,
    },
    {
      id: 'CHAMADO_FAMILIAR', peso: 'fraca', tipo: 'FALSO_PARENTE',
      texto: 'Começa chamando de mãe, pai, vó ou tia (golpe tenta parecer da família)',
      re: /^\W*(oi|ola|ei|e ai|bom dia|boa tarde|boa noite)?\W*\b(mae|mainha|mamae|pai|painho|papai|vo|vovo|vozinha|vozinho|tia|tio|madrinha|padrinho)\b/,
    },

    // --- Falsa central do banco -----------------------------------------
    {
      id: 'PEDE_SENHA', peso: 'forte', tipo: 'FALSA_CENTRAL',
      texto: 'Pede senha, token ou dados do cartão',
      re: /\b(confirm\w*|inform\w*|digit\w*|atualiz\w*|valid\w*|pass\w*|envi\w*|cadastr\w*|forne\w*)\b.{0,30}\b(senha|token|assinatura eletronica|dados do (seu )?cartao|numero do (seu )?cartao|cvv|codigo de seguranca)\b|\b(sua|a|seu) (senha|token)\b.{0,40}\b(confirm|inform|digit|atualiz|valid|venc|expir|bloque)/,
      senao: NEGA_PEDIDO,
    },
    {
      id: 'BUSCAR_CARTAO', peso: 'forte', tipo: 'FALSA_CENTRAL',
      texto: 'Fala em mandar alguém buscar o cartão',
      re: /\b(motoboy|portador|funcionario|tecnico|entregador|mensageiro|agente|courier)\b.{0,60}\b(buscar|retirar|recolher|pegar|coletar)\b.{0,30}\bcartao\b|\b(buscar|retirar|recolher|coletar)\b.{0,20}\b(o |seu |o seu )?cartao\b.{0,30}\b(na sua casa|em sua casa|no seu endereco|em casa|na residencia)\b/,
      senao: /\b(nunca|nao|jamais)\b.{0,15}\b(manda|envia|pede|busca|vai buscar|retira|recolhe)\b/,
    },
    {
      id: 'CONTA_SEGURA', peso: 'forte', tipo: 'FALSA_CENTRAL',
      texto: 'Pede para transferir para uma "conta segura"',
      re: /\bconta (segura|de seguranca|protegida|teste|transitoria|de protecao)\b/,
    },
    {
      id: 'ALERTA_DE_BANCO', peso: 'media', tipo: 'FALSA_CENTRAL',
      texto: 'Fala de compra suspeita, conta bloqueada ou invadida',
      re: /\b(compra|transacao|pix|transferencia|acesso|login|movimentacao)\b.{0,10}\b(suspeit\w*|nao reconhecid\w*|incomu\w*|irregula\w*)\b|\b(sua )?conta\b.{0,12}\b(bloquead\w*|suspens\w*|invadid\w*|clonad\w*|desativad\w*|sera encerrada)\b|\b(central|setor|departamento|equipe)\b.{0,4}\b(de )?(seguranca|fraude|fraudes|antifraude)\b|\bcartao\b.{0,10}\b(foi |sera |esta )?(bloquead\w*|clonad\w*|cancelad\w*)\b/,
    },
    {
      id: 'LIGUE_PARA_NUMERO', peso: 'fraca', tipo: 'FALSA_CENTRAL',
      texto: 'Pede para ligar ou responder para um número da própria mensagem',
      re: /\b(ligue|ligar|retorne|responda|entre em contato|contate|chame)\b.{0,25}\b(numero|telefone|0800|whatsapp|central)\b|\bdisque\b/,
    },

    // --- Pedido de código ------------------------------------------------
    {
      id: 'PEDE_CODIGO', peso: 'forte', tipo: 'PEDIDO_CODIGO',
      texto: 'Pede o código que chegou por SMS',
      re: /\b(me )?(passa|passe|manda|mande|envia|envie|repassa|repasse|fala|fale|diz|dita|confirma|confirme|informa|informe)\b( pra mim| para mim| aqui| ai)?.{0,25}\b(o |esse |este |um |seu )?codigo\b|\bcodigo\b.{0,12}\b(que|q)\b.{0,6}\b(chegou|chegar|vai chegar|recebeu|voce recebeu|vc recebeu|te mandaram|te mandei|enviamos|foi enviado|caiu)\b|\b(6|seis) (numeros|digitos)\b.{0,20}\b(chegou|recebeu|que chegar)\b|\bmandei (um )?codigo (pra voce|pra vc|para voce) por engano\b|\bcodigo\b.{0,40}\b(pode|consegue|poderia)\b.{0,6}\b(me )?(passar|mandar|enviar|falar|informar|repassar)\b/,
      senao: NEGA_PEDIDO,
    },

    // --- Falsa entrega ---------------------------------------------------
    {
      id: 'ENCOMENDA_PROBLEMA', peso: 'media', tipo: 'FALSA_ENTREGA',
      texto: 'Diz que a encomenda está retida ou tem taxa pendente',
      re: /\b(encomenda|pacote|objeto|pedido|mercadoria|remessa|entrega)\b.{0,60}\b(retid\w*|taxad\w*|tributad\w*|alfandeg\w*|aduaneir\w*|nao (pode ser )?entregue|devolvid\w*|aguardando (o )?pagamento|pendente de pagamento|bloquead\w*)\b|\b(taxa|tarifa|imposto) (de |da )?(entrega|importacao|reentrega|correio)\b/,
    },

    // --- Prêmio, dívida, cobrança ---------------------------------------
    {
      id: 'PAGAR_PARA_RECEBER', peso: 'media', tipo: 'FALSO_PREMIO',
      texto: 'Pede para pagar uma taxa antes de receber ou liberar algo',
      re: /\b(pague|pagar|pagamento|taxa|tarifa|deposite|depositar|deposito)\b.{0,40}\b(liberar|liberacao|resgatar|resgate|receber|desbloquear|desbloqueio|sacar|regularizar|evitar)\b|\btaxa (de )?(liberacao|resgate|desbloqueio|cadastro|ativacao|saque)\b/,
    },
    {
      id: 'PREMIO', peso: 'media', tipo: 'FALSO_PREMIO',
      texto: 'Diz que você ganhou prêmio ou sorteio',
      re: /\b(voce|vc|seu (numero|cpf))\b.{0,10}\b(foi|e o|esta entre os|esta entre as)\b.{0,6}\b(sorteado|sorteada|ganhador|ganhadora|contemplado|contemplada|premiado|premiada|selecionado|selecionada)\b|\bpremio (de|em|no valor)\b|\bresgate (seu|o seu|os seus|seus)\b.{0,10}\b(premio|bonus|saldo|pontos|brinde)\b|\bpontos\b.{0,15}\b(vao |irao |vencem|expiram|expirar|vencer)/,
    },
    {
      id: 'AMEACA_DIVIDA', peso: 'media', tipo: 'FALSO_PREMIO',
      texto: 'Ameaça com nome sujo, processo ou bloqueio do CPF',
      re: /\b(nome|cpf)\b.{0,12}\b(sera |vai ser |foi |sera incluido |)(negativad\w*|protestad\w*|bloquead\w*|cancelad\w*|suspens\w*|irregular)\b|\b(acao|processo) judicial\b|\bmandado de\b|\bintimacao\b|\b(cnh|carteira de motorista|habilitacao|titulo de eleitor)\b.{0,15}\b(suspens\w*|cancelad\w*|bloquead\w*|cassad\w*)\b|\bmulta\w* (pendente|vencida|em aberto)\b|\b(pendencia|irregularidade|debito)s?\b.{0,15}\b(no|em seu|no seu|em|do) (cpf|nome)\b/,
    },

    // --- Benefício do governo -------------------------------------------
    {
      id: 'BENEFICIO', peso: 'media', tipo: 'FALSO_BENEFICIO',
      texto: 'Fala de benefício, aposentadoria ou dinheiro a receber do governo',
      re: /\b(beneficio|aposentadoria|inss|fgts|valores a receber|dinheiro esquecido|restituicao|auxilio|bolsa familia|abono|pis|pasep|indenizacao)\b.{0,60}\b(liberad\w*|disponivel|bloquead\w*|suspens\w*|cancelad\w*|resgat\w*|sacar|saque|atualiz\w*|recadastr\w*|prova de vida|regulariz\w*)\b/,
    },

    // --- Investimento / renda fácil -------------------------------------
    {
      id: 'LUCRO_GARANTIDO', peso: 'forte', tipo: 'FALSO_INVESTIMENTO',
      texto: 'Promete lucro garantido, muito alto ou dinheiro fácil por tarefas',
      re: /\b(lucro|rendimento|retorno|ganho)s?\b.{0,6}\b(garantid\w*|sem risco)\b|\b\d+ ?% (ao|por) (dia|semana)\b|\b(dobr\w*|multiplic\w*|triplic\w*)\b.{0,10}\b(seu|o seu|dinheiro)\b|\b(curtir|curtindo|avaliar|avaliando|seguir|seguindo|assistir|assistindo)\b.{0,10}\b(videos?|produtos?|perfis|posts?)\b|\b(ganh\w*|receb\w*|r\$).{0,40}\b(curtindo|avaliando|seguindo|assistindo)\b/,
    },
    {
      id: 'GANHO_FACIL', peso: 'media', tipo: 'FALSO_INVESTIMENTO',
      texto: 'Oferece renda extra ou ganho rápido',
      re: /\brenda extra\b|\bganhe (ate )?r\$|\b(lucro|rendimento|retorno|ganho)s?\b.{0,6}\b(diario|diarios|por dia|certo)\b|\binvista r\$.{0,30}receba\b/,
    },

    // --- Pressão e urgência (reforça os outros sinais) -----------------
    {
      id: 'URGENCIA', peso: 'fraca', tipo: null,
      texto: 'Põe pressa ("urgente", "até hoje", "em 24 horas")',
      re: /\b(urgente|urgencia|imediatamente|ainda hoje|ate hoje|hoje mesmo|ultimo dia|ultima chance|ultimas horas|nao pode esperar|o quanto antes|o mais rapido possivel|sob pena)\b|\bem (ate )?\d+ ?(h|hs|horas|minutos|min)\b/,
    },
  ];

  // Combinações que, juntas, são mais fortes do que a soma das partes.
  const COMBINACOES = [
    {
      requer: ['ALERTA_DE_BANCO', 'LIGUE_PARA_NUMERO'], peso: 'media', tipo: 'FALSA_CENTRAL',
      id: 'ALERTA_COM_NUMERO', texto: 'Avisa de problema no banco e manda ligar para um número da própria mensagem',
    },
    {
      requer: ['ENCOMENDA_PROBLEMA', 'PAGAR_PARA_RECEBER'], peso: 'fraca', tipo: 'FALSA_ENTREGA',
      id: 'ENCOMENDA_COM_TAXA', texto: 'Cobra taxa para liberar uma encomenda',
    },
  ];

  // ---------------------------------------------------------------------
  // Links
  // ---------------------------------------------------------------------
  const TLDS = 'com|br|net|org|info|top|xyz|online|site|club|ly|me|io|co|app|link|live|shop|vip|cc|tk|ml|ga|cf|gq|icu|buzz|sbs|cfd|pro|store|click|website|space|fun|tech|life|today|gov|edu|in|ru|cn|us';
  const RE_LINK = new RegExp(
    '\\b((?:https?:\\/\\/)?(?:[a-z0-9\\u00a1-\\uffff-]+\\.)+(?:' + TLDS + '|xn--[a-z0-9-]+)(?::\\d+)?(?:\\/[^\\s]*)?)' +
    '|\\b(https?:\\/\\/\\d{1,3}(?:\\.\\d{1,3}){3}(?::\\d+)?(?:\\/[^\\s]*)?)',
    'gi'
  );

  const ENCURTADORES = [
    'bit.ly', 'tinyurl.com', 'cutt.ly', 'encurtador.com.br', 'is.gd', 'rb.gy', 'abre.ai',
    'shorturl.at', 'tiny.cc', 'ow.ly', 't.ly', 'l1nk.dev', 'encurta.net', 'curt.link', 'shre.ink', 'goo.su',
  ];
  const TLD_SUSPEITO = [
    'top', 'xyz', 'online', 'site', 'club', 'icu', 'buzz', 'sbs', 'cfd', 'vip', 'live', 'shop',
    'tk', 'ml', 'ga', 'cf', 'gq', 'click', 'link', 'website', 'space', 'fun', 'today', 'life', 'ru', 'cn',
  ];
  // Domínios oficiais conhecidos. Um link que cita a marca mas não é um
  // destes (nem subdomínio deles) é tratado como imitação.
  const OFICIAIS = {
    bradesco: ['bradesco.com.br', 'bradesco'],
    itau: ['itau.com.br'],
    caixa: ['caixa.gov.br'],
    santander: ['santander.com.br'],
    nubank: ['nubank.com.br'],
    bb: ['bb.com.br'],
    bancodobrasil: ['bb.com.br'],
    correios: ['correios.com.br'],
    gov: ['gov.br'],
    receita: ['gov.br'],
    inss: ['gov.br'],
    detran: ['gov.br'],
    serasa: ['serasa.com.br'],
    mercadolivre: ['mercadolivre.com.br', 'mercadolivre.com'],
    magalu: ['magazineluiza.com.br', 'magalu.com'],
    shopee: ['shopee.com.br'],
    picpay: ['picpay.com'],
    sicredi: ['sicredi.com.br'],
    sicoob: ['sicoob.com.br'],
    inter: ['bancointer.com.br', 'inter.co'],
    whatsapp: ['whatsapp.com', 'wa.me'],
  };
  const MARCAS = Object.keys(OFICIAIS);

  function hostDe(link) {
    let h = link.replace(/^https?:\/\//i, '').split(/[/?#:]/)[0].toLowerCase();
    return h.replace(/^www\./, '').replace(/\.$/, '');
  }

  function ehDe(host, dominio) {
    return host === dominio || host.endsWith('.' + dominio);
  }

  // Troca números usados no lugar de letras: c0rreios → correios, 1tau → itau.
  function desfazTrocas(s) {
    return s.replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/7/g, 't');
  }

  function analisarLink(link) {
    const host = hostDe(link);
    const problemas = [];
    const tld = host.split('.').pop();
    const oficial = Object.values(OFICIAIS).some((lista) => lista.some((d) => d.includes('.') && ehDe(host, d)));

    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
      problemas.push({ id: 'LINK_IP', peso: 'forte', texto: 'O link é um número (IP), não um site com nome' });
    }
    if (host.split('.').some((p) => p.startsWith('xn--'))) {
      problemas.push({ id: 'LINK_DISFARCADO', peso: 'forte', texto: 'O link usa letras disfarçadas (punycode) para imitar outro site' });
    }
    if (!oficial) {
      const partes = host.split(/[.-]/);
      const juntoSemTrocas = desfazTrocas(host.replace(/[.-]/g, ''));
      const imitada = MARCAS.find((m) => {
        if (m.length <= 3) return partes.includes(m) || partes.map(desfazTrocas).includes(m);
        return juntoSemTrocas.includes(m);
      });
      if (imitada) {
        problemas.push({ id: 'LINK_IMITA_MARCA', peso: 'forte', texto: `O link usa o nome "${imitada}", mas não é o site oficial` });
      }
      if (ENCURTADORES.some((d) => ehDe(host, d))) {
        problemas.push({ id: 'LINK_ENCURTADO', peso: 'media', texto: 'O link é encurtado e esconde o site de verdade' });
      } else if (TLD_SUSPEITO.includes(tld)) {
        problemas.push({ id: 'LINK_ESTRANHO', peso: 'media', texto: `O link termina em ".${tld}", final muito usado em sites falsos` });
      }
      if (problemas.length === 0) {
        problemas.push({ id: 'LINK_DESCONHECIDO', peso: 'fraca', texto: 'Tem um link para um site que não conseguimos confirmar' });
      }
    }
    return { link, host, oficial, problemas };
  }

  function extrairLinks(textoOriginal) {
    const vistos = new Set();
    const saida = [];
    const t = textoOriginal.toLowerCase();
    let m;
    RE_LINK.lastIndex = 0;
    while ((m = RE_LINK.exec(t)) !== null) {
      let l = (m[1] || m[2]).replace(/[),.;!?'"]+$/, '');
      // Ignora e-mails (o "domínio" depois de @ não é link).
      if (t[m.index - 1] === '@') continue;
      const host = hostDe(l);
      if (!host.includes('.') || vistos.has(host)) continue;
      vistos.add(host);
      saida.push(l);
    }
    return saida;
  }

  // ---------------------------------------------------------------------
  // Texto
  // ---------------------------------------------------------------------
  function normalizar(texto) {
    return String(texto || '')
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[\u200b-\u200d\ufeff]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Esconde dados pessoais e links antes de compartilhar o trecho com o
  // familiar: o link perigoso não fica clicável e nenhum dado se espalha.
  function mascarar(texto) {
    return String(texto || '')
      .replace(/\b[\w.+-]+@[\w-]+(\.[\w-]+)+\b/g, '[E-MAIL]')
      .replace(RE_LINK, '[LINK]')
      .replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, '[CPF]')
      .replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, '[CHAVE PIX]')
      .replace(/(\+?55\s?)?\(?\b\d{2}\)?\s?9?\d{4}[-\s]?\d{4}\b/g, '[TELEFONE]')
      .replace(/r\$\s?[\d.]+(,\d{2})?/gi, '[VALOR]')
      .replace(/\b\d{4,8}\b/g, '[NÚMERO]');
  }

  // ---------------------------------------------------------------------
  // Análise
  // ---------------------------------------------------------------------
  function analisar(textoOriginal) {
    const texto = normalizar(textoOriginal);
    const sinais = [];
    const pontosPorTipo = {};

    function soma(sinal, tipo) {
      sinais.push(sinal);
      if (tipo) pontosPorTipo[tipo] = (pontosPorTipo[tipo] || 0) + PESO[sinal.peso];
    }

    if (!texto) {
      return { nivel: 'vazio', pontos: 0, sinais: [], links: [], tipo: null };
    }

    for (const r of REGRAS) {
      if (r.re.test(texto) && !(r.senao && r.senao.test(texto))) {
        soma({ id: r.id, peso: r.peso, texto: r.texto }, r.tipo);
      }
    }

    const ids = new Set(sinais.map((x) => x.id));
    for (const c of COMBINACOES) {
      if (c.requer.every((id) => ids.has(id))) soma({ id: c.id, peso: c.peso, texto: c.texto }, c.tipo);
    }

    const links = extrairLinks(String(textoOriginal)).map(analisarLink);
    // Conta só o pior problema de cada link e só um link do mesmo tipo,
    // para três links iguais não valerem o triplo.
    const idsLink = new Set();
    for (const l of links) {
      const pior = l.problemas.slice().sort((a, b) => PESO[b.peso] - PESO[a.peso])[0];
      if (pior && !idsLink.has(pior.id)) {
        idsLink.add(pior.id);
        soma(pior, 'LINK_FALSO');
      }
    }

    let pontos = sinais.reduce((t, s) => t + PESO[s.peso], 0);

    // A urgência sozinha não diz nada; só reforça outro sinal.
    if (sinais.length === 1 && sinais[0].id === 'URGENCIA') pontos = 0;
    // "Oi mãe" sozinho também não.
    if (sinais.every((s) => s.id === 'CHAMADO_FAMILIAR' || s.id === 'URGENCIA')) pontos = Math.min(pontos, LIMITE_ATENCAO - 1);

    let nivel = 'normal';
    if (pontos >= LIMITE_GOLPE) nivel = 'golpe';
    else if (pontos >= LIMITE_ATENCAO) nivel = 'atencao';

    // O tipo é o que mais somou pontos nos sinais do TEXTO. O link só vira
    // o tipo ("Link falso") quando o texto não aponta outro golpe: assim uma
    // falsa entrega com link falso continua sendo "falsa entrega".
    let tipoId = null;
    let melhor = 0;
    for (const [id, p] of Object.entries(pontosPorTipo)) {
      if (id !== 'LINK_FALSO' && p > melhor) { melhor = p; tipoId = id; }
    }
    if (!tipoId && pontosPorTipo.LINK_FALSO) tipoId = 'LINK_FALSO';
    if (nivel === 'normal') tipoId = null;

    return {
      nivel,
      pontos,
      sinais,
      links,
      tipo: tipoId ? { id: tipoId, nome: TIPOS[tipoId].nome, fazer: TIPOS[tipoId].fazer } : null,
    };
  }

  return { analisar, normalizar, mascarar, extrairLinks, analisarLink, TIPOS, REGRAS, COMBINACOES, PESO, LIMITE_GOLPE, LIMITE_ATENCAO };
});
