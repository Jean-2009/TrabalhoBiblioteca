import * as AvaliacoesService from '../services/avaliacoes.service.js';

export async function criar(req, res) {
  const avaliacao = await AvaliacoesService.criar(req.params.id, req.body);
  res.status(201).json(avaliacao);
}

export async function listar(req, res) {
  const resultado = await AvaliacoesService.listarPorLivro(req.params.id);
  res.json(resultado);
}

export async function listarTodas(req, res) {
  const avaliacoes = await AvaliacoesService.listar(req.query);
  res.json(avaliacoes);
}

export async function buscar(req, res) {
  const avaliacao = await AvaliacoesService.buscar(req.params.id);
  res.json(avaliacao);
}

export async function atualizar(req, res) {
  const avaliacao = await AvaliacoesService.atualizar(req.params.id, req.body);
  res.json(avaliacao);
}

export async function remover(req, res) {
  await AvaliacoesService.remover(req.params.id);
  res.status(204).send();
}