# TrabalhoBiblioteca

API REST feita com Express.js para gerenciar uma biblioteca escolar: livros, exemplares, leitores, empréstimos e avaliações de livros. O repositório também contém o front-end em React que consome essa API.

**Equipe:** Sergio Horta da Silva Júnior e Jean Lucas de Alencar Santana
**Tema:** Biblioteca e empréstimo de livros (PTAS 3)

## Problema

Pequenas bibliotecas escolares costumam controlar os empréstimos em planilhas, o que causa perda de controle sobre livros atrasados, multas e a disponibilidade real de cada exemplar. Alunos e professores também seguem regras diferentes (quantidade e prazo). Esta API permite que o bibliotecário gerencie livros, exemplares, leitores e empréstimos aplicando essas regras automaticamente, e permite que os leitores avaliem os livros que já devolveram.

## Estrutura do repositório

```
TrabalhoBiblioteca/
├── backend/    API Express + MongoDB (Docker)
├── frontend/   Front-end em React (Vite) que consome a API
└── README.md
```

Cada pasta tem o seu próprio `package.json`, então instale e execute os comandos de dentro da pasta.

## Front-end (PTAC4)

**App:** Athenaeum, um catálogo de biblioteca.
**Autor do front-end:** Sergio Horta da Silva Júnior e Jean Lucas de Alencar Santana.
**Tema:** gerencia os livros da biblioteca (título, autor e ISBN) e consome o recurso `/livros` da API Express deste repositório.

**Opção de API:** A (API Express própria, do projeto PTAS3). A API está incluída neste repositório, na pasta `backend/`. URL base: `http://localhost:3000`, definida em `frontend/src/api.js`.

### Campos do livro

| Campo | Tipo | Observações |
|---|---|---|
| `_id` | string | ObjectId do MongoDB (24 caracteres hexadecimais), gerado pelo banco de dados |
| `titulo` | string | Obrigatório |
| `autor` | string | Obrigatório |
| `isbn` | string | Opcional, deve ser único |

### Rotas usadas pelo front-end

| Método | Rota | Funcionalidade | Sucesso |
|---|---|---|---|
| GET | `/livros` | Listar livros | 200, array de livros |
| POST | `/livros` | Cadastrar um livro | 201, o livro criado |
| PUT | `/livros/:id` | Editar um livro | 200, o livro atualizado |
| DELETE | `/livros/:id` | Excluir um livro | 204, sem corpo |
| GET | `/livros/:id/avaliacoes` | Listar as avaliações de um livro (`{ total, media, avaliacoes }`) | 200 |
| POST | `/livros/:id/avaliacoes` | Avaliar um livro (`leitorId`, `nota`, `comentario` opcional) | 201, a avaliação criada |
| PUT | `/avaliacoes/:id` | Editar uma avaliação (`nota` e `comentario`) | 200, a avaliação atualizada |
| DELETE | `/avaliacoes/:id` | Excluir uma avaliação | 204, sem corpo |
| GET | `/leitores` | Listar leitores (preenche o select de leitor do formulário de avaliação) | 200, array de leitores |

Os erros chegam como `{ "erro": "mensagem" }` (por exemplo, `409` quando o ISBN já existe, ao excluir um livro que tem exemplares ou quando um leitor tenta avaliar o mesmo livro duas vezes, e `403` quando o leitor ainda não devolveu um exemplar do livro), e o front-end mostra essa mensagem na página.

A API real difere do contrato genérico do enunciado (sem o prefixo `/api/v1`, listas como array puro e erros no campo `erro`). Toda a adaptação fica em `frontend/src/api.js`, o único arquivo que chama `fetch`.

### Funcionalidades

- Listagem com estados de carregando, erro e vazio, e `AbortController` na primeira requisição
- Formulário controlado com validação (nenhuma requisição é enviada com campos obrigatórios vazios)
- Edição (o formulário passa a usar `PUT`, com um botão Cancelar) e exclusão
- Busca no cliente por título ou autor (sem nova requisição)
- Janela de avaliações (botão "Avaliações" em cada cartão de livro): lista as avaliações do livro com a nota média e permite criar, editar, excluir e filtrar por nota. O leitor é escolhido em um select preenchido por `GET /leitores`; a lista é atualizada pelo estado (`[...atual, nova]`, `map` e `filter`), sem um novo `GET`. As regras de quem pode avaliar (o leitor precisa ter devolvido um exemplar, uma avaliação por leitor por livro) pertencem à API, e o front-end apenas mostra a mensagem que ela devolve
- Abas: Início, Catálogo e Regras de empréstimo (a aba de regras de empréstimo é informativa e não chama a API)

### Executando os testes

```bash
cd frontend
npm install
npm test
```

33 testes com Vitest e React Testing Library, em 9 arquivos:

- **Testes de unidade de funções puras (23):** `validarLivro` (4), `filtrarLivros` (6), `extrairLista` (3), `validarAvaliacao` (4), `filtrarAvaliacoes` (3) e `calcularMedia` (3). `validarLivro` e `validarAvaliacao` incluem testes com `toThrow`.
- **Testes de componente (10):** `CartaoLivro` (3), `FormularioLivro` (4) e `FormularioAvaliacao` (3). Eles nunca chamam a API: o callback `onSalvar` é substituído por `vi.fn()`.

O `JanelaAvaliacoes` chama a API, por isso não é testado com `jsdom`; a lógica dele está nas funções puras testadas e no formulário.

### NoSQL vs SQL

Um documento real da resposta de `GET /livros`:

```json
{
  "_id": "6afde91fd828fca6c6598296",
  "titulo": "O Cortico",
  "autor": "Aluisio Azevedo",
  "isbn": "9788508040001"
}
```

O MongoDB armazena os dados como documentos, que são objetos semelhantes a JSON: o de cima é um único livro. Os documentos são agrupados em uma coleção (aqui, `livros`), que faz o papel de uma tabela no SQL, mas os documentos de uma coleção não precisam ter os mesmos campos. Cada documento tem um `_id` gerado pelo MongoDB, um ObjectId escrito como uma string de 24 caracteres hexadecimais, enquanto bancos SQL (e o JSONPlaceholder) costumam usar um `id` numérico com autoincremento (1, 2, 3, ...). Como o `_id` é uma string e não um número, o front-end usa `livro._id` como `key` do React e em URLs como `/livros/:id`.

### Screenshots

![Aba Início](docs/screenshots/inicioFinal.png)
![Aba Catálogo](docs/screenshots/catalogoFinal.png)

## Requisitos

- Node.js 20.19 ou superior (testado com v24)
- Express 5.x (`npm list express`, dentro de `backend/`)
- Docker (executa o container do MongoDB)

## Como executar

### API (`backend/`)

1. Entre na pasta: `cd backend`
2. Copie o arquivo de ambiente: `Copy-Item .env.example .env` (PowerShell) ou `cp .env.example .env`
3. Instale as dependências: `npm install`
4. Inicie o banco de dados (MongoDB no Docker): `npm run db:up`
5. Inicie o servidor: `npm start`

O servidor roda em `http://localhost:3000`. Exemplos de requisições estão em `backend/requests.http`.

Outros scripts: `npm run dev` (reinicia ao alterar arquivos), `npm run db:down` (para o container), `npm run db:reset` (remove o container e seus dados).

### Front-end (`frontend/`)

Com a API rodando, em outro terminal:

1. Entre na pasta: `cd frontend`
2. Instale as dependências: `npm install`
3. Inicie o app: `npm run dev`

O app roda em `http://localhost:5173`.

## Estrutura do projeto (backend)

O código é organizado em camadas:

```
backend/src/
├── app.js            App Express: middlewares, rotas e tratador de erros
├── server.js         Conecta ao MongoDB e inicia o servidor
├── config/           Conexão com o banco de dados
├── routes/           Liga método + URL a um controller
├── controllers/      Leem a requisição e montam a resposta (sem regras de negócio)
├── services/         Regras de negócio e validações
├── models/           Acesso ao MongoDB (uma coleção por entidade)
├── middlewares/      Logger de requisições e tratador de erros centralizado
└── errors/           Classe AppError (mensagem + status HTTP)
```

Fluxo de uma requisição: `route -> controller -> service -> model -> MongoDB`. Os erros lançados pelos services (`AppError`) são convertidos em respostas HTTP pelo tratador de erros.


## Entidades

- **livros:** dados do livro (título, autor, ISBN)
- **exemplares:** cópias físicas de um livro (`tombo`, estado: `disponivel`, `emprestado`, `manutencao`)
- **leitores:** leitores (nome, matrícula, perfil: `aluno` ou `professor`)
- **emprestimos:** empréstimos que ligam um leitor a um exemplar (status: `ativo` ou `devolvido`)
- **avaliacoes:** avaliações de um livro feitas por um leitor (nota de 1 a 5 e comentário)

CRUD completo: livros, exemplares, leitores e avaliacoes (uma avaliação é criada e listada dentro do seu livro, e editada, excluída e consultada em `/avaliacoes`). Um livro pode ter muitos exemplares, um exemplar pode ter muitos empréstimos, e um leitor pode ter muitos empréstimos e avaliações. Um empréstimo é de um exemplar específico, mas a disponibilidade e as avaliações pertencem ao livro.

Todos os ids são strings ObjectId do MongoDB.

## Endpoints

### Livros

| Método | Rota | Descrição |
|---|---|---|
| GET | `/livros` | Listar livros (filtro `?titulo=`) |
| GET | `/livros/:id` | Buscar um livro |
| POST | `/livros` | Cadastrar um livro (`titulo` e `autor` obrigatórios, `isbn` único) |
| PUT | `/livros/:id` | Atualizar um livro |
| DELETE | `/livros/:id` | Excluir um livro (bloqueado se tiver exemplares) |
| GET | `/livros/:id/disponibilidade` | Total de exemplares e exemplares disponíveis |
| POST | `/livros/:id/avaliacoes` | Avaliar um livro (`leitorId`, `nota` de 1 a 5, `comentario` opcional) |
| GET | `/livros/:id/avaliacoes` | Listar as avaliações de um livro com o total e a nota média |

### Avaliacoes

| Método | Rota | Descrição |
|---|---|---|
| GET | `/avaliacoes` | Listar avaliações (filtros `?livroId=`, `?leitorId=`, `?nota=`) |
| GET | `/avaliacoes/:id` | Buscar uma avaliação |
| PUT | `/avaliacoes/:id` | Atualizar `nota` (1 a 5) e `comentario` |
| DELETE | `/avaliacoes/:id` | Excluir uma avaliação |

### Exemplares

| Método | Rota | Descrição |
|---|---|---|
| GET | `/exemplares` | Listar exemplares (filtro `?livroId=`) |
| GET | `/exemplares/:id` | Buscar um exemplar |
| POST | `/exemplares` | Cadastrar um exemplar (`livroId` e `tombo` único) |
| PUT | `/exemplares/:id` | Atualizar `tombo` ou `estado` |
| DELETE | `/exemplares/:id` | Excluir um exemplar (bloqueado se estiver emprestado) |

### Leitores

| Método | Rota | Descrição |
|---|---|---|
| GET | `/leitores` | Listar leitores (filtro `?perfil=`) |
| GET | `/leitores/:id` | Buscar um leitor |
| POST | `/leitores` | Cadastrar um leitor (`nome`, `matricula` única, `perfil`) |
| PUT | `/leitores/:id` | Atualizar um leitor |
| DELETE | `/leitores/:id` | Excluir um leitor (bloqueado se tiver empréstimos ativos) |
| GET | `/leitores/:id/historico` | Histórico de empréstimos de um leitor |

### Emprestimos

| Método | Rota | Descrição |
|---|---|---|
| GET | `/emprestimos` | Listar empréstimos (filtro `?status=`) |
| GET | `/emprestimos/:id` | Buscar um empréstimo |
| POST | `/emprestimos` | Criar um empréstimo (`leitorId` e `exemplarId`) |
| PATCH | `/emprestimos/:id/devolucao` | Devolver um empréstimo: libera o exemplar e calcula a multa |
| PATCH | `/emprestimos/:id/renovacao` | Renovar um empréstimo: estende a data de devolução |

Exemplo de corpo para `POST /emprestimos`:

```json
{ "leitorId": "66f1a2b3c4d5e6f7a8b9c0d1", "exemplarId": "66f1a2b3c4d5e6f7a8b9c0d2" }
```

Exemplo de corpo para `POST /livros/:id/avaliacoes`:

```json
{ "leitorId": "66f1a2b3c4d5e6f7a8b9c0d1", "nota": 5, "comentario": "Ótimo livro" }
```

Exemplo de resposta de `PATCH /emprestimos/:id/devolucao` para um empréstimo devolvido com 4 dias de atraso:

```json
{
  "status": "devolvido",
  "diasAtraso": 4,
  "multa": 2
}
```


## Regras de negócio

1. **Limite de empréstimos por perfil:** alunos podem ter até 3 empréstimos ativos (7 dias) e professores até 5 (15 dias). Exemplo: um aluno com 3 empréstimos ativos que tenta pegar um quarto recebe `409`.
2. **Bloqueio por empréstimo atrasado e multa:** um leitor com empréstimo atrasado não pode pegar novos livros nem renovar. A multa é de R$ 0,50 por dia de atraso (qualquer dia iniciado conta) e é calculada na devolução. Exemplo: um livro devolvido 3,5 dias após o prazo conta 4 dias e gera uma multa de R$ 2,00.
3. **Renovação:** estende a data de devolução pelo prazo do perfil do leitor (7 dias para alunos, 15 para professores). É bloqueada para leitores com empréstimos atrasados (`403`) e limitada a 1 renovação por empréstimo (`409`).
4. **Avaliações:** somente um leitor que já devolveu um exemplar do livro pode avaliá-lo (`403`), cada leitor avalia cada livro apenas uma vez (`409`) e a nota deve ser um inteiro de 1 a 5 (`400`). Uma avaliação pode ser editada (nota e comentário) ou excluída. Depois de uma exclusão, o leitor pode avaliar o livro novamente.
5. **Livro versus exemplar:** o empréstimo é de um exemplar específico, mas a disponibilidade e as avaliações pertencem ao livro. Um exemplar só pode ser emprestado quando o seu estado é `disponivel`.

## Formato de erro e códigos de status

Todo erro devolve um corpo JSON no formato `{ "erro": "mensagem" }`.

| Status | Significado |
|---|---|
| 200 | Sucesso |
| 201 | Recurso criado |
| 204 | Excluído, sem conteúdo |
| 400 | Dados inválidos ou ausentes (ou JSON malformado) |
| 403 | Operação bloqueada por uma regra de negócio (por exemplo, empréstimo atrasado) |
| 404 | Recurso ou rota não encontrado |
| 409 | Conflito (limite atingido, valor duplicado, exemplar indisponível) |
| 500 | Erro interno inesperado |

## Recursos opcionais

O CORS está habilitado para que um front-end servido de outra origem possa consumir a API.