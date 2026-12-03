export function validarAvaliacao(dados = {}, editando = false) {
  const leitorId = dados.leitorId ?? ''
  const nota = Number(dados.nota)
  const comentario = (dados.comentario ?? '').trim()

  if (!editando && !leitorId) {
    throw new Error('Escolha o leitor.')
  }
  if (!Number.isInteger(nota) || nota < 1 || nota > 5) {
    throw new Error('A nota deve ser um número inteiro de 1 a 5.')
  }

  return { leitorId, nota, comentario }
}