import { useEffect, useState } from 'react'
import { apiGet, apiPost, apiPut, apiDelete, extrairLista } from '../api'
import FormularioAvaliacao from './FormularioAvaliacao'
import { filtrarAvaliacoes } from '../utils/filtrarAvaliacoes'
import { calcularMedia } from '../utils/calcularMedia'

function JanelaAvaliacoes({ livro, onFechar }) {
  const [avaliacoes, setAvaliacoes] = useState([])
  const [leitores, setLeitores] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)
  const [editando, setEditando] = useState(null)
  const [erroAcao, setErroAcao] = useState(null)
  const [filtroNota, setFiltroNota] = useState('')

  useEffect(() => {
    const controle = new AbortController()

    async function carregar() {
      try {
        setCarregando(true)
        setErro(null)
        // a API devolve { total, media, avaliacoes }; usamos só a lista
        const resposta = await apiGet(`/livros/${livro._id}/avaliacoes`, { signal: controle.signal })
        setAvaliacoes(resposta.avaliacoes)
        const listaLeitores = await apiGet('/leitores', { signal: controle.signal })
        setLeitores(extrairLista(listaLeitores))
      } catch (e) {
        if (e.name !== 'AbortError') {
          setErro(e.message)
        }
      } finally {
        if (!controle.signal.aborted) {
          setCarregando(false)
        }
      }
    }

    carregar()
    return () => controle.abort()
  }, [livro._id])

  async function salvar(dados) {
    if (editando) {
      // PUT edita só nota e comentário
      const atualizada = await apiPut(`/avaliacoes/${editando._id}`, {
        nota: dados.nota,
        comentario: dados.comentario,
      })
      setAvaliacoes((atual) => atual.map((a) => (a._id === atualizada._id ? atualizada : a)))
      setEditando(null)
    } else {
      const criada = await apiPost(`/livros/${livro._id}/avaliacoes`, dados)
      setAvaliacoes((atual) => [...atual, criada])
    }
  }

  async function excluir(avaliacao) {
    if (!window.confirm('Excluir esta avaliação?')) return
    setErroAcao(null)
    try {
      await apiDelete(`/avaliacoes/${avaliacao._id}`)
      setAvaliacoes((atual) => atual.filter((a) => a._id !== avaliacao._id))
      if (editando?._id === avaliacao._id) setEditando(null)
    } catch (e) {
      setErroAcao(e.message)
    }
  }

  function nomeDoLeitor(id) {
    const leitor = leitores.find((l) => l._id === id)
    return leitor ? leitor.nome : 'Leitor desconhecido'
  }

  const visiveis = filtrarAvaliacoes(avaliacoes, filtroNota)
  const media = calcularMedia(avaliacoes)

  return (
    <div className="fundo-janela">
      <div className="janela" role="dialog" aria-modal="true" aria-labelledby="titulo-janela">
        <div className="janela-topo">
          <div>
            <h2 id="titulo-janela">Avaliações</h2>
            <p>{livro.titulo}</p>
            <p className="media">
              {media === null
                ? 'Ainda sem avaliações'
                : `Média ${media} em ${avaliacoes.length} avaliação(ões)`}
            </p>
          </div>
          <button type="button" onClick={onFechar}>Fechar</button>
        </div>

        {carregando && <p className="estado">Carregando avaliações...</p>}
        {!carregando && erro && <p role="alert">Erro: {erro}</p>}

        {!carregando && !erro && (
          <>
            <h3>{editando ? 'Editar avaliação' : 'Nova avaliação'}</h3>
            <FormularioAvaliacao
              key={editando?._id ?? 'nova'}
              leitores={leitores}
              avaliacaoInicial={editando}
              onSalvar={salvar}
              onCancelar={() => setEditando(null)}
            />

            <h3>Avaliações do livro</h3>
            {avaliacoes.length > 0 && (
              <div className="campo filtro">
                <label htmlFor="filtro-nota">Filtrar por nota</label>
                <select
                  id="filtro-nota"
                  value={filtroNota}
                  onChange={(e) => setFiltroNota(e.target.value)}
                >
                  <option value="">Todas</option>
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {erroAcao && <p role="alert">{erroAcao}</p>}
            {avaliacoes.length === 0 && <p className="estado">Nenhuma avaliação ainda.</p>}
            {avaliacoes.length > 0 && visiveis.length === 0 && (
              <p className="estado">Nenhuma avaliação com essa nota.</p>
            )}

            {visiveis.map((avaliacao) => (
              <article key={avaliacao._id} className="avaliacao">
                <strong>Nota {avaliacao.nota} de 5</strong>
                <p>Leitor: {nomeDoLeitor(avaliacao.leitorId)}</p>
                {avaliacao.comentario && <p>{avaliacao.comentario}</p>}
                <div className="acoes">
                  <button type="button" onClick={() => setEditando(avaliacao)}>Editar</button>
                  <button type="button" onClick={() => excluir(avaliacao)}>Excluir</button>
                </div>
              </article>
            ))}
          </>
        )}
      </div>
    </div>
  )
}

export default JanelaAvaliacoes