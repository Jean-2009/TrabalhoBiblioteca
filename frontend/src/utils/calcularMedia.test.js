import { describe, it, expect } from 'vitest'
import { calcularMedia } from './calcularMedia'

describe('calcularMedia', () => {
  it('devolve null quando não há avaliações', () => {
    expect(calcularMedia([])).toBeNull()
  })

  it('calcula a média simples', () => {
    expect(calcularMedia([{ nota: 5 }, { nota: 4 }])).toBe(4.5)
  })

  it('arredonda para 2 casas decimais', () => {
    expect(calcularMedia([{ nota: 5 }, { nota: 4 }, { nota: 4 }])).toBe(4.33)
  })
})