function Inicio({ onMudar }) {
  return (
    <section className="aba">
      <div className="hero">
        <h1>Onde cada livro espera por você</h1>
        <p>
          Consulte o acervo, cadastre novos títulos e mantenha o catálogo da
          biblioteca em ordem.
        </p>
        <div className="acoes">
          <button type="button" className="cheio" onClick={() => onMudar('catalogo')}>
            Explorar o catálogo
          </button>
          <button type="button" onClick={() => onMudar('emprestimos')}>
            Como pedir emprestado
          </button>
        </div>
      </div>
    </section>
  )
}

export default Inicio