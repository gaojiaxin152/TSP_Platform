import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./config.js";

const nav = [
  ["dashboard", "总览", "grid"], ["vehicles", "车辆监管", "car"], ["devices", "路侧设备", "radar"],
  ["roads", "道路管控", "route"], ["events", "事件中心", "alert"], ["v2x", "V2X 场景", "signal"],
  ["maintenance", "运维中心", "tool"], ["twin", "数字孪生", "cube"], ["features", "交付清单", "list"],
];

const icons = {
  grid: "▦", car: "◆", radar: "◉", route: "⌁", alert: "△", signal: "⌁", tool: "◇", cube: "⬡", list: "≡",
};

const vehicles = [
  { id: "RT-017", type: "RoboTaxi", status: "运营中", speed: 42, route: "示范区 A3", battery: 78, x: 23, y: 29 },
  { id: "RB-008", type: "RoboBus", status: "运营中", speed: 31, route: "接驳线 2", battery: 64, x: 58, y: 47 },
  { id: "IN-021", type: "巡检车", status: "待命", speed: 0, route: "东环路", battery: 91, x: 72, y: 24 },
  { id: "RT-029", type: "RoboTaxi", status: "告警", speed: 18, route: "示范区 B1", battery: 35, x: 42, y: 68 },
  { id: "OB-156", type: "网联车", status: "运营中", speed: 55, route: "开放路段", battery: 82, x: 80, y: 73 },
];

const devices = [
  { id: "RSU-1042", type: "RSU", area: "A3 路口", status: "在线", uptime: "99.98%", updated: "刚刚" },
  { id: "CAM-2108", type: "Camera", area: "东环路", status: "在线", uptime: "99.91%", updated: "8 秒前" },
  { id: "LDR-0317", type: "Lidar", area: "B1 路口", status: "告警", uptime: "98.74%", updated: "1 分前" },
  { id: "MEC-0009", type: "MEC", area: "边缘站 2", status: "在线", uptime: "99.99%", updated: "刚刚" },
  { id: "RDR-0612", type: "Radar", area: "西侧匝道", status: "离线", uptime: "94.20%", updated: "12 分前" },
];

const events = [
  { level: "高", title: "Lidar 点云质量下降", source: "LDR-0317", time: "14:32", state: "处理中" },
  { level: "中", title: "车辆电量低于阈值", source: "RT-029", time: "14:28", state: "待确认" },
  { level: "中", title: "Radar 连接中断", source: "RDR-0612", time: "14:21", state: "已派单" },
  { level: "低", title: "道路施工信息更新", source: "ROAD-B1", time: "13:58", state: "已发布" },
];

let state = { page: "dashboard", query: "", featureItems: [], featureFilter: "全部", toast: "", live: false };

const app = document.querySelector("#app");
const el = (tag, cls, html = "") => Object.assign(document.createElement(tag), { className: cls, innerHTML: html });
const badge = (text) => `<span class="badge ${text === "在线" || text === "运营中" || text === "已发布" ? "ok" : text === "告警" || text === "高" ? "danger" : text === "离线" ? "muted" : "warn"}">${text}</span>`;

function shell(content) {
  app.innerHTML = `
    <aside class="sidebar">
      <div class="brand"><span class="brand-mark">T</span><div><strong>TSP</strong><small>车城智控平台</small></div></div>
      <div class="scope"><span>运行域</span><b>智能网联示范区</b></div>
      <nav>${nav.map(([id, label, icon]) => `<button data-nav="${id}" class="${state.page === id ? "active" : ""}"><i>${icons[icon]}</i>${label}</button>`).join("")}</nav>
      <div class="sidebar-foot"><div><span class="pulse"></span>系统运行正常</div><small>Supabase · ${state.live ? "实时数据" : "演示数据"}</small></div>
    </aside>
    <main>
      <header><button class="mobile-menu">☰</button><div class="crumb">车城网 / <b>${nav.find(([id]) => id === state.page)?.[1]}</b></div><div class="header-actions"><label class="search">⌕<input id="global-search" placeholder="搜索车辆、设备、事件" value="${state.query}"></label><button class="icon-btn">◌<span class="notification-dot"></span></button><div class="avatar">管</div></div></header>
      <section class="content">${content}</section>
    </main>
    <div class="toast ${state.toast ? "show" : ""}">${state.toast}</div>`;
  bindShell();
}

function bindShell() {
  document.querySelectorAll("[data-nav]").forEach((button) => button.onclick = () => { state.page = button.dataset.nav; render(); });
  document.querySelector("#global-search").oninput = (e) => { state.query = e.target.value; if (state.page !== "features") state.page = "features"; render(); };
  document.querySelector(".mobile-menu").onclick = () => document.querySelector(".sidebar").classList.toggle("open");
}

function pageHead(kicker, title, desc, action = "") {
  return `<div class="page-head"><div><div class="kicker">${kicker}</div><h1>${title}</h1><p>${desc}</p></div>${action}</div>`;
}

function dashboard() {
  const throughput = [18, 25, 22, 36, 31, 49, 43, 58, 55, 71, 62, 78, 73, 86, 80, 91];
  return `${pageHead("OPERATION COMMAND", "城市交通运行态势", "融合车、路、云实时数据，提供全域监测与协同处置。", `<button class="primary" id="publish-event">＋ 发布交通事件</button>`)}
  <div class="stat-grid">
    ${[["在线车辆", "128", "+8.5%", "car"], ["路侧设备", "2,406", "99.2% 在线", "radar"], ["今日事件", "27", "21 已处置", "alert"], ["数据吞吐", "18.6", "GB/s", "signal"]].map(([l,v,d,i]) => `<article class="stat"><div class="stat-icon">${icons[i]}</div><span>${l}</span><strong>${v}</strong><small>${d}</small></article>`).join("")}
  </div>
  <div class="dashboard-grid">
    <article class="panel map-panel"><div class="panel-head"><div><h2>全域运行视图</h2><p>示范区实时车辆与路侧感知状态</p></div><div class="legend"><span><i class="green"></i>正常</span><span><i class="amber"></i>告警</span></div></div><div class="map">
      <div class="road r1"></div><div class="road r2"></div><div class="road r3"></div><div class="road r4"></div>
      ${vehicles.map(v => `<button class="map-pin ${v.status === "告警" ? "warn" : ""}" style="left:${v.x}%;top:${v.y}%" data-vehicle="${v.id}"><span>${v.type.slice(0,2)}</span><b>${v.id}</b></button>`).join("")}
      <div class="map-label l1">开放测试道路 A3</div><div class="map-label l2">智能网联示范区</div><div class="map-controls"><button>＋</button><button>−</button></div>
    </div></article>
    <article class="panel event-panel"><div class="panel-head"><div><h2>实时事件</h2><p>按优先级自动聚合</p></div><button class="text-btn" data-nav="events">查看全部 →</button></div><div class="event-list">${events.map(e => `<div class="event"><span class="event-level ${e.level}">${e.level}</span><div><b>${e.title}</b><small>${e.source} · ${e.time}</small></div>${badge(e.state)}</div>`).join("")}</div></article>
    <article class="panel chart-panel"><div class="panel-head"><div><h2>数据接入吞吐</h2><p>过去 60 分钟 · GB/s</p></div><strong class="metric">18.6 <small>GB/s</small></strong></div><div class="bars">${throughput.map((v,i) => `<i style="height:${v}%" title="${v}"><span>${i%4===0 ? `${60-i*4}m` : ""}</span></i>`).join("")}</div></article>
    <article class="panel health-panel"><div class="panel-head"><div><h2>基础设施健康度</h2><p>核心服务运行状态</p></div><span class="health-score">96.8</span></div>${[["数据接入服务",99],["边缘计算节点",96],["消息队列",98],["时空数据服务",94]].map(([n,v]) => `<div class="health-row"><span>${n}</span><div><i style="width:${v}%"></i></div><b>${v}%</b></div>`).join("")}</article>
  </div>`;
}

function tablePage(kind) {
  const isVehicles = kind === "vehicles";
  const rows = isVehicles ? vehicles : devices;
  const title = isVehicles ? "车辆运行监管" : "路侧设备管理";
  const desc = isVehicles ? "统一监管 RoboTaxi、RoboBus、巡检车和网联车辆。" : "接入并监测 Camera、Lidar、Radar、RSU 与 MEC。";
  const headers = isVehicles ? ["车辆编号","类型","状态","速度","当前线路","电量","操作"] : ["设备编号","类型","所属区域","状态","可用率","最后上报","操作"];
  return `${pageHead("ASSET CONTROL", title, desc, `<button class="primary" id="add-asset">＋ 新增${isVehicles ? "车辆" : "设备"}</button>`)}
    <article class="panel table-panel"><div class="table-tools"><div class="segmented"><button class="active">全部</button><button>在线</button><button>告警</button><button>离线</button></div><label class="search inline">⌕<input placeholder="筛选列表"></label></div><div class="table-scroll"><table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r => isVehicles ? `<tr><td><b class="mono">${r.id}</b></td><td>${r.type}</td><td>${badge(r.status)}</td><td>${r.speed} km/h</td><td>${r.route}</td><td><div class="battery"><i style="width:${r.battery}%"></i></div>${r.battery}%</td><td><button class="text-btn row-action" data-id="${r.id}">查看详情</button></td></tr>` : `<tr><td><b class="mono">${r.id}</b></td><td>${r.type}</td><td>${r.area}</td><td>${badge(r.status)}</td><td>${r.uptime}</td><td>${r.updated}</td><td><button class="text-btn row-action" data-id="${r.id}">查看详情</button></td></tr>`).join("")}</tbody></table></div></article>`;
}

function eventPage() {
  return `${pageHead("EVENT ORCHESTRATION", "交通事件中心", "统一采集、研判、发布和闭环处置道路交通事件。", `<button class="primary" id="publish-event">＋ 发布事件</button>`)}
  <div class="stat-grid compact">${[["待确认","6"],["处理中","4"],["今日已关闭","21"],["平均处置时长","8m 42s"]].map(([a,b])=>`<article class="stat"><span>${a}</span><strong>${b}</strong></article>`).join("")}</div>
  <article class="panel kanban"><div class="lane"><h3>待确认 <span>2</span></h3>${events.slice(1,3).map(eventCard).join("")}</div><div class="lane"><h3>处理中 <span>1</span></h3>${events.slice(0,1).map(eventCard).join("")}</div><div class="lane"><h3>已完成 <span>1</span></h3>${events.slice(3).map(eventCard).join("")}</div></article>`;
}
const eventCard = e => `<div class="event-card"><div>${badge(e.level)}<small>${e.time}</small></div><h4>${e.title}</h4><p>${e.source}</p><button class="text-btn row-action" data-id="${e.source}">打开处置单 →</button></div>`;

function modulePage(type) {
  const map = {
    roads: ["ROAD NETWORK", "开放测试道路管控", "管理道路、路口、施工信息与通行策略。", ["道路信息管理","路口运行监测","开放路段配置","施工与管制"]],
    v2x: ["COOPERATIVE DRIVING", "V2X 测试场景", "管理场景库、下发任务、策略与测试结果。", ["感知数据共享","协作式变道","车辆汇入","优先车辆通行"]],
    maintenance: ["DEVICE OPS", "设备运维中心", "覆盖报修、维修、远程 OTA 与预测性维护。", ["故障报修","维修工单","远程升级","AI 预测维护"]],
    twin: ["DIGITAL TWIN", "数字孪生平台", "融合 BIM、GIS 与 IoT 数据，构建园区和道路孪生视图。", ["时空数据底座","场景搭建","实时态势推演","可视化配置"]],
  };
  const [k,t,d,items] = map[type];
  return `${pageHead(k,t,d,`<button class="primary module-action">＋ 创建任务</button>`)}<div class="module-hero"><div class="orb"><i></i><i></i><i></i><span>${icons[type === "twin" ? "cube" : type === "v2x" ? "signal" : "route"]}</span></div><div><span>ACTIVE CAPABILITIES</span><strong>${items.length * 6}</strong><small>项能力已接入</small></div></div><div class="module-grid">${items.map((item,i)=>`<article class="panel module-card"><span>0${i+1}</span><h3>${item}</h3><p>${["配置策略与基础数据","查看实时运行态势","管理任务和执行记录","导出统计分析报告"][i]}</p><button class="text-btn module-action">进入模块 →</button></article>`).join("")}</div>`;
}

function featurePage() {
  const q = state.query.trim().toLowerCase();
  const filtered = state.featureItems.filter(f => (state.featureFilter === "全部" || f.subsystem === state.featureFilter) && (!q || Object.values(f).some(v => String(v).toLowerCase().includes(q))));
  const groups = [...new Set(state.featureItems.map(f => f.subsystem))].filter(Boolean);
  return `${pageHead("DELIVERY MATRIX", "平台功能交付清单", `从原始 Excel 清单同步 ${state.featureItems.length} 项平台端功能，可按模块检索和追踪。`)}
  <article class="panel feature-panel"><div class="feature-filters"><button class="chip ${state.featureFilter === "全部" ? "active" : ""}" data-filter="全部">全部</button>${groups.map(g=>`<button class="chip ${state.featureFilter === g ? "active" : ""}" data-filter="${g}">${g}</button>`).join("")}</div><div class="feature-count">显示 <b>${filtered.length}</b> 项</div><div class="feature-list">${filtered.slice(0,160).map(f=>`<div class="feature-row"><span class="row-num">${f.sourceRow}</span><div><small>${f.subsystem} / ${f.level1}</small><b>${f.feature}</b><p>${[f.category,f.group].filter(Boolean).join(" · ")}</p></div><span class="badge ok">已纳入</span></div>`).join("")}${filtered.length > 160 ? `<div class="load-note">结果较多，已展示前 160 项；请使用搜索缩小范围。</div>` : ""}</div></article>`;
}

function bindPage() {
  document.querySelectorAll("#publish-event,.module-action,#add-asset,.row-action").forEach(b => b.onclick = () => notify(b.dataset.id ? `已打开 ${b.dataset.id} 详情` : "操作已创建，等待后端确认"));
  document.querySelectorAll(".map-pin").forEach(b => b.onclick = () => { state.page = "vehicles"; state.query = b.dataset.vehicle; render(); });
  document.querySelectorAll("[data-filter]").forEach(b => b.onclick = () => { state.featureFilter = b.dataset.filter; render(); });
  document.querySelectorAll(".segmented button").forEach(b => b.onclick = () => { b.parentElement.querySelectorAll("button").forEach(x=>x.classList.remove("active")); b.classList.add("active"); });
}

function notify(message) { state.toast = message; render(); setTimeout(() => { state.toast = ""; render(); }, 1800); }

function render() {
  const pages = { dashboard, vehicles: () => tablePage("vehicles"), devices: () => tablePage("devices"), events: eventPage, roads: () => modulePage("roads"), v2x: () => modulePage("v2x"), maintenance: () => modulePage("maintenance"), twin: () => modulePage("twin"), features: featurePage };
  shell(pages[state.page]()); bindPage();
}

async function init() {
  try { state.featureItems = await fetch("./public/platform-features.json").then(r => r.json()); } catch { state.featureItems = []; }
  if (SUPABASE_PUBLISHABLE_KEY) {
    try {
      const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
      const client = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
      const { error } = await client.from("tsp_platform_settings").select("key").limit(1);
      state.live = !error;
    } catch { state.live = false; }
  }
  render();
}
init();
