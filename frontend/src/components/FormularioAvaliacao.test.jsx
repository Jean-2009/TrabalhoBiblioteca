import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import FormularioAvaliacao from './FormularioAvaliacao'

const leitores = [
  { _id: 'l1', nome: 'Maria Silva' },
  { _id: 'l2', nome: 'João Souza' },
]

describe('FormularioAvaliacao', () => {
  it('pede o leitor ao enviar sem escolher, sem chamar onSalvar', async () => {
    const onSalvar = vi.fn()
    render(<FormularioAvaliacao leitores={leitores} onSalvar={onSalvar} />)

    fireEvent.click(screen.getByRole('button', { name: 'Avaliar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Escolha o leitor.')
    expect(onSalvar).not.toHaveBeenCalled()
  })

  it('envia leitor, nota numérica e comentário sem espaços nas pontas', async () => {
    const onSalvar = vi.fn().mockResolvedValue()
    render(<FormularioAvaliacao leitores={leitores} onSalvar={onSalvar} />)

    fireEvent.change(screen.getByLabelText('Leitor'), { target: { value: 'l1' } })
    fireEvent.change(screen.getByLabelText('Nota (1 a 5)'), { target: { value: '4' } })
    fireEvent.change(screen.getByLabelText('Comentário'), { target: { value: '  Muito bom ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Avaliar' }))

    await waitFor(() =>
      expect(onSalvar).toHaveBeenCalledWith({ leitorId: 'l1', nota: 4, comentario: 'Muito bom' })
    )
  })

  it('entra em modo edição com os dados preenchidos e o leitor bloqueado', () => {
    const avaliacao = { _id: 'a1', leitorId: 'l2', nota: 3, comentario: 'Ok' }
    render(
      <FormularioAvaliacao
        leitores={leitores}
        avaliacaoInicial={avaliacao}
        onSalvar={vi.fn()}
        onCancelar={vi.fn()}
      />
    )

    expect(screen.getByLabelText('Leitor')).toHaveValue('l2')
    expect(screen.getByLabelText('Leitor')).toBeDisabled()
    expect(screen.getByLabelText('Nota (1 a 5)')).toHaveValue('3')
    expect(screen.getByLabelText('Comentário')).toHaveValue('Ok')
    expect(screen.getByRole('button', { name: 'Salvar alterações' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeInTheDocument()
  })
})