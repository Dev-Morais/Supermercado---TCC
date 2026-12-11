// Lista de pedidos (usada em "Meus pedidos" e na aba "Pedidos" do painel). Os itens carregam ao abrir cada pedido.
const Pedidos = (() => {
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = v => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const quando = ms => new Date(ms).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
  const kg = q => (+q).toLocaleString("pt-BR", { maximumFractionDigits: 3 }) + " kg";

  const card = (p, admin) => `<details class="ped" data-n="${esc(p.numero)}"><summary>
    <div><div class="p-num">${esc(p.numero)}</div>
    <div class="p-sub">${quando(p.criadoEm)} · ${p.qtdItens} ${p.qtdItens === 1 ? "item" : "itens"}${admin ? ` · ${esc(p.cliente.nome)}${p.cliente.email ? " (" + esc(p.cliente.email) + ")" : ""}` : ""}</div></div>
    <div class="p-tot">${money(p.total)}</div></summary><div class="p-itens"></div></details>`;

  // url(numero) devolve o endereço da API que traz os itens do pedido
  function ligar(lista, url) {
    lista.addEventListener("toggle", async e => {
      const d = e.target;
      if (!d.classList || !d.classList.contains("ped") || !d.open || d.dataset.ok) return;
      const box = d.querySelector(".p-itens"); box.textContent = "Carregando…";
      const r = await Auth.call(url(d.dataset.n));
      if (!r.ok) { box.textContent = r.error; return; }
      box.innerHTML = r.data.itens.map(i => `<div class="p-it"><span>${esc(i.icone)} ${esc(i.nome)}<br><small>${i.granel ? kg(i.quantidade) + " · " + money(i.preco) + "/kg" : i.quantidade + " × " + money(i.preco)}</small></span><b>${money(i.subtotal)}</b></div>`).join("")
        + `<div class="p-fim"><span>Total</span><span>${money(r.data.total)}</span></div>`;
      d.dataset.ok = 1;
    }, true); // "toggle" não sobe na árvore: captura no container
  }
  return { card, ligar, money, esc };
})();
