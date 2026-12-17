/* Confere Aí — tela. Liga o motor (analisador.js) aos botões da página. */
(function () {
  'use strict';

  const A = window.Analisador;
  const $ = (id) => document.getElementById(id);
  const CHAVE_FAMILIAR = 'confereai.familiar';
  const CHAVE_FONTE = 'confereai.fonte';

  // Exemplos FICTÍCIOS para testar sem precisar de uma mensagem real.
  const EXEMPLOS = [
    ['Falso filho pedindo Pix', 'Oi mãe, mudei de número, salva esse aqui. Meu app do banco travou e preciso pagar um boleto hoje. Consegue me fazer um Pix de R$ 1.850,00? Amanhã te devolvo.'],
    ['Falsa central do banco', 'Aqui é da central antifraude do seu banco. Sua conta foi invadida. Para proteger seu dinheiro, transfira o saldo para uma conta segura que vamos informar agora.'],
    ['Encomenda retida', 'CORREIOS: sua encomenda está retida na fiscalização. Pague a taxa de R$ 39,90 em correios-rastreio-br.top em até 24h ou ela será devolvida.'],
    ['Pedido de código', 'Oi! Te mandei um código de 6 números sem querer, pode me passar o código que chegou aí? É urgente.'],
    ['Benefício do INSS', 'INSS: seu benefício será suspenso. Faça a prova de vida online em inss-provadevida.com para não perder a aposentadoria.'],
    ['Mensagem normal', 'Oi mãe, chego aí pelas 19h. Quer que eu leve pão?'],
  ];

  const NIVEL = {
    golpe: {
      titulo: 'Isso parece golpe',
      icone: '!',
      texto: 'Não faça Pix, não clique em link e não passe código nem senha.',
      whatsapp: 'parece golpe',
    },
    atencao: {
      titulo: 'Atenção: confira antes',
      icone: '?',
      texto: 'A mensagem tem sinais que pedem cuidado. Antes de pagar, confirme por ligação com a pessoa, no número de sempre.',
      whatsapp: 'pede atenção',
    },
    normal: {
      titulo: 'Não achamos sinais de golpe',
      icone: '✓',
      texto: 'Mesmo assim, se a mensagem pedir dinheiro, código ou senha, desconfie e confirme por ligação.',
      whatsapp: 'não tem sinais de golpe',
    },
  };

  let ultimo = null;

  // ------------------------------------------------------------------
  // Familiar de confiança (fica só no localStorage deste aparelho)
  // ------------------------------------------------------------------
  function lerFamiliar() {
    try { return JSON.parse(localStorage.getItem(CHAVE_FAMILIAR)) || {}; } catch (e) { return {}; }
  }

  function soDigitos(t) { return String(t || '').replace(/\D/g, ''); }

  // Formato pedido pelo WhatsApp: número completo com código do país, só dígitos.
  function telefoneInternacional(t) {
    let d = soDigitos(t).replace(/^0+/, '');
    if (d.length === 10 || d.length === 11) d = '55' + d;
    return d.length >= 12 ? d : '';
  }

  function preencherFormulario() {
    const f = lerFamiliar();
    $('campo-seu-nome').value = f.seuNome || '';
    $('campo-nome').value = f.nome || '';
    $('campo-telefone').value = f.telefone || '';
  }

  $('form-familiar').addEventListener('submit', (e) => {
    e.preventDefault();
    const telefone = $('campo-telefone').value.trim();
    if (telefone && !telefoneInternacional(telefone)) {
      $('familiar-status').textContent = 'Confira o telefone: coloque o DDD e o número, por exemplo (21) 99999-9999.';
      return;
    }
    const dados = { seuNome: $('campo-seu-nome').value.trim(), nome: $('campo-nome').value.trim(), telefone };
    localStorage.setItem(CHAVE_FAMILIAR, JSON.stringify(dados));
    $('familiar-status').textContent = 'Pronto, salvo neste celular.';
    if (ultimo) atualizarAcoes();
  });

  $('btn-apagar-familiar').addEventListener('click', () => {
    localStorage.removeItem(CHAVE_FAMILIAR);
    preencherFormulario();
    $('familiar-status').textContent = 'Dados apagados deste celular.';
    if (ultimo) atualizarAcoes();
  });

  // ------------------------------------------------------------------
  // Análise
  // ------------------------------------------------------------------
  function limpar(el) { while (el.firstChild) el.removeChild(el.firstChild); }

  function item(lista, texto) {
    const li = document.createElement('li');
    li.textContent = texto;
    lista.appendChild(li);
  }

  function conferir() {
    const texto = $('mensagem').value;
    const r = A.analisar(texto);
    if (r.nivel === 'vazio') {
      $('mensagem').focus();
      $('mensagem').placeholder = 'Cole aqui a mensagem que você recebeu e toque em Conferir.';
      return;
    }
    ultimo = { texto, r };
    mostrar(r);
  }

  function mostrar(r) {
    const n = NIVEL[r.nivel];
    const sec = $('resultado');
    sec.className = 'cartao resultado ' + r.nivel;
    $('veredito-icone').textContent = n.icone;
    $('veredito-nivel').textContent = n.titulo;
    $('veredito-tipo').textContent = r.tipo ? 'Tipo: ' + r.tipo.nome : '';
    $('veredito-texto').textContent = n.texto;

    const fazer = $('lista-fazer');
    limpar(fazer);
    if (r.tipo) r.tipo.fazer.forEach((t) => item(fazer, t));
    $('bloco-fazer').hidden = !r.tipo;

    const sinais = $('lista-sinais');
    limpar(sinais);
    if (r.sinais.length === 0) item(sinais, 'Nenhum dos sinais de golpe que conhecemos apareceu nesta mensagem.');
    r.sinais.forEach((s) => item(sinais, s.texto + (s.peso === 'forte' ? ' (sinal forte)' : '')));

    const links = $('lista-links');
    limpar(links);
    r.links.forEach((l) => {
      const box = document.createElement('div');
      box.className = 'link-analise';
      const p = document.createElement('p');
      p.style.margin = '0';
      p.append('Link encontrado: ');
      const code = document.createElement('code');
      code.textContent = l.host; // só o texto, nunca vira link clicável
      p.appendChild(code);
      box.appendChild(p);
      const ul = document.createElement('ul');
      if (l.oficial) item(ul, 'Parece ser um site oficial conhecido. Mesmo assim, prefira abrir o app que você já usa.');
      l.problemas.forEach((pr) => item(ul, pr.texto));
      box.appendChild(ul);
      links.appendChild(box);
    });

    $('bloco-sinais').open = r.nivel !== 'normal';
    $('simulacao').hidden = true;
    atualizarAcoes();
    sec.hidden = false;
    sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function textoParaFamiliar() {
    const f = lerFamiliar();
    const r = ultimo.r;
    const saudacao = f.nome ? `Oi, ${f.nome}!` : 'Oi!';
    const quem = f.seuNome ? ` Aqui é ${f.seuNome}.` : '';
    const tipo = r.tipo ? ` (${r.tipo.nome})` : '';
    let trecho = A.mascarar(ultimo.texto).replace(/\s+/g, ' ').trim();
    if (trecho.length > 220) trecho = trecho.slice(0, 217) + '...';
    return `${saudacao}${quem} Recebi uma mensagem e o Confere Aí disse que ela ${NIVEL[r.nivel].whatsapp}${tipo}. ` +
      'Não paguei nada. Pode me ligar para a gente conferir junto?\n\n' +
      `Trecho da mensagem (sem links e sem dados): "${trecho}"`;
  }

  function atualizarAcoes() {
    const f = lerFamiliar();
    const numero = telefoneInternacional(f.telefone);
    const base = numero ? `https://wa.me/${numero}` : 'https://wa.me/';
    $('btn-whatsapp').href = `${base}?text=${encodeURIComponent(textoParaFamiliar())}`;
    $('btn-whatsapp-texto').textContent = f.nome ? `Avisar ${f.nome} no WhatsApp` : 'Avisar meu familiar no WhatsApp';
    $('dica-familiar').hidden = Boolean(numero);
    const ligar = $('btn-ligar');
    ligar.hidden = !numero;
    if (numero) {
      ligar.href = 'tel:+' + numero;
      ligar.textContent = f.nome ? `Ligar para ${f.nome}` : 'Ligar para meu familiar';
    }
    // Para mensagem normal, o aviso ao familiar fica como opção, não como destaque.
    $('btn-simular').hidden = ultimo.r.nivel === 'normal';
  }

  // ------------------------------------------------------------------
  // Ouvir o resultado (Web Speech API, roda no próprio aparelho)
  // ------------------------------------------------------------------
  $('btn-ouvir').addEventListener('click', () => {
    if (!('speechSynthesis' in window) || !ultimo) {
      $('btn-ouvir').textContent = 'Este navegador não lê em voz alta';
      return;
    }
    const r = ultimo.r;
    const partes = [NIVEL[r.nivel].titulo + '.'];
    if (r.tipo) partes.push('Tipo: ' + r.tipo.nome + '.');
    partes.push(NIVEL[r.nivel].texto);
    if (r.tipo) partes.push(...r.tipo.fazer);
    const fala = new SpeechSynthesisUtterance(partes.join(' '));
    fala.lang = 'pt-BR';
    fala.rate = 0.9;
    const voz = speechSynthesis.getVoices().find((v) => /^pt(-|_)BR/i.test(v.lang));
    if (voz) fala.voice = voz;
    speechSynthesis.cancel();
    speechSynthesis.speak(fala);
  });

  // ------------------------------------------------------------------
  // Simulação do aviso ao familiar
  // ------------------------------------------------------------------
  function textosAviso() {
    const f = lerFamiliar();
    const quem = f.seuNome || 'Sua familiar';
    const r = ultimo.r;
    const tipo = r.tipo ? r.tipo.nome.toLowerCase() : 'mensagem suspeita';
    const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const forte = r.nivel === 'golpe';
    return {
      hora,
      titulo: forte ? `${quem} recebeu um possível golpe` : `${quem} recebeu uma mensagem suspeita`,
      corpo: `Tipo: ${tipo}. Nada foi pago. Ligue no número de sempre para conferir junto.`,
      sms: `CONFERE AI: ${quem} recebeu às ${hora} uma mensagem com sinais de ${tipo}. Ligue para confirmar. Não responda este SMS.`,
    };
  }

  $('btn-simular').addEventListener('click', () => {
    if (!ultimo) return;
    const t = textosAviso();
    $('sim-hora').textContent = t.hora;
    $('sim-push-titulo').textContent = t.titulo;
    $('sim-push-texto').textContent = t.corpo;
    $('sim-sms-texto').textContent = t.sms;
    $('notificacao-status').textContent = '';
    const sec = $('simulacao');
    sec.hidden = false;
    // Reinicia a animação de chegada.
    sec.querySelectorAll('.notificacao, .sms').forEach((el) => { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; });
    sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  $('btn-notificacao').addEventListener('click', async () => {
    const status = $('notificacao-status');
    if (!ultimo) return;
    if (!('Notification' in window)) {
      status.textContent = 'Este navegador não mostra notificações. No iPhone, primeiro adicione o Confere Aí à Tela de Início.';
      return;
    }
    let permissao = Notification.permission;
    if (permissao === 'default') permissao = await Notification.requestPermission();
    if (permissao !== 'granted') {
      status.textContent = 'As notificações estão bloqueadas. Libere nas configurações do navegador para ver o exemplo.';
      return;
    }
    const t = textosAviso();
    const opcoes = { body: t.corpo, icon: 'icones/icone-192.png', badge: 'icones/icone-192.png', tag: 'confere-ai-demo', lang: 'pt-BR' };
    try {
      // No Android a notificação precisa sair pelo service worker.
      const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : null;
      if (reg) await reg.showNotification(t.titulo, opcoes);
      else new Notification(t.titulo, opcoes);
      status.textContent = 'Notificação enviada para este aparelho. Num uso real, ela chegaria no celular do familiar.';
    } catch (e) {
      status.textContent = 'Não foi possível mostrar a notificação neste navegador.';
    }
  });

  // ------------------------------------------------------------------
  // Botões gerais
  // ------------------------------------------------------------------
  $('btn-conferir').addEventListener('click', conferir);
  $('mensagem').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) conferir();
  });
  $('btn-limpar').addEventListener('click', () => {
    $('mensagem').value = '';
    $('resultado').hidden = true;
    $('simulacao').hidden = true;
    ultimo = null;
    $('mensagem').focus();
  });

  const btnColar = $('btn-colar');
  if (navigator.clipboard && navigator.clipboard.readText) {
    btnColar.addEventListener('click', async () => {
      try {
        const t = await navigator.clipboard.readText();
        if (t) { $('mensagem').value = t; conferir(); }
      } catch (e) {
        $('mensagem').focus();
        $('mensagem').placeholder = 'Toque e segure aqui, depois escolha "Colar".';
      }
    });
  } else {
    btnColar.hidden = true;
  }

  const lista = $('exemplos');
  EXEMPLOS.forEach(([rotulo, texto]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = rotulo;
    b.addEventListener('click', () => { $('mensagem').value = texto; conferir(); });
    lista.appendChild(b);
  });

  // Tamanho da letra
  function aplicarFonte(f) {
    document.documentElement.classList.remove('fonte-grande', 'fonte-maior');
    if (f !== 'normal') document.documentElement.classList.add('fonte-' + f);
    document.querySelectorAll('[data-fonte]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.fonte === f)));
    try { localStorage.setItem(CHAVE_FONTE, f); } catch (e) { /* modo privado */ }
  }
  document.querySelectorAll('[data-fonte]').forEach((b) => b.addEventListener('click', () => aplicarFonte(b.dataset.fonte)));
  aplicarFonte(localStorage.getItem(CHAVE_FONTE) || 'normal');

  preencherFormulario();

  // Funciona como app e sem internet depois da primeira visita.
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  let pedidoInstalar = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    pedidoInstalar = e;
    $('btn-instalar').hidden = false;
  });
  $('btn-instalar').addEventListener('click', async () => {
    if (!pedidoInstalar) return;
    pedidoInstalar.prompt();
    await pedidoInstalar.userChoice;
    pedidoInstalar = null;
    $('btn-instalar').hidden = true;
  });
})();
