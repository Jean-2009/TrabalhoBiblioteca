import { describe, it, expect } from 'vitest'
import { filtrarAvaliacoes } from './filtrarAvaliacoes'

const lista = [
  { _id: '1', nota: 5 },
  { _id: '2', nota: 3 },
  { _id: '3', nota: 5 },
]

describe('filtrarAvaliacoes', () => {
  it('devolve todas quando nenhuma nota foi escolhida', () => {
    expect(filtrarAvaliacoes(lista, '')).toEqual(lista)
  })

  it('filtra pela nota, mesmo recebida como texto', () => {
    expect(filtrarAvaliacoes(lista, '5').map((a) => a._id)).toEqual(['1', '3'])
  })

  it('devolve lista vazia quando nenhuma avaliação tem a nota', () => {
    expect(filtrarAvaliacoes(lista, '1')).toEqual([])
  })
})