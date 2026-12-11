# 🛒 SuperExpress 2.0

O **SuperExpress 2.0** é um projeto de supermercado online desenvolvido com o objetivo de facilitar a organização de listas de compras e a seleção de produtos.

O sistema possui um assistente de compras que consegue interpretar listas enviadas por texto ou imagem, identificar os produtos solicitados, consultar o estoque e adicionar os itens ao carrinho.

Durante esse processo, o assistente pode fazer perguntas sobre o tipo, a marca e o tamanho dos produtos, ajudando o usuário a encontrar exatamente o que procura.

## ✨ Funcionalidades

### 🤖 Assistente de compras
- Interpretação de listas de compras digitadas pelo usuário.
- Leitura de listas por imagem utilizando OCR (Tesseract).
- Identificação de produtos e suas variações.
- Perguntas sobre tipo, marca e tamanho dos produtos.
- Reconhecimento de quantidades, embalagens e pesos.
- Consulta da disponibilidade dos produtos no estoque.
- Sugestão de produtos semelhantes quando um item está indisponível.
- Opção de escolher o produto mais barato ou pular um item.
- Verificação do estoque antes de finalizar a compra.

### 🛍️ Loja virtual
- Catálogo de produtos organizado por categorias.
- Pesquisa e filtros de produtos.
- Sistema de favoritos.
- Carrinho de compras com atualização de quantidades.
- Exibição de preços promocionais.
- Controle de quantidade conforme o estoque disponível.
- Suporte a produtos vendidos por unidade e por peso.

### 👤 Cadastro e conta de usuário
- Cadastro de novos usuários.
- Login e autenticação.
- Armazenamento seguro de senhas utilizando scrypt.
- Perfil do usuário.
- Alteração de senha.
- Carrinho disponível mesmo sem realizar login.
- Transferência do carrinho de visitante para a conta após o login.

### ⭐ Sistema de feedback
- Envio de elogios, sugestões, dúvidas e problemas.
- Avaliação de 1 a 5 estrelas.
- Acompanhamento dos feedbacks enviados.
- Visualização das respostas recebidas.
- Acompanhamento do status das mensagens.

### 📱 Design responsivo
A interface foi desenvolvida para se adaptar a diferentes tamanhos de tela:
- **Computador:** vitrine com até 6 colunas.
- **Tablet:** vitrine com até 4 colunas.
- **Celular:** vitrine com 2 colunas, botões maiores e assistente em tela cheia.

---

## 🧠 Como funciona o assistente?

O principal objetivo do assistente é ajudar o usuário a montar seu carrinho sem precisar procurar cada produto manualmente.

Por exemplo, ao informar:

`2 caixas de leite`

O assistente pode perguntar:
1. Qual tipo de leite você deseja? Integral ou desnatado?
2. Qual marca prefere?
3. Qual tamanho deseja?

Depois das respostas, o sistema consulta o estoque e adiciona os produtos ao carrinho.

Se algum produto estiver indisponível, o assistente apresenta alternativas para substituição ou permite remover o item da lista.

### Reconhecimento de quantidades

O sistema consegue interpretar diferentes formatos de listas de compras:

| Entrada | Interpretação |
|---|---|
| 2 pacotes de arroz | 2 unidades de arroz |
| 5 kg de feijão | 5 pacotes de 1 kg |
| 2 litros de leite | 2 unidades de 1 litro |
| 1 dúzia de ovos | 1 caixa com 12 ovos |
| 300 g de maçã | 0,300 kg de maçã |
| 2 pacotes de macarrão | 2 unidades, com identificação das variações |

Para produtos vendidos por peso, também é possível selecionar quantidades fracionadas, como 300 g, 500 g, 1 kg ou 1,5 kg.

O assistente aceita listas com marcadores, numeração, abreviações e quantidades escritas por extenso.

---

## 🛠️ Tecnologias utilizadas

| Tecnologia | Utilização |
|---|---|
| HTML5 | Estrutura das páginas |
| CSS3 | Estilização e responsividade |
| JavaScript | Funcionalidades e interatividade |
| Node.js | Desenvolvimento do servidor |
| PostgreSQL | Banco de dados |
| Tesseract OCR | Reconhecimento de texto em imagens |
| npm | Gerenciamento de dependências |

## 📂 Estrutura do projeto

```text
SuperExpress-2.0/
│
├── public/              # Páginas da aplicação
│   ├── css/
│   │   └── app.css
│   ├── login.html
│   ├── cadastro.html
│   ├── perfil.html
│   └── ...
│
├── server.js            # Servidor e rotas da aplicação
├── chat.js              # Lógica do assistente de compras
├── matcher.js           # Identificação dos produtos
├── carrinho.js          # Gerenciamento do carrinho
├── db.js                # Conexão e estrutura do banco
├── produtos.csv         # Catálogo de produtos
├── .env.example         # Exemplo de configuração
└── package.json         # Dependências do projeto