#!/usr/bin/env node
/*
 * Avalia o motor com as mensagens fictícias de dados/mensagens-ficticias.json.
 * Uso: node tests/avaliar.js                                  (conjunto principal)
 *      node tests/avaliar.js dados/validacao-ficticias.json   (conjunto de validação)
 *      node tests/avaliar.js --detalhe                        (mostra cada mensagem)
 */
'use strict';
const path = require('path');
const fs = require('fs');
const A = require(path.join(__dirname, '..', 'js', 'analisador.js'));

const arquivo = process.argv.slice(2).find((a) => a.endsWith('.json')) || path.join(__dirname, '..', 'dados', 'mensagens-ficticias.json');
const dados = JSON.parse(fs.readFileSync(arquivo, 'utf8'));
console.log(`Arquivo: ${path.relative(process.cwd(), path.resolve(arquivo))} (${dados.mensagens.length} mensagens fictícias)\n`);
const detalhe = process.argv.includes('--detalhe');

const golpes = dados.mensagens.filter((m) => m.esperado === 'golpe');
const normais = dados.mensagens.filter((m) => m.esperado === 'normal');
const ambiguas = dados.mensagens.filter((m) => m.esperado === 'ambigua');

const r = (m) => ({ m, a: A.analisar(m.texto) });
const rg = golpes.map(r);
const rn = normais.map(r);
const ra = ambiguas.map(r);

const conta = (lista, f) => lista.filter(f).length;
const pct = (a, b) => `${((100 * a) / b).toFixed(1).replace('.', ',')}%`;

const gGolpe = conta(rg, (x) => x.a.nivel === 'golpe');
const gAlgum = conta(rg, (x) => x.a.nivel !== 'normal');
const tipoOk = conta(rg, (x) => x.a.tipo && x.a.tipo.id === x.m.tipo);
const nGolpe = conta(rn, (x) => x.a.nivel === 'golpe');
const nAtencao = conta(rn, (x) => x.a.nivel === 'atencao');

console.log('| Métrica | Resultado |');
console.log('| --- | --- |');
console.log(`| Golpes marcados como "golpe" | ${gGolpe} de ${rg.length} (${pct(gGolpe, rg.length)}) |`);
console.log(`| Golpes marcados como "golpe" ou "atenção" | ${gAlgum} de ${rg.length} (${pct(gAlgum, rg.length)}) |`);
console.log(`| Tipo de golpe identificado corretamente | ${tipoOk} de ${rg.length} (${pct(tipoOk, rg.length)}) |`);
console.log(`| Mensagens normais marcadas como "golpe" | ${nGolpe} de ${rn.length} (${pct(nGolpe, rn.length)}) |`);
console.log(`| Mensagens normais marcadas como "atenção" | ${nAtencao} de ${rn.length} (${pct(nAtencao, rn.length)}) |`);
if (ra.length) console.log(`| Mensagens ambíguas (só para observar) | ${ra.map((x) => `${x.m.id}: ${x.a.nivel}`).join(', ')} |`);

const erros = [
  ...rg.filter((x) => x.a.nivel !== 'golpe' || !x.a.tipo || x.a.tipo.id !== x.m.tipo),
  ...rn.filter((x) => x.a.nivel !== 'normal'),
];
if (erros.length) {
  console.log('\nOnde errou:');
  for (const x of erros) {
    console.log(`- ${x.m.id} esperado ${x.m.esperado}${x.m.tipo ? '/' + x.m.tipo : ''} → ${x.a.nivel}${x.a.tipo ? '/' + x.a.tipo.id : ''} (${x.a.pontos} pts: ${x.a.sinais.map((s) => s.id).join(', ') || 'nenhum sinal'})`);
  }
}

if (detalhe) {
  console.log('\nDetalhe:');
  for (const x of [...rg, ...rn, ...ra]) {
    console.log(`${x.m.id} [${x.a.nivel} ${x.a.pontos}] ${x.a.sinais.map((s) => s.id).join(', ')}`);
  }
}
