'use strict';

const { tokenizar } = require('./lexer');
const { Parser } = require('./parser');
const { analisar } = require('./semantica');
const { Interpretador } = require('./interpretador');
const { PseudoError, formatarErro } = require('./erros');

const MAX_FONTE = 1_000_000;
const limpar = (fonte) => fonte.replace(/^\uFEFF/, '');

/** Texto -> AST verificada (com `programa.avisos`). Lança PseudoError se houver erro. */
function compilar(fonte) {
  const texto = limpar(fonte);
  if (texto.length > MAX_FONTE) {
    throw new PseudoError('Erro de limite', `O algoritmo é grande demais (${texto.length} caracteres; o máximo é ${MAX_FONTE}).`);
  }
  const programa = new Parser(tokenizar(texto)).programa();
  analisar(programa);
  return programa;
}

/**
 * Compila e executa. `io` = { escrever, lerLinha, avisar? }.
 * opcoes: { semAvisos, maxIteracoes, sinal }
 */
async function executar(fonte, io, opcoes = {}) {
  const texto = limpar(fonte);
  const programa = compilar(texto);
  if (!opcoes.semAvisos && io.avisar) {
    for (const a of programa.avisos) io.avisar(formatarErro(a, texto) + '\n\n');
  }
  await new Interpretador(programa, io, opcoes).executar();
}

module.exports = { compilar, executar, Interpretador, PseudoError, formatarErro, MAX_FONTE };
