'use strict';
// Reconhecimento do nome do PDF da nota (spec 4.1) com a normalização da rodada 40.
const assert = require('assert');
const { normalizarNomeRetranca, lerRetranca, gerarRetranca } = require('../scripts/fase2_logica.js');
let ok = 0;
const t = (nome, fn) => { try { fn(); ok++; console.log('  ok    ' + nome); } catch (e) { console.error('  FALHA ' + nome + ' :: ' + e.message); process.exitCode = 1; } };

const NORMAL = [
  '10.09_BR_SMTC_REUNION_S01_BARLAVENTO FILMES LTDA_#000123.pdf',
  '10.08_BR_SMTC_SOFT PRE_S02_BARLAVENTO FILMES LTDA_#000123.pdf',
  '10.08_BR_SMTC_S01_BARLAVENTO FILMES LTDA_#000123.pdf',
  '10.08_BR_SMTC_S02_BARLAVENTO FILMES LTDA_#000123.pdf',
  '20.09_BR_SMTC_SOFT PRE_S02_GAMBOA AGENCIA DE VIAGENS E TURISMO LTDA ME_#001418.pdf',
];
t('nomes já no padrão não mudam e continuam reconhecidos', () => {
  for (const n of NORMAL) { assert.strictEqual(normalizarNomeRetranca(n), n); assert.ok(lerRetranca(n), n); }
});
t('gerarRetranca continua reconhecido', () => {
  const nome = gerarRetranca({ dataVencimento: new Date(2026, 8, 10), identificadorProjeto: 'REUNION_S01', razaoSocial: 'X LTDA', numeroNota: 5 }) + '.pdf';
  assert.strictEqual(lerRetranca(nome).numero, '000005');
});
t('sem BR_: Reunion', () => {
  const r = lerRetranca('10.11_SMTC_REUNION_S01_BARCELOS PRODUCOES ARTISTICAS LTDA_#34.pdf');
  assert.ok(r); assert.strictEqual(r.identificador, 'REUNION_S01'); assert.strictEqual(r.fornecedor, 'BARCELOS PRODUCOES ARTISTICAS LTDA'); assert.strictEqual(r.numero, '34');
});
t('sem BR_ e SOFTPRE junto: Soft Pré', () => {
  const r = lerRetranca('10.11_SMTC_SOFTPRE_S02_G. B. CHANTRE PRODUCOES LTDA_#000157.pdf');
  assert.ok(r); assert.strictEqual(r.identificador, 'SOFT PRE_S02'); assert.strictEqual(r.numero, '000157');
});
t('com BR_ e SOFTPRE junto', () => {
  assert.strictEqual(normalizarNomeRetranca('10.11_BR_SMTC_SOFTPRE_S02_X_#1.pdf'), '10.11_BR_SMTC_SOFT PRE_S02_X_#1.pdf');
});
t('normalização produz o padrão exato', () => {
  assert.strictEqual(normalizarNomeRetranca('30.11_SMTC_SOFTPRE_S02_BARCELOS PRODUCOES ARTISTICAS LTDA_#000038.pdf'), '30.11_BR_SMTC_SOFT PRE_S02_BARCELOS PRODUCOES ARTISTICAS LTDA_#000038.pdf');
});
const FORA = [
  '10.10_SMTC_S02_SOFT PRE_BARCELOS PRODUCOES ARTISTICAS LTDA_#000030.pdf', // S02 solto, sem BR_ (outubro)
  '10.11_SMTC_S01_X LTDA_#1.pdf',
  '10.11_SMTC_S02_X LTDA_#1.pdf',
  '10.11 Comprovantes - PIX (=4 reg.).PDF',
  '30.11 Comprovantes - Outros Tributos (=2 reg.).PDF',
  '10.11_BR_SMTC_SOFT PRE_S02_CONTROLE_NF_REMESSA_1.xlsx',
  '10.11_SMTC_SOFTPRE_S02_X LTDA_#1.xlsx',
  '10.11_SMTC_SOFTPRE_S01_X LTDA_#1.pdf', // identificador misturado
  'SMTC_SOFTPRE_S02_X LTDA_#1.pdf',
  '10.11_SOFTPRE_S02_X LTDA_#1.pdf',
];
t('o que não é nota no padrão continua fora', () => { for (const n of FORA) assert.strictEqual(lerRetranca(n), null, n); });
t('normalização não altera os que continuam fora', () => {
  assert.strictEqual(normalizarNomeRetranca(FORA[0]), FORA[0]); assert.strictEqual(normalizarNomeRetranca(FORA[1]), FORA[1]); assert.strictEqual(normalizarNomeRetranca(FORA[3]), FORA[3]);
});
console.log('\n' + ok + ' testes ok');
