const $ = id => document.getElementById(id);
let busca = "";
Pedidos.ligar($("lista"), n => "/api/pedidos/" + encodeURIComponent(n));

async function carregar() {
  const r = await Auth.call("/api/pedidos" + (busca ? "?busca=" + encodeURIComponent(busca) : ""));
  if (!r.ok) { $("lista").innerHTML = `<p class="vazio-fb">${Pedidos.esc(r.error)}</p>`; return; }
  const d = r.data;
  $("stats").innerHTML = `<div class="stat"><b>${d.totalCompras}</b><span>${d.totalCompras === 1 ? "compra realizada" : "compras realizadas"}</span></div><div class="stat"><b>${Pedidos.money(d.totalGasto)}</b><span>total gasto</span></div>`;
  $("limpar").hidden = !busca;
  $("lista").innerHTML = d.pedidos.length ? d.pedidos.map(p => Pedidos.card(p, false)).join("")
    : `<p class="vazio-fb">${busca ? "Nenhum pedido seu com esse número." : "Você ainda não fez nenhuma compra."}</p>`;
  if (busca && d.pedidos.length === 1) $("lista").querySelector("details").open = true;
}
$("buscaForm").addEventListener("submit", e => { e.preventDefault(); busca = $("busca").value.trim(); carregar(); });
$("limpar").onclick = () => { $("busca").value = busca = ""; carregar(); };
carregar();
