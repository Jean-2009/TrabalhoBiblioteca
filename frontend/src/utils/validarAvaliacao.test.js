import { describe, it, expect } from 'vitest'
import { validarAvaliacao } from './validarAvaliacao'

describe('validarAvaliacao', () => {
  it('converte a nota para número e remove espaços do comentário', () => {
    const resultado = validarAvaliacao({ leitorId: 'l1', nota: '5', comentario: ' Ótimo ' })
    expect(resultado).toEqual({ leitorId: 'l1', nota: 5, comentario: 'Ótimo' })
  })

  it('lança erro quando o leitor não foi escolhido', () => {
    expect(() => validarAvaliacao({ leitorId: '', nota: '5' })).toThrow('Escolha o leitor.')
  })

  it('não exige o leitor no modo edição', () => {
    expect(validarAvaliacao({ nota: '3' }, true).nota).toBe(3)
  })

  it('lança erro para nota fora de 1 a 5 ou não inteira', () => {
    const mensagem = 'A nota deve ser um número inteiro de 1 a 5.'
    expect(() => validarAvaliacao({ leitorId: 'l1', nota: '0' })).toThrow(mensagem)
    expect(() => validarAvaliacao({ leitorId: 'l1', nota: '6' })).toThrow(mensagem)
    expect(() => validarAvaliacao({ leitorId: 'l1', nota: '2.5' })).toThrow(mensagem)
  })
})