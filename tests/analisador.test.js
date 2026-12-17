// Testes do motor de análise. Rodar com: node --test tests/
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const A = require(path.join(__dirname, '..', 'js', 'analisador.js'));
const principal = require(path.join(__dirname, '..', 'dados', 'mensagens-ficticias.json'));
const validacao = require(path.join(__dirname, '..', 'dados', 'validacao-ficticias.json'));

const todas = [...principal.mensagens, ...validacao.mensagens];

test('todos os golpes fictícios são marcados como golpe', () => {
  for (const m of todas.filter((x) => x.esperado === 'golpe')) {
    assert.equal(A.analisar(m.texto).nivel, 'golpe', `${m.id}: ${m.texto}`);
  }
});

test('nenhuma mensagem normal fictícia vira golpe ou atenção', () => {
  for (const m of todas.filter((x) => x.esperado === 'normal')) {
    assert.equal(A.analisar(m.texto).nivel, 'normal', `${m.id}: ${m.texto}`);
  }
});

test('falso parente clássico é identificado pelo tipo', () => {
  const r = A.analisar('Oi mãe, mudei de número. Meu app do banco travou, faz um pix de R$ 900 pra mim?');
  assert.equal(r.nivel, 'golpe');
  assert.equal(r.tipo.id, 'FALSO_PARENTE');
});

test('código com aviso de "não compartilhe" não é pedido de código', () => {
  const r = A.analisar('Seu código é 123456. Não compartilhe com ninguém.');
  assert.equal(r.nivel, 'normal');
});

test('aviso de prevenção não vira alarme', () => {
  assert.equal(A.analisar('O banco nunca manda motoboy buscar cartão na sua casa.').nivel, 'normal');
  assert.equal(A.analisar('O banco nunca pede sua senha por mensagem.').nivel, 'normal');
});

test('"oi mãe" ou urgência sozinhos não geram alerta', () => {
  assert.equal(A.analisar('Oi mãe!').nivel, 'normal');
  assert.equal(A.analisar('Urgente: a reunião mudou para as 15h.').nivel, 'normal');
});

test('links: site oficial passa, imitação de marca é pega', () => {
  assert.equal(A.analisarLink('https://www.correios.com.br/rastreio').oficial, true);
  const falso = A.analisarLink('c0rreios-entrega.com');
  assert.ok(falso.problemas.some((p) => p.id === 'LINK_IMITA_MARCA'));
  assert.ok(A.analisarLink('http://203.0.113.9/x').problemas.some((p) => p.id === 'LINK_IP'));
  assert.ok(A.analisarLink('bit.ly/abc').problemas.some((p) => p.id === 'LINK_ENCURTADO'));
  assert.ok(A.analisarLink('xn--itu-tma.com').problemas.some((p) => p.id === 'LINK_DISFARCADO'));
});

test('e-mail não é confundido com link', () => {
  assert.deepEqual(A.extrairLinks('mande para fulano@exemplo.com'), []);
});

test('mascarar esconde link, telefone, CPF e valor antes de compartilhar', () => {
  const t = A.mascarar('Pague R$ 39,90 em golpe-falso.top ou ligue (11) 90000-0000. CPF 000.000.000-00');
  assert.ok(!/golpe-falso/.test(t));
  assert.ok(!/90000/.test(t));
  assert.ok(!/000\.000/.test(t));
  assert.ok(/\[VALOR\]/.test(t) && /\[LINK\]/.test(t) && /\[TELEFONE\]/.test(t) && /\[CPF\]/.test(t));
});

test('texto vazio não quebra', () => {
  assert.equal(A.analisar('   ').nivel, 'vazio');
});
