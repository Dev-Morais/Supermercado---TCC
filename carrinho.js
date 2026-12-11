// Carrinho (de usuário "u:ID" ou de visitante "v:ID") e checagem de estoque. Tudo assíncrono (PostgreSQL).
const db = require("./db");
const erro = (status, message) => Object.assign(new Error(message), { status });

const produto = id => db.one("SELECT * FROM produto WHERE id = $1", [id]);
const dto = p => {
  const d = p.preco_antigo > p.preco ? Math.round((1 - p.preco / p.preco_antigo) * 100) : 0;
  return { id: p.id, base: p.base, variante: p.variante, marca: p.marca, tamanho: p.tamanho, nome: p.nome, categoria: p.categoria,
    preco: p.preco, precoAntigo: p.preco_antigo, desconto: d > 0 ? `-${d}%` : "", icone: p.icone, estoque: p.estoque, granel: !!p.granel };
};

const listar = dono => db.all(
  `SELECT p.id AS "produtoId", p.nome, p.preco, p.icone, p.estoque, p.granel, i.quantidade FROM item_carrinho i
   JOIN produto p ON p.id = i.produto_id WHERE i.dono = $1 ORDER BY i.id`, [dono]);

// Define a quantidade (0 remove). Não permite passar do estoque.
async function definir(dono, pid, qtd) {
  const p = await produto(pid);
  if (!p) throw erro(404, "Produto não encontrado.");
  qtd = Math.max(0, Math.min(Number(qtd) || 0, 99));
  qtd = p.granel ? Math.round(qtd * 20) / 20 : Math.floor(qtd); // por kg: passos de 50 g; demais: unidades inteiras
  if (qtd > 0 && p.estoque <= 0) throw erro(409, `“${p.nome}” está esgotado.`);
  if (qtd > p.estoque) throw erro(409, `Só temos ${p.granel ? Math.round(p.estoque * 100) / 100 + " kg" : p.estoque + " unidade(s)"} de “${p.nome}”.`);
  if (qtd === 0) await db.query("DELETE FROM item_carrinho WHERE dono = $1 AND produto_id = $2", [dono, pid]);
  else await db.query(`INSERT INTO item_carrinho (dono, produto_id, quantidade) VALUES ($1,$2,$3)
    ON CONFLICT (dono, produto_id) DO UPDATE SET quantidade = EXCLUDED.quantidade`, [dono, pid, qtd]);
  return listar(dono);
}
async function adicionar(dono, pid, qtd) {
  const r = await db.one("SELECT quantidade AS q FROM item_carrinho WHERE dono = $1 AND produto_id = $2", [dono, pid]);
  return definir(dono, pid, (r ? r.q : 0) + qtd);
}
const limpar = async dono => { await db.query("DELETE FROM item_carrinho WHERE dono = $1", [dono]); return []; };

// Ao entrar na conta, leva o carrinho de visitante para o carrinho do usuário
async function migrar(de, para) {
  for (const i of await listar(de)) {
    try { await adicionar(para, i.produtoId, Math.min(i.quantidade, Math.max(i.estoque, 0))); } catch (e) { /* sem estoque: ignora */ }
  }
  await limpar(de);
}

// Número do pedido: PED-000001, PED-000002... (sequencial, fácil de ditar por telefone)
const numeroPedido = id => "PED-" + String(id).padStart(6, "0");

// Finaliza: confere o estoque, baixa as quantidades, REGISTRA O PEDIDO (com os preços da hora da compra) e esvazia o carrinho.
// Tudo numa única transação. As linhas do carrinho ficam travadas (FOR UPDATE): um duplo clique no botão
// não gera dois pedidos — a segunda chamada espera, encontra o carrinho vazio e recebe erro 400.
async function finalizar(dono) {
  const previa = await listar(dono);
  if (!previa.length) throw erro(400, "Seu carrinho está vazio.");
  const problemas = previa.filter(i => i.estoque <= 0 || i.quantidade > i.estoque);
  if (problemas.length) return { problemas };
  const uid = dono.startsWith("u:") ? Number(dono.slice(2)) : null;
  return db.tx(async t => {
    const its = await t.all(`SELECT produto_id AS "produtoId", quantidade FROM item_carrinho WHERE dono = $1 ORDER BY id FOR UPDATE`, [dono]);
    if (!its.length) throw erro(400, "Seu carrinho está vazio. Se você acabou de finalizar, o pedido já foi registrado (veja “Meus pedidos”).");
    const cli = uid ? await t.one("SELECT nome, email FROM usuario WHERE id = $1", [uid]) : null;
    const linhas = [];
    for (const i of its) {
      // a condição "estoque >= qtd" impede vender o que acabou de sair (compras simultâneas)
      const r = await t.query(`UPDATE produto SET estoque = GREATEST(0, ROUND((estoque - $1)::numeric, 3)) WHERE id = $2 AND estoque >= $1
        RETURNING nome, preco, icone, granel`, [i.quantidade, i.produtoId]);
      if (r.rowCount === 0) {
        const p = await t.one("SELECT nome FROM produto WHERE id = $1", [i.produtoId]);
        throw erro(409, `“${p ? p.nome : "Um produto"}” ficou sem estoque suficiente. Confira o carrinho.`);
      }
      linhas.push({ ...r.rows[0], produtoId: i.produtoId, quantidade: i.quantidade });
    }
    const total = +linhas.reduce((a, l) => a + l.preco * l.quantidade, 0).toFixed(2), agora = Date.now();
    const id = (await t.one("SELECT nextval(pg_get_serial_sequence('pedido','id')) AS id")).id, numero = numeroPedido(id);
    await t.query(`INSERT INTO pedido (id, numero, usuario_id, dono, cliente_nome, cliente_email, total, criado_em) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [id, numero, cli ? uid : null, dono, cli ? cli.nome : "Visitante", cli ? cli.email : "", total, agora]);
    for (const l of linhas)
      await t.query(`INSERT INTO item_pedido (pedido_id, produto_id, nome, icone, preco, quantidade, granel) VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [id, l.produtoId, l.nome, l.icone, l.preco, l.quantidade, l.granel]);
    await t.query("DELETE FROM item_carrinho WHERE dono = $1", [dono]);
    return { numero, pedidoId: id, criadoEm: agora, itens: linhas.length, total, carrinho: [],
      detalhe: linhas.map(l => ({ nome: l.nome, icone: l.icone, preco: l.preco, quantidade: l.quantidade, granel: !!l.granel })) };
  });
}
module.exports = { erro, produto, dto, listar, definir, adicionar, limpar, migrar, finalizar, numeroPedido };
