// GeckoGuard Manifest V3 Popup — Live CoinGecko/GeckoTerminal + Solana Mainnet RPC
const SOLANA_RPC = "https://api.mainnet-beta.solana.com";
const MINT_RE = /\b[1-9A-HJ-NP-Za-km-z]{32,44}\b/;

async function fetchSolMacro() {
  try {
    const r = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd&include_24hr_change=true");
    const d = await r.json();
    const p = d?.solana?.usd;
    const ch = d?.solana?.usd_24h_change;
    if (p) {
      document.getElementById("solPrice").textContent = `SOL: $${p.toFixed(2)} (${ch >= 0 ? "+" : ""}${(ch || 0).toFixed(1)}%)`;
    }
  } catch (_) {}
}

async function fetchTrending() {
  const box = document.getElementById("trendingList");
  try {
    const r = await fetch("https://api.geckoterminal.com/api/v2/networks/solana/trending_pools?page=1");
    const d = await r.json();
    const pools = (d.data || []).slice(0, 6);
    box.innerHTML = "";
    for (const item of pools) {
      const a = item.attributes || {};
      const baseId = item.relationships?.base_token?.data?.id || "";
      const mint = baseId.replace(/^solana_/, "");
      const ch = Number(a.price_change_percentage?.h24 || 0);
      const row = document.createElement("div");
      row.className = "pool";
      row.innerHTML = `<span><strong>${a.name || "Pool"}</strong><br><span class="note">TVL $${Math.round(Number(a.reserve_in_usd || 0)).toLocaleString()}</span></span><span class="${ch >= 0 ? "ok" : "bad"}">${ch >= 0 ? "+" : ""}${ch.toFixed(1)}%</span>`;
      row.onclick = () => {
        if (mint) {
          document.getElementById("mintInput").value = mint;
          runAudit(mint);
        }
      };
      box.appendChild(row);
    }
  } catch (e) {
    box.textContent = "Failed to load CoinGecko pools: " + e.message;
  }
}

async function rpcCall(method, params) {
  const r = await fetch(SOLANA_RPC, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  return r.json();
}

async function runAudit(mint) {
  const status = document.getElementById("auditStatus");
  const body = document.getElementById("auditBody");
  status.textContent = `Auditing ${mint.slice(0, 6)}...${mint.slice(-4)} on CoinGecko & Solana Mainnet...`;
  body.innerHTML = "";
  try {
    const [cgRes, accRes, topRes] = await Promise.all([
      fetch(`https://api.geckoterminal.com/api/v2/networks/solana/tokens/${mint}`).then(r => r.json()).catch(() => ({})),
      rpcCall("getAccountInfo", [mint, { encoding: "jsonParsed" }]),
      rpcCall("getTokenLargestAccounts", [mint]),
    ]);
    const tok = cgRes?.data?.attributes || {};
    const parsed = accRes?.result?.value?.data?.parsed?.info || {};
    const mintAuth = parsed.mintAuthority;
    const freezeAuth = parsed.freezeAuthority;
    const supply = Number(parsed.supply || 0);
    const largest = (topRes?.result?.value || []).slice(0, 5);
    const top5Sum = largest.reduce((s, x) => s + Number(x.amount || 0), 0);
    const top5Pct = supply > 0 ? (top5Sum / supply) * 100 : 0;

    let safety = 100;
    if (mintAuth) safety -= 35;
    if (freezeAuth) safety -= 30;
    if (top5Pct > 50) safety -= 25;
    else if (top5Pct > 30) safety -= 12;
    const liq = Number(tok.total_reserve_in_usd || 0);
    if (liq > 0 && liq < 25000) safety -= 15;
    safety = Math.max(0, Math.min(100, safety));

    const grade = safety >= 75 ? ["SAFE", "ok"] : safety >= 45 ? ["CAUTION", "warn"] : ["HIGH RISK", "bad"];
    status.innerHTML = `<strong>${tok.name || "SPL Token"} (${tok.symbol || "?"})</strong> — <span class="${grade[1]}">${grade[0]} (${safety}/100)</span>`;
    body.innerHTML = `
      <div class="grid">
        <div class="stat"><div class="lbl">Price (CoinGecko)</div><div class="val">$${Number(tok.price_usd || 0).toPrecision(4)}</div></div>
        <div class="stat"><div class="lbl">24h Vol / Liq</div><div class="val">$${Math.round(Number(tok.volume_usd?.h24 || 0)).toLocaleString()}</div></div>
        <div class="stat"><div class="lbl">Mint Authority</div><div class="val ${mintAuth ? "bad" : "ok"}">${mintAuth ? "ACTIVE" : "REVOKED"}</div></div>
        <div class="stat"><div class="lbl">Freeze Authority</div><div class="val ${freezeAuth ? "bad" : "ok"}">${freezeAuth ? "ACTIVE" : "REVOKED"}</div></div>
        <div class="stat"><div class="lbl">Top-5 Holders</div><div class="val ${top5Pct > 40 ? "warn" : "ok"}">${top5Pct.toFixed(1)}%</div></div>
        <div class="stat"><div class="lbl">FDV (USD)</div><div class="val">$${Math.round(Number(tok.fdv_usd || 0)).toLocaleString()}</div></div>
      </div>`;
  } catch (e) {
    status.textContent = "Audit error: " + e.message;
  }
}

document.getElementById("auditBtn").onclick = () => {
  const m = document.getElementById("mintInput").value.trim();
  if (m.length >= 32) runAudit(m);
};

// Auto-detect Solana mint in active browser tab URL (DexScreener, Birdeye, Solscan, Pump.fun)
if (typeof chrome !== "undefined" && chrome.tabs) {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const url = tabs?.[0]?.url || "";
    const match = url.match(MINT_RE);
    if (match) {
      document.getElementById("mintInput").value = match[0];
      runAudit(match[0]);
    }
  });
}

fetchSolMacro();
fetchTrending();
