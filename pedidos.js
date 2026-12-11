// Consulta de pedidos já finalizados (histórico do cliente e visão geral do administrador).
const db = require("./db");
const erro = (status, message) => Object.assign(new Error(message), { status });

// Aceita "PED-000012", "ped-12" ou só "12"
const normalizar = n => { const d = String(n || "").replace(/\D/g, ""); return d ? "PED-" + d.padStart(6, "0") : ""; };
const LIKE = s => "%" + String(s).trim().replace(/[\\%_]/g, c => "\\" + c) + "%";

const resumoDto = p => ({ numero: p.numero, criadoEm: p.criado_em, total: p.total, status: p.status, qtdItens: p.qtd_itens,
  cliente: { id: p.usuario_id, nome: p.cliente_nome, email: p.cliente_email } });
const itemDto = i => ({ produtoId: i.produto_id, nome: i.nome, icone: i.icone, preco: i.preco, quantidade: i.quantidade, granel: !!i.granel,
  subtotal: +(i.preco * i.quantidade).toFixed(2) });
const COM_QTD = "SELECT p.*, (SELECT COUNT(*) FROM item_pedido WHERE pedido_id = p.id) AS qtd_itens FROM pedido p";

async function detalhe(numero) {
  const p = await db.one(COM_QTD + " WHERE p.numero = $1", [normalizar(numero)]);
  if (!p) return null;
  return { ...resumoDto(p), usuarioId: p.usuario_id, itens: (await db.all("SELECT * FROM item_pedido WHERE pedido_id = $1 ORDER BY id", [p.id])).map(itemDto) };
}

// Histórico de uma conta: quantas compras já fez e a lista (mais recentes primeiro)
async function doUsuario(uid, busca) {
  const r = await db.one("SELECT COUNT(*) AS total, COALESCE(SUM(total), 0) AS gasto FROM pedido WHERE usuario_id = $1", [uid]);
  const pr = [uid]; let cond = "";
  if (busca && normalizar(busca)) { pr.push(normalizar(busca)); cond = " AND p.numero = $2"; }
  const rows = await db.all(COM_QTD + ` WHERE p.usuario_id = $1${cond} ORDER BY p.criado_em DESC LIMIT 200`, pr);
  return { totalCompras: r.total, totalGasto: +r.gasto.toFixed(2), pedidos: rows.map(resumoDto) };
}

// Visão do administrador: todos os pedidos, com busca (número, nome ou e-mail), filtro por cliente e paginação
async function todos({ busca, usuarioId, pagina }) {
  const cond = [], pr = [];
  if (busca && String(busca).trim()) { pr.push(LIKE(busca)); cond.push(`(p.numero ILIKE $${pr.length} OR p.cliente_nome ILIKE $${pr.length} OR p.cliente_email ILIKE $${pr.length})`); }
  if (Number(usuarioId) > 0) { pr.push(Number(usuarioId)); cond.push(`p.usuario_id = $${pr.length}`); }
  const where = cond.length ? " WHERE " + cond.join(" AND ") : "", lim = 50, off = (Math.max(1, parseInt(pagina) || 1) - 1) * lim;
  const r = await db.one(`SELECT COUNT(*) AS total, COALESCE(SUM(total), 0) AS faturamento FROM pedido p${where}`, pr);
  const rows = await db.all(COM_QTD + `${where} ORDER BY p.criado_em DESC LIMIT ${lim} OFFSET ${off}`, pr);
  return { total: r.total, faturamento: +r.faturamento.toFixed(2), porPagina: lim, pedidos: rows.map(resumoDto) };
}
module.exports = { normalizar, detalhe, doUsuario, todos, erro };
