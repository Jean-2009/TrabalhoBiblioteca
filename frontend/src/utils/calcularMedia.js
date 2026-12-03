export function calcularMedia(avaliacoes) {
  if (avaliacoes.length === 0) return null
  const soma = avaliacoes.reduce((total, avaliacao) => total + avaliacao.nota, 0)
  return Number((soma / avaliacoes.length).toFixed(2))
}