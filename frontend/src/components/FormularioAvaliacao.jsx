import { useState } from 'react'
import { validarAvaliacao } from '../utils/validarAvaliacao'

const FORM_VAZIO = { leitorId: '', nota: '5', comentario: '' }

function formInicial(avaliacao) {
  if (!avaliacao) return FORM_VAZIO
  return {
    leitorId: avaliacao.leitorId,
    nota: String(avaliacao.nota),
    comentario: avaliacao.comentario ?? '',
  }
}

function FormularioAvaliacao({ leitores, avaliacaoInicial = null, onSalvar, onCancelar }) {
  const [form, setForm] = useState(() => formInicial(avaliacaoInicial))
  const [erro, setErro] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const editando = Boolean(avaliacaoInicial)

  function alterar(e) {
    setForm((atual) => ({ ...atual, [e.target.name]: e.target.value }))
  }

  async function enviar(e) {
    e.preventDefault()
    setErro(null)

    let dados
    try {
      dados = validarAvaliacao(form, editando)
    } catch (e) {
      setErro(e.message)
      return // validação falhou: a API não é chamada
    }

    try {
      setEnviando(true)
      await onSalvar(dados)
      if (!editando) setForm(FORM_VAZIO)
    } catch (e) {
      setErro(e.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form onSubmit={enviar}>
      <div className="campo">
        <label htmlFor="leitorId">Leitor</label>
        <select
          id="leitorId"
          name="leitorId"
          value={form.leitorId}
          onChange={alterar}
          disabled={editando}
        >
          <option value="">Escolha o leitor</option>
          {leitores.map((leitor) => (
            <option key={leitor._id} value={leitor._id}>
              {leitor.nome}
            </option>
          ))}
        </select>
      </div>
      <div className="campo">
        <label htmlFor="nota">Nota (1 a 5)</label>
        <select id="nota" name="nota" value={form.nota} onChange={alterar}>
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>
      <div className="campo">
        <label htmlFor="comentario">Comentário</label>
        <textarea
          id="comentario"
          name="comentario"
          rows="3"
          value={form.comentario}
          onChange={alterar}
        />
      </div>
      <button type="submit" disabled={enviando}>
        {enviando ? 'Salvando...' : editando ? 'Salvar alterações' : 'Avaliar'}
      </button>
      {editando && (
        <button type="button" onClick={onCancelar} disabled={enviando}>
          Cancelar
        </button>
      )}
      {erro && <p role="alert" className="erro">{erro}</p>}
    </form>
  )
}

export default FormularioAvaliacao