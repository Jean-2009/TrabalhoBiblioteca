export function filtrarAvaliacoes(lista, nota) {
  if (!nota) return lista
  return lista.filter((avaliacao) => avaliacao.nota === Number(nota))
}

// devolve apenas avaliações com nota especifica, ou todas se a nota não for informada