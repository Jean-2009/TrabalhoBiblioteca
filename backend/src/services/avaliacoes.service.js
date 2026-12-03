import * as Avaliacoes from '../models/avaliacoes.model.js';
import * as Livros from '../models/livros.model.js';
import * as Leitores from '../models/leitores.model.js';
import * as Exemplares from '../models/exemplares.model.js';
import * as Emprestimos from '../models/emprestimos.model.js';
import { AppError } from '../errors/AppError.js';

function validarNota(nota) {
  if (!Number.isInteger(nota) || nota < 1 || nota > 5) {
    throw new AppError('A nota deve ser um número inteiro de 1 a 5', 400);
  }
}

export async function criar(livroId, { leitorId, nota, comentario } = {}) {
  if (!leitorId || nota === undefined) {
    throw new AppError('Campos "leitorId" e "nota" são obrigatórios', 400);
  }
  validarNota(nota);

  const livro = await Livros.buscarPorId(livroId);
  if (!livro) {
    throw new AppError('Livro não encontrado', 404);
  }
  const leitor = await Leitores.buscarPorId(String(leitorId));
  if (!leitor) {
    throw new AppError('Leitor não encontrado', 404);
  }

  // regra: só é possível avaliar um livro que o leitor já devolveu
  const copias = await Exemplares.buscarTodas({ livroId });
  const idsCopias = copias.map((e) => String(e._id));
  const devolvidos = await Emprestimos.buscarTodas({
    leitorId: String(leitorId),
    status: 'devolvido',
    exemplarId: { $in: idsCopias },
  });
  if (devolvidos.length === 0) {
    throw new AppError('Só é possível avaliar um livro que o leitor já devolveu', 403);
  }

  // regra: a mesma pessoa não pode avaliar o mesmo livro mais de uma vez
  const existentes = await Avaliacoes.buscarTodas({ livroId, leitorId: String(leitorId) });
  if (existentes.length > 0) {
    throw new AppError('Este leitor já avaliou este livro', 409);
  }

  return Avaliacoes.inserir({
    livroId,
    leitorId: String(leitorId),
    nota,
    comentario: comentario || '',
    data: new Date(),
  });
}

export async function listarPorLivro(livroId) {
  const livro = await Livros.buscarPorId(livroId);
  if (!livro) {
    throw new AppError('Livro não encontrado', 404);
  }

  const avaliacoes = await Avaliacoes.buscarTodas({ livroId });
  const total = avaliacoes.length;
  const soma = avaliacoes.reduce((acumulado, a) => acumulado + a.nota, 0);
  const media = total > 0 ? Number((soma / total).toFixed(2)) : null;

  return { livroId, titulo: livro.titulo, total, media, avaliacoes };
}

// lista de avaliações com filtros opcionais: livroId, leitorId, nota
export async function listar({ livroId, leitorId, nota } = {}) {
  const filtro = {};
  if (livroId) filtro.livroId = livroId;
  if (leitorId) filtro.leitorId = leitorId;
  if (nota !== undefined) {
    const valor = Number(nota);
    validarNota(valor);
    filtro.nota = valor;
  }
  return Avaliacoes.buscarTodas(filtro);
}

export async function buscar(id) {
  const avaliacao = await Avaliacoes.buscarPorId(id);
  if (!avaliacao) {
    throw new AppError('Avaliação não encontrada', 404);
  }
  return avaliacao;
}

// apenas o comentário pode ser alterado, a nota não pode ser alterada
export async function atualizar(id, { nota, comentario } = {}) {
  await buscar(id);
  if (nota === undefined) {
    throw new AppError('O campo "nota" é obrigatório', 400);
  }
  validarNota(nota);
  return Avaliacoes.atualizar(id, { nota, comentario: comentario || '' });
}

export async function remover(id) {
  await buscar(id);
  await Avaliacoes.remover(id);
}