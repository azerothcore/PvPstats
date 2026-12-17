// PvPstats web interface: summary, players, battles, guilds, classes and the player/battle/guild pages.
// Data comes from api.php; texts from i18n.js; settings from window.PVPSTATS (modern.php).

const CFG = window.PVPSTATS;
// battlegrounds, level brackets and races of the configured expansion (0 Classic, 1 TBC, 2 WotLK, 3 Cataclysm)
const EXP = CFG.expansion;
const BGT = Object.fromEntries(Object.entries({1:[0,"AV",0], 2:[1,"WSG",0], 3:[2,"AB",0], 7:[3,"EotS",1], 9:[4,"SotA",2],
  30:[5,"IoC",2], 108:[6,"TP",3], 120:[7,"BfG",3]}).filter(([, v]) => v[2] <= EXP));
const BRACKET = EXP >= 3
  ? Object.fromEntries(Array.from({length:16}, (_, i) => [i + 1, i == 15 ? "85" : `${10 + i * 5}-${14 + i * 5}`]))
  : Object.fromEntries(Array.from({length:6 + EXP}, (_, i) => [i + 1, i == 5 + EXP ? `${60 + EXP * 10}` : `${10 + i * 10}-${19 + i * 10}`]));
const PERIODS = ["today", "7d", "30d", "all"];
const ALLY = [1, 3, 4, 7, 11, 22];

let L = localStorage.getItem("pvpstats-lang") || CFG.language;
const qlang = new URLSearchParams(location.search).get("lang");
if (T[qlang]) L = qlang;
if (!T[L]) L = "en";

// filters and list state
const S = {p:2, br:0, type:0, q:"", sort:"w", dir:-1, page:0, lb:0, bs:"kb", bd:-1};

// ---- helpers ----
const t = () => T[L], u = () => U[L];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num = v => Math.round(v || 0).toLocaleString(L);
// big numbers shortened (12.3K / 1.2M) with the exact figure in the tooltip
const cn = v => { v = Math.round(v || 0); return v < 10000 ? v.toLocaleString(L)
  : `<span title="${v.toLocaleString(L)}">${new Intl.NumberFormat(L, {notation:"compact", maximumFractionDigits:1}).format(v)}</span>`; };
const fm = v => v >= 1e6 ? (v/1e6).toLocaleString(L, {maximumFractionDigits:1}) + "M" : cn(v);
const pct = (a, b) => b ? Math.round(a * 100 / b) : 0;
const kd = r => (r.d ? r.kb / r.d : r.kb || 0).toFixed(2);
const bgName = type => BGT[type] ? t().bg[BGT[type][0]] : "?";
const bgThumb = (type, big) => `<img class="bgt${big ? " big" : ""}" src="data/bg/${type}.jpg" alt="${BGT[type] ? BGT[type][1] : ""}" title="${esc(bgName(type))}" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'ab sm',textContent:this.alt}))">`;
const fmtDate = ts => new Date(ts * 1000).toLocaleString(L, {dateStyle:"medium", timeStyle:"short"});
const icons = c => `<img class="ci" src="img/class/${c.class}.gif" title="${esc(t().cls[c.class])}"><img class="ci" src="img/race/${c.race}-${c.gender}.gif" title="${esc(RACES[L][c.race])}" onerror="this.style.visibility='hidden'">`;
// cross-faction servers color names by class; the others by the faction of the race
const nameColor = c => CFG.crossFaction ? CLASS_COLOR[c.class] : `var(--${ALLY.includes(+c.race) ? "ally" : "horde"})`;
const pname = c => `<a class="pl" href="#/player/${c.guid}" style="color:${nameColor(c)}">${esc(c.name)}</a>`;
const emblem = (id, cls = "gi") => `<img class="${cls}" src="emblem.php?id=${id}" alt="" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'${cls} gi0'}))">`;
const gname = (id, name) => id ? `<a class="gl" href="#/guild/${id}">${emblem(id)}<span>${esc(name)}</span></a>` : `<span class="mut">${u().noGuild}</span>`;
// winner_faction: 0 Horde, 1 Alliance, 2 none (draw)
const facIcon = f => f == 2 ? "" : `<img class="fi" src="img/${f == 1 ? "alliance" : "horde"}_min.png" alt="">`;
const facName = f => f == 2 ? t().draw : f == 1 ? t().a : t().h;
const posCell = i => `<td class="ps0"><span class="md m${i}">${i}</span></td>`;
const statBar = (v, max, cls) => `<span class="sbar ${cls}"><small>${fm(v)}</small><span class="trk"><i style="width:${max ? v * 100 / max : 0}%"></i></span></span>`;
const ARM_ICON = `<svg viewBox="0 0 16 16" width="14" height="14"><path d="M8 1 2 3v4.5C2 11 4.6 13.9 8 15c3.4-1.1 6-4 6-7.5V3z" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 4.2a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4zM5.2 11c.4-1.5 1.5-2.3 2.8-2.3s2.4.8 2.8 2.3" fill="currentColor"/></svg>`;
// {lang} and {name} placeholders; an old-style url without {name} gets the name appended, as before
const armoryUrl = name => CFG.armory.includes("{name}")
  ? CFG.armory.replace("{lang}", L).replace("{name}", encodeURIComponent(name))
  : CFG.armory.replace("{lang}", L) + encodeURIComponent(name);
const armoryBtn = (c, label) => CFG.armory ? `<a class="arm${label ? " big" : ""}" href="${esc(armoryUrl(c.name))}" target="_blank" rel="noopener" title="${u().armory}">${ARM_ICON}${label ? `<span>${u().armory}</span>` : ""}</a>` : "";

// ---- API ----
const cache = new Map();
async function api(action, params = {}) {
  const q = new URLSearchParams({action, ...params}).toString();
  // answers are kept 60 s, like the api's Cache-Control; failed requests are not kept
  const hit = cache.get(q);
  if (hit && Date.now() - hit.t < 60000)
    return hit.p;
  const p = fetch("api.php?" + q).then(r => r.ok ? r.json() : Promise.reject(r.status));
  p.catch(() => cache.get(q)?.p === p && cache.delete(q));
  cache.set(q, {t:Date.now(), p});
  return p;
}
const filters = (extra = {}) => ({period:PERIODS[S.p], bracket:S.br, type:S.type, ...extra});
const listParams = (extra = {}) => filters({sort:S.sort, dir:S.dir < 0 ? "desc" : "asc", page:S.page, ...extra});

// ---- shared pieces ----
function filterBar(opts = {}) {
  const x = u();
  const seg = t().per.map((n, i) => `<button class="${S.p == i ? "on" : ""}" onclick="S.p=${i};S.page=0;S.lb=0;route()">${n}</button>`).join("");
  const br = `<select onchange="S.br=+this.value;S.page=0;S.lb=0;route()"><option value="0">${x.bracket}: ${x.all}</option>${Object.entries(BRACKET).map(([k, v]) => `<option value="${k}" ${S.br == k ? "selected" : ""}>${x.level} ${v}</option>`).join("")}</select>`;
  const ty = `<select onchange="S.type=+this.value;S.page=0;S.lb=0;route()"><option value="0">${x.bgAll}</option>${Object.keys(BGT).map(k => `<option value="${k}" ${S.type == k ? "selected" : ""}>${bgName(k)}</option>`).join("")}</select>`;
  const q = opts.search ? `<input type="search" placeholder="${x.search}" value="${esc(S.q)}" oninput="S.q=this.value;S.page=0;renderId++;clearTimeout(window.qt);window.qt=setTimeout(()=>route(true),300)">` : "";
  return `<div class="fbar"><div class="segs">${seg}</div>${br}${ty}${q}</div>`;
}

function pager(page, pages, prop) {
  const x = u();
  return pages > 1 ? `<div class="pager"><button ${page ? "" : "disabled"} onclick="S.${prop}--;route()">${x.prev}</button><span>${x.page} ${page + 1} ${x.of} ${pages}</span><button ${page < pages - 1 ? "" : "disabled"} onclick="S.${prop}++;route()">${x.next}</button></div>` : "";
}

// sortable headers are buttons (keyboard) and the sorted one tells its direction to screen readers
const ariaSort = (on, dir) => on ? ` aria-sort="${dir < 0 ? "descending" : "ascending"}"` : "";

// server-sorted, paginated table
function table(cols, data, rowFn, pageSize = 25) {
  const head = cols.map(([key, label, cls]) => key
    ? `<th class="${cls || ""} so ${S.sort == key ? "on" : ""}"${ariaSort(S.sort == key, S.dir)}><button type="button" class="sb" onclick="S.dir=S.sort=='${key}'?-S.dir:${key == "name" ? 1 : -1};S.sort='${key}';S.page=0;route()">${label}${S.sort == key ? (S.dir < 0 ? " ▾" : " ▴") : ""}</button></th>`
    : `<th class="${cls || ""}">${label}</th>`).join("");
  if (!data.rows.length)
    return `<p class="mut ctr">${u().none}</p>`;
  const body = data.rows.map((r, i) => rowFn(r, S.page * pageSize + i + 1)).join("");
  return `<div class="tw"><table class="dt"><tr>${head}</tr>${body}</table></div>${pager(S.page, Math.ceil(data.total / pageSize), "page")}`;
}

// ---- summary ----
async function viewSummary() {
  const data = await api("summary");
  const x = t();
  const w30 = data.periods["30d"].wins, pa = w30.alliance + w30.horde ? pct(w30.alliance, w30.alliance + w30.horde) : 50;
  document.getElementById("war").innerHTML = `<img src="img/alliance.png" alt="${x.a}"><div class="big" style="color:var(--ally)">${num(w30.alliance)}</div>
    <div><div class="meter"><i style="width:${pa}%;background:var(--ally)"></i><i style="flex:1;background:var(--horde)"></i></div><div class="cap">${CFG.crossFaction ? x.cap : x.cap.split(" · ").slice(0, 2).join(" · ")}</div></div>
    <div class="big" style="color:var(--horde)">${num(w30.horde)}</div><img src="img/horde.png" alt="${x.h}">`;

  return `<div class="cols">${PERIODS.map((period, k) => {
    const d = data.periods[period], P = d.top;
    const mx = Math.max(1, ...P.map(p => Math.max(p.dmg, p.heal)));
    return `<div class="panel"><h2>${x.per[k]} <a href="#/players" onclick="S.p=${k};S.page=0">${x.more} ›</a></h2>
      <div class="kpis"><div class="kp"><div class="l">${x.kp[0]}</div><div class="v">${num(d.battles)}</div></div><div class="kp"><div class="l">${x.kp[1]}</div><div class="v">${num(d.players)}</div></div>
      <div class="kp"><div class="l">${x.kp[2]}</div><div class="v">${num(d.kb)}</div></div><div class="kp"><div class="l">${x.kp[3]}</div><div class="v"><span style="color:var(--ally)">${num(d.wins.alliance)}</span> / <span style="color:var(--horde)">${num(d.wins.horde)}</span></div></div></div>
      <h3>${x.top}</h3>${P.map((p, i) => `<div class="pr" title="${esc(x.cls[p.class])}">
        <div class="l1"><span class="md m${i + 1}">${i + 1}</span>${icons(p)}<a class="pnm" href="#/player/${p.guid}" onclick="S.p=${k}" style="color:${nameColor(p)}">${esc(p.name)}</a><b class="wv">${cn(p.w)}</b><span class="wr">${pct(p.w, p.n)}%</span></div>
        <div class="l2"><span class="cell"><small>${x.st[0]}</small><b>${cn(p.kb)}</b></span><span class="cell"><small>K/D</small><b>${kd(p)}</b></span>
          <span class="cell mt dm" title="${x.st[1]}"><small>⚔ ${fm(p.dmg)}</small><span class="trk"><i style="width:${p.dmg * 100 / mx}%"></i></span></span>
          <span class="cell mt hl" title="${x.st[2]}"><small>✚ ${fm(p.heal)}</small><span class="trk"><i style="width:${p.heal * 100 / mx}%"></i></span></span></div></div>`).join("") || `<p class="mut">${u().none}</p>`}
      ${d.guilds ? `<h3>${x.guilds}</h3>${d.guilds.map((g, i) => `<div class="row"><span class="pos">${i + 1}</span>${emblem(g.id)}<a class="tx gl2" href="#/guild/${g.id}" onclick="S.p=${k}" title="${esc(g.name)}">${esc(g.name)}</a><span class="n gold">${cn(g.w)}</span></div>`).join("")}` : ""}
      <h3>${x.bgs}</h3>${d.bgs.map(b => `<div class="row">${bgThumb(b.type)}<span class="tx">${bgName(b.type)}</span><span class="n mut">${num(b.n)}</span></div>`).join("")}</div>`;
  }).join("")}</div><p class="note">${x.note}</p>`;
}

// ---- players ----
async function viewPlayers() {
  const x = u();
  const data = await api("players", listParams({q:S.q}));
  const mx = Math.max(1, ...data.rows.map(a => Math.max(a.dmg, a.heal)));
  return `<h2 class="vt">${t().nav[1]}</h2>${filterBar({search:true})}` + table(
    [[null,"#","ps0"],["name",x.player],[null,"","armc"],[null,x.guild],["w",x.wins,"n"],["n",x.played,"n"],["rate",x.rate,"n"],["kb",x.kbL,"n"],["d",x.deaths,"n"],["kd",x.kd,"n"],["hk",x.hkL,"n"],["dmg",x.dmg],["heal",x.heal]],
    data, (a, i) => `<tr>${posCell(i)}<td class="nmc">${icons(a)}${pname(a)}</td><td class="armc">${armoryBtn(a)}</td><td class="gc">${gname(a.guild, data.guilds[a.guild])}</td>
      <td class="n gold"><b>${cn(a.w)}</b></td><td class="n mut">${cn(a.n)}</td><td class="n"><span class="wr">${pct(a.w, a.n)}%</span></td><td class="n">${cn(a.kb)}</td><td class="n mut">${cn(a.d)}</td>
      <td class="n">${kd(a)}</td><td class="n mut">${cn(a.hk)}</td><td>${statBar(a.dmg, mx, "dm")}</td><td>${statBar(a.heal, mx, "hl")}</td></tr>`);
}

async function viewPlayer(guid) {
  const x = u();
  const data = await api("player", filters({guid, page:S.lb}));
  const c = data.info, a = data.totals || {w:0, n:0, kb:0, d:0, hk:0, hon:0, dmg:0, heal:0};
  const n = a.n || 1, rate = pct(a.w, a.n), C = 2 * Math.PI * 42, mxp = Math.max(1, a.dmg, a.heal);
  const stat = (l, v, sub) => `<div class="st2"><span>${l}</span><b>${v}</b>${sub ? `<em>${sub}</em>` : ""}</div>`;
  const per = v => `${(v / n).toLocaleString(L, {maximumFractionDigits:1})} ${x.perBattle}`;
  return `<a class="back" href="#/players">${x.back}</a>
   <div class="phead"><img class="ci huge" src="img/class/${c.class}.gif"><img class="ci huge" src="img/race/${c.race}-${c.gender}.gif">
    <div><h2 class="vt" style="text-align:left;margin:0;color:${nameColor(c)}">${esc(c.name)}</h2><div class="mut">${x.level80} ${c.level} · ${RACES[L][c.race]} · ${t().cls[c.class]}</div><div>${gname(c.guild, c.guild_name)}</div></div>${armoryBtn(c, true)}</div>
   ${filterBar()}
   <div class="pstats">
    <div class="panel"><h2>${x.results}</h2><div class="res3"><svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="42"/><circle class="on" cx="50" cy="50" r="42" stroke-dasharray="${C * rate / 100} ${C}"/>
      <text x="50" y="50">${rate}%</text><text class="s" x="50" y="66">${x.rate}</text></svg>
      <div class="col">${stat(x.wins, cn(a.w))}${stat(x.losses, cn(a.n - a.w))}${stat(x.played, cn(a.n))}</div></div></div>
    <div class="panel"><h2>${x.combat}</h2><div class="g2">${stat(x.kbL, cn(a.kb), per(a.kb))}${stat(x.deaths, cn(a.d), per(a.d))}${stat(x.kd, kd(a))}${stat(x.hkL, cn(a.hk), per(a.hk))}</div></div>
    <div class="panel"><h2>${x.perf}</h2>
      <div class="pbar dm"><div><span>${x.dmg}</span><b>${fm(a.dmg)}</b></div><span class="trk"><i style="width:${a.dmg * 100 / mxp}%"></i></span><em>${fm(a.dmg / n)} ${x.perBattle}</em></div>
      <div class="pbar hl"><div><span>${x.heal}</span><b>${fm(a.heal)}</b></div><span class="trk"><i style="width:${a.heal * 100 / mxp}%"></i></span><em>${fm(a.heal / n)} ${x.perBattle}</em></div>
      ${stat(x.honor, cn(a.hon), per(a.hon))}</div>
   </div>
   <div class="two"><div class="panel"><h2>${x.byBg}</h2><table class="dt"><tr><th>${x.bg}</th><th class="n">${x.played}</th><th class="n">${x.rate}</th><th class="n">${x.kbL}</th></tr>
    ${data.byBg.map(g => `<tr><td class="bgc">${bgThumb(g.type)}<span>${bgName(g.type)}</span></td><td class="n">${num(g.n)}</td><td class="n"><span class="wr">${pct(g.w, g.n)}%</span></td><td class="n">${num(g.kb)}</td></tr>`).join("")}</table></div>
   <div class="panel"><h2>${x.lastBattles}</h2><table class="dt"><tr><th>${x.date}</th><th>${x.bg}</th><th></th><th class="n">${x.kbL}</th></tr>${data.battles.map(b => `<tr class="click" onclick="location.hash='#/battle/${b.id}'"><td class="mut">${fmtDate(b.ts)}</td><td class="bgc">${bgThumb(b.type)}<span>${bgName(b.type)}</span></td>
    <td>${b.win == 2 ? `<span class="res">${facName(2)}</span>` : b.won ? `<span class="res w">${x.won}</span>` : `<span class="res l">${x.lost}</span>`}</td><td class="n gold">${num(b.kb)}</td></tr>`).join("")}</table>
    ${pager(S.lb, Math.ceil(data.battlesTotal / 10), "lb")}</div></div>`;
}

// ---- battles ----
async function viewBattles() {
  const x = u();
  const data = await api("battles", listParams());
  return `<h2 class="vt">${t().nav[2]}</h2>${filterBar()}` + table(
    [["date",x.date],["name",x.bg],["br",x.bracket,"n"],["win",x.winner],["np",x.players,"n"],[null,x.best],[null,x.bestKb,"n"]],
    data, b => `<tr class="click" onclick="location.hash='#/battle/${b.id}'"><td class="mut">${fmtDate(b.ts)}</td><td class="bgc">${bgThumb(b.type)}<span>${bgName(b.type)}</span></td>
      <td class="n mut">${BRACKET[b.br] || b.br}</td><td>${facIcon(b.win)} ${facName(b.win)}</td><td class="n">${b.np}</td>
      <td class="nmc">${b.best ? icons(b.best) + pname(b.best) : ""}</td><td class="n gold">${b.best ? num(b.best.kb) : ""}</td></tr>`);
}

async function viewBattle(id) {
  const x = u();
  const data = await api("battle", {id});
  const b = data.battle, obj = OBJ[L][b.type] || [];
  const mx = Math.max(1, ...data.players.map(r => Math.max(r.dmg, r.heal)));
  const cols = [["name",x.player,""],["kb",x.kbL,"n"],["d",x.deaths,"n"],["hk",x.hkL,"n"],...obj.map((o, i) => ["a" + (i + 1), o, "n"]),["dmg",x.dmg,""],["heal",x.heal,""],["hon",x.honor,"n"]];
  const head = cols.map(([k, l, c]) => `<th class="${c} so ${S.bs == k ? "on" : ""}"${ariaSort(S.bs == k, S.bd)}><button type="button" class="sb" onclick="S.bd=S.bs=='${k}'?-S.bd:${k == "name" ? 1 : -1};S.bs='${k}';route()">${l}${S.bs == k ? (S.bd < 0 ? " ▾" : " ▴") : ""}</button></th>`).join("");
  const sorted = data.players.slice().sort((p, q) => { const a = p[S.bs], c = q[S.bs]; return (typeof a == "string" ? a.localeCompare(c) : (a || 0) - (c || 0)) * S.bd; });
  const team = won => { const fac = b.win == 2 ? 2 : won ? b.win : 1 - b.win;
    return `<div class="panel team ${b.win == 2 ? "" : won ? "tw1" : "tw0"}"><h2>${facIcon(fac)} ${b.win == 2 ? facName(2) : `${facName(fac)} · ${won ? x.won : x.lost}`}</h2><div class="tw"><table class="dt"><tr>${head}</tr>
    ${sorted.filter(r => b.win == 2 || !!r.won == won).map(r => `<tr><td class="nmc">${icons(r)}${pname(r)}</td><td class="n gold">${num(r.kb)}</td><td class="n mut">${num(r.d)}</td><td class="n">${num(r.hk)}</td>${obj.map((o, i) => `<td class="n">${num(r["a" + (i + 1)])}</td>`).join("")}
    <td>${statBar(r.dmg, mx, "dm")}</td><td>${statBar(r.heal, mx, "hl")}</td><td class="n mut">${num(r.hon)}</td></tr>`).join("")}</table></div></div>`; };
  return `<a class="back" href="#/battles">${x.back}</a><div class="bhead">${bgThumb(b.type, true)}<div><h2 class="vt" style="text-align:left;margin:0">${bgName(b.type)}</h2>
    <div class="mut">${fmtDate(b.ts)} · ${x.level} ${BRACKET[b.br] || b.br} · ${data.players.length} ${x.players}</div></div><div class="bwin">${facIcon(b.win)}<span>${x.winner}<b>${facName(b.win)}</b></span></div></div>
    ${b.win == 2 ? team(false) : team(true) + team(false)}`;
}

// ---- guilds ----
async function viewGuilds() {
  const x = u();
  const data = await api("guilds", listParams());
  const mx = Math.max(1, ...data.rows.map(a => Math.max(a.dmg, a.heal)));
  return `<h2 class="vt">${t().nav[3]}</h2>${filterBar()}` + table(
    [[null,"#","ps0"],["name",x.guild],["mem",x.members,"n"],["w",x.wins,"n"],["n",x.played,"n"],["rate",x.rate,"n"],["kb",x.kbL,"n"],["dmg",x.dmg],["heal",x.heal],[null,x.best],[null,x.bestW,"n"]],
    data, (a, i) => `<tr>${posCell(i)}<td class="gc">${gname(a.id, a.name)}</td><td class="n">${a.mem}</td><td class="n gold"><b>${cn(a.w)}</b></td><td class="n mut">${cn(a.n)}</td>
      <td class="n"><span class="wr">${pct(a.w, a.n)}%</span></td><td class="n">${cn(a.kb)}</td><td>${statBar(a.dmg, mx, "dm")}</td><td>${statBar(a.heal, mx, "hl")}</td>
      <td class="nmc">${a.top ? icons(a.top) + pname(a.top) : ""}</td><td class="n gold">${a.top ? num(a.top.w) : ""}</td></tr>`);
}

async function viewGuild(id) {
  const x = u();
  const data = await api("guild", listParams({id}));
  const rows = data.members, tot = data.totals, mx = Math.max(1, ...rows.map(a => Math.max(a.dmg, a.heal)));
  return `<a class="back" href="#/guilds">${x.back}</a><div class="phead">${emblem(id, "gi huge")}
    <div><h2 class="vt" style="text-align:left;margin:0">${esc(data.guild.name)}</h2><div class="mut">${num(tot.mem)} ${x.members}</div></div>
    <div class="kgrid sm"><div class="kp"><div class="l">${x.wins}</div><div class="v">${cn(tot.w)}</div></div><div class="kp"><div class="l">${x.rate}</div><div class="v">${pct(tot.w, tot.n)}%</div></div><div class="kp"><div class="l">${x.kbL}</div><div class="v">${cn(tot.kb)}</div></div></div></div>
    ${filterBar()}` + table([[null,"#","ps0"],["name",x.player],["w",x.wins,"n"],["n",x.played,"n"],["rate",x.rate,"n"],["kb",x.kbL,"n"],["kd",x.kd,"n"],["dmg",x.dmg],["heal",x.heal]],
    {rows, total:tot.mem}, (a, i) => `<tr>${posCell(i)}<td class="nmc">${icons(a)}${pname(a)}</td><td class="n gold"><b>${num(a.w)}</b></td><td class="n mut">${num(a.n)}</td><td class="n"><span class="wr">${pct(a.w, a.n)}%</span></td>
      <td class="n">${num(a.kb)}</td><td class="n">${kd(a)}</td><td>${statBar(a.dmg, mx, "dm")}</td><td>${statBar(a.heal, mx, "hl")}</td></tr>`);
}

// ---- classes ----
async function viewClasses() {
  const x = u(), names = t().cls;
  const data = await api("classes", filters());
  const cls = data.classes.filter(a => names[a.k]), races = data.races.filter(a => RACES[L][a.k]);
  const tot = cls.reduce((s, a) => s + a.players, 0) || 1;
  const mxD = Math.max(1, ...cls.map(a => Math.max(a.dmg / a.n, a.heal / a.n)));
  cls.sort((a, b) => pct(b.w, b.n) - pct(a.w, a.n));
  races.sort((a, b) => pct(b.w, b.n) - pct(a.w, a.n));
  const cards = cls.map(a => `<div class="ccard" style="--c:${CLASS_COLOR[a.k]}"><div class="ch1"><img class="ci big" src="img/class/${a.k}.gif"><b style="color:${CLASS_COLOR[a.k]}">${names[a.k]}</b><span class="wr">${pct(a.w, a.n)}%</span></div>
    <div class="clist"><div><span>${x.players}</span><b>${num(a.players)} <em>(${pct(a.players, tot)}%)</em></b></div><div><span>${x.played}</span><b>${cn(a.n)}</b></div>
    <div><span>${x.kbL} / ${x.perGame}</span><b>${(a.kb / a.n).toLocaleString(L, {maximumFractionDigits:1})}</b></div><div><span>${x.kd}</span><b>${kd(a)}</b></div></div>
    <div class="cbars"><span class="lbl">${x.dmg} / ${x.perGame}</span>${statBar(a.dmg / a.n, mxD, "dm")}<span class="lbl">${x.heal} / ${x.perGame}</span>${statBar(a.heal / a.n, mxD, "hl")}</div></div>`).join("");
  const rt = races.map(a => `<tr><td><img class="ci" src="img/race/${a.k}-0.gif" onerror="this.style.visibility='hidden'"><img class="ci" src="img/race/${a.k}-1.gif" onerror="this.style.visibility='hidden'"> ${RACES[L][a.k]}</td><td>${facIcon(ALLY.includes(a.k) ? 1 : 0)}</td>
    <td class="n">${num(a.players)}</td><td class="n mut">${cn(a.n)}</td><td class="n"><span class="wr">${pct(a.w, a.n)}%</span></td><td class="n">${(a.kb / a.n).toLocaleString(L, {maximumFractionDigits:1})}</td></tr>`).join("");
  return `<h2 class="vt">${t().nav[4]}</h2>${filterBar()}${cls.length ? `<div class="cards">${cards}</div>
    <div class="panel"><h2>${x.races}</h2><table class="dt"><tr><th>${x.races}</th><th></th><th class="n">${x.players}</th><th class="n">${x.played}</th><th class="n">${x.rate}</th><th class="n">${x.kbL} / ${x.perGame}</th></tr>${rt}</table></div>` : `<p class="mut ctr">${x.none}</p>`}`;
}

// ---- routing ----
const VIEWS = ["", "players", "battles", "guilds", "classes"];
const PAGES = {"":viewSummary, players:viewPlayers, battles:viewBattles, guilds:viewGuilds, classes:viewClasses, player:viewPlayer, battle:viewBattle, guild:viewGuild};
const DEFAULT_SORT = {battles:"date"};
let lastView = null, renderId = 0;

async function route(keepFocus) {
  const [, view = "", arg] = location.hash.split("/");
  const tab = {player:1, battle:2, guild:3}[view] ?? Math.max(0, VIEWS.indexOf(view));
  document.getElementById("nav").innerHTML = t().nav.map((n, i) => `<a class="${i == tab ? "on" : ""}" href="#/${VIEWS[i]}">${n}</a>`).join("");
  if (view != lastView) { S.sort = DEFAULT_SORT[view] || "w"; S.dir = -1; lastView = view; }

  const id = ++renderId, v = document.getElementById("view");
  const caret = keepFocus && document.activeElement && document.activeElement.type == "search" ? document.activeElement.selectionStart : null;
  let html;
  try {
    html = await (PAGES[view] || viewSummary)(arg ? +arg : undefined);
  } catch (e) {
    // a failed request is not an empty result: keep the filters and offer a retry
    const tab = VIEWS.indexOf(view);
    html = (tab > 0 ? `<h2 class="vt">${t().nav[tab]}</h2>${filterBar({search:view == "players"})}` : "")
      + `<p class="mut ctr">${u().err} <button onclick="route()">${u().retry}</button></p>`;
  }
  if (id != renderId)
    return; // a newer route() call finished first
  v.innerHTML = html;
  if (caret != null) { const i = v.querySelector("input[type=search]"); i.focus(); i.setSelectionRange(caret, caret); }
}

function render() {
  document.documentElement.lang = L;
  document.getElementById("lang").innerHTML = Object.keys(T).map(k => `<button class="${k == L ? "on" : ""}" onclick="setLang('${k}')">${FLAG[k]}${k.toUpperCase()}</button>`).join("");
  route();
}

function setLang(lang) {
  L = lang;
  localStorage.setItem("pvpstats-lang", lang);
  render();
}

window.addEventListener("hashchange", () => { S.page = 0; S.lb = 0; S.bs = "kb"; S.bd = -1; route(); window.scrollTo(0, 0); });
render();
api("summary").then(() => { if (location.hash.length > 2) viewSummary(); }); // fills the faction header on every page
