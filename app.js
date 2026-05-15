const zones = [
  "左后场", "中后场", "右后场",
  "左边路", "左肋部", "中路中场", "右肋部", "右边路",
  "禁区前沿", "禁区中路"
];

const templates = {
  "阿根廷 vs 法国（示例）": {
    teams: {
      "阿根廷": {
        shape: "4-3-3",
        players: {
          lw: "11号 左边锋", st: "9号 中锋", rw: "7号 右边锋", am: "10号 前腰", dm: "5号 后腰",
          lb: "3号 左后卫", rb: "2号 右后卫", cm: "8号 中前卫", lcb: "6号 左中卫", rcb: "4号 右中卫"
        }
      },
      "法国": {
        shape: "4-2-3-1",
        players: {
          lw: "11号 左边锋", st: "9号 中锋", rw: "7号 右边锋", am: "10号 前腰", dm: "6号 后腰",
          lb: "3号 左后卫", rb: "2号 右后卫", cm: "8号 中前卫", lcb: "4号 左中卫", rcb: "5号 右中卫"
        }
      }
    }
  }
};

const byShape = {
  "4-3-3": {
    "左后场": ["lb", "lcb", "dm"],
    "中后场": ["lcb", "rcb", "dm"],
    "右后场": ["rb", "rcb", "dm"],
    "左边路": ["lw", "lb", "cm"],
    "左肋部": ["lw", "cm", "st"],
    "中路中场": ["dm", "cm", "am"],
    "右肋部": ["rw", "am", "st"],
    "右边路": ["rw", "rb", "am"],
    "禁区前沿": ["am", "st", "cm"],
    "禁区中路": ["st", "am", "cm"]
  },
  "4-2-3-1": {
    "左后场": ["lb", "lcb", "dm"], "中后场": ["lcb", "rcb", "dm"], "右后场": ["rb", "rcb", "dm"],
    "左边路": ["lw", "lb", "am"], "左肋部": ["lw", "am", "st"], "中路中场": ["dm", "cm", "am"],
    "右肋部": ["rw", "am", "st"], "右边路": ["rw", "rb", "am"], "禁区前沿": ["am", "st", "cm"], "禁区中路": ["st", "am", "rw"]
  }
};

const riskMap = {
  "左后场": ["low", "多为组织出球"], "中后场": ["low", "更重视稳态控球"], "右后场": ["low", "以安全推进为主"],
  "左边路": ["medium", "可能传中或突破"], "右边路": ["medium", "可能传中或内切"], "中路中场": ["medium", "可能形成纵向推进"],
  "左肋部": ["high", "可直塞、倒三角、射门"], "右肋部": ["high", "可直塞、倒三角、射门"],
  "禁区前沿": ["high", "远射与撞墙高发区域"], "禁区中路": ["extreme", "直接射门区域"]
};

const tips = {
  "左边路": ["看边锋是否内切", "看左后卫是否套边"],
  "右边路": ["看边锋是否内切", "看右后卫是否套边"],
  "左肋部": ["看前腰与中锋是否撞墙", "看是否出现直塞身后"],
  "右肋部": ["看前腰与中锋是否撞墙", "看是否出现直塞身后"],
  "中路中场": ["看后腰是否转移进攻方向", "看中前卫是否前插"],
  "禁区前沿": ["看10号是否起脚或分边", "看9号是否背身做墙"],
  "禁区中路": ["看中锋抢点", "看二点球跟进"]
};

const nextAction = {
  medium: ["边路单挑后传中", "回传后再次组织", "斜传转移到弱侧"],
  high: ["肋部直塞", "倒三角回做", "禁区前沿远射"],
  extreme: ["第一时间射门", "低平球横传门前", "反抢二点球"],
  low: ["门将或中卫回传", "后腰接应转移", "边后卫稳妥推进"]
};

const els = {
  matchPreset: document.getElementById("matchPreset"), teamInPossession: document.getElementById("teamInPossession"),
  pitchZone: document.getElementById("pitchZone"), summary: document.getElementById("summary"), candidates: document.getElementById("candidates"),
  watchPoints: document.getElementById("watchPoints"), riskLevel: document.getElementById("riskLevel"), nextActions: document.getElementById("nextActions"),
  subForm: document.getElementById("subForm"), subLog: document.getElementById("subLog")
};

function init() {
  Object.keys(templates).forEach(k => els.matchPreset.add(new Option(k, k)));
  zones.forEach(z => els.pitchZone.add(new Option(z, z)));
  els.matchPreset.addEventListener("change", hydrateTeams);
  els.teamInPossession.addEventListener("change", render);
  els.pitchZone.addEventListener("change", render);
  els.subForm.addEventListener("submit", logSub);
  hydrateTeams();
}

function hydrateTeams() {
  const match = templates[els.matchPreset.value] || templates[Object.keys(templates)[0]];
  els.teamInPossession.innerHTML = "";
  Object.keys(match.teams).forEach(team => els.teamInPossession.add(new Option(team, team)));
  if (!els.pitchZone.value) els.pitchZone.value = zones[0];
  render();
}

function render() {
  const match = templates[els.matchPreset.value];
  const team = match.teams[els.teamInPossession.value];
  const zone = els.pitchZone.value;
  const roles = byShape[team.shape][zone] || [];
  const candidates = roles.map(r => team.players[r]).filter(Boolean).slice(0, 3);
  const [risk, reason] = riskMap[zone] || ["medium", "默认中等风险"];

  els.summary.textContent = `当前控球方：${els.teamInPossession.value}（${team.shape}）｜球在：${zone}`;
  els.candidates.innerHTML = candidates.map(c => `<li>${c}</li>`).join("");
  els.watchPoints.innerHTML = (tips[zone] || ["观察控球者是否向高风险区域推进"]).map(t => `<li>${t}</li>`).join("");
  els.riskLevel.className = `risk-${risk}`;
  els.riskLevel.textContent = `危险等级：${risk.toUpperCase()}（${reason}）`;
  els.nextActions.innerHTML = (nextAction[risk] || []).map(x => `<li>${x}</li>`).join("");
}

function logSub(e) {
  e.preventDefault();
  const minute = document.getElementById("minute").value;
  const off = document.getElementById("offPlayer").value;
  const on = document.getElementById("onPlayer").value;
  const item = document.createElement("li");
  item.textContent = `${minute}': ${off} ↓ / ${on} ↑`;
  els.subLog.prepend(item);
  e.target.reset();
}

init();
