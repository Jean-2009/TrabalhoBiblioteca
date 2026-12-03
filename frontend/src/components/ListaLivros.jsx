import CartaoLivro from './CartaoLivro'

function ListaLivros({ livros, onEditar, onExcluir, onAvaliar }) {
  return (
    <div className="lista">
      {livros.map((livro) => (
        <CartaoLivro
          key={livro._id}
          livro={livro}
          onEditar={onEditar}
          onExcluir={onExcluir}
          onAvaliar={onAvaliar}
        />
      ))}
    </div>
  )
}

export default ListaLivros