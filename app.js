const players = window.PLAYER_DATA.trim().split("\n").map((line) => {
  const [rank, name, era, team, score] = line.split("\t");
  return {
    rank: Number(rank),
    name,
    era,
    team,
    score: Number(score),
  };
});

const teams = {
  ATL: { name: "老鹰", aliases: ["laoying", "ly"] },
  BKN: { name: "篮网", aliases: ["lanwang", "lw"] },
  BOS: { name: "凯尔特人", aliases: ["kaierteren", "ketr"] },
  CHA: { name: "黄蜂", aliases: ["huangfeng", "hf"] },
  CHI: { name: "公牛", aliases: ["gongniu", "gn"] },
  CLE: { name: "骑士", aliases: ["qishi", "qs"] },
  DAL: { name: "独行侠", aliases: ["duxingxia", "dxx", "小牛", "xiaoniu", "xn"] },
  DEN: { name: "掘金", aliases: ["juejin", "jj"] },
  DET: { name: "活塞", aliases: ["huosai", "hs"] },
  GSW: { name: "勇士", aliases: ["yongshi", "ys"] },
  HOU: { name: "火箭", aliases: ["huojian", "hj"] },
  IND: { name: "步行者", aliases: ["buxingzhe", "bxz"] },
  LAC: { name: "快船", aliases: ["kuaichuan", "kc"] },
  LAL: { name: "湖人", aliases: ["huren", "hr"] },
  MEM: { name: "灰熊", aliases: ["huixiong", "hx"] },
  MIA: { name: "热火", aliases: ["rehuo", "rh"] },
  MIL: { name: "雄鹿", aliases: ["xionglu", "xl"] },
  MIN: { name: "森林狼", aliases: ["senlinlang", "sll"] },
  NOP: { name: "鹈鹕", aliases: ["tihu", "th"] },
  NYK: { name: "尼克斯", aliases: ["nikesi", "nks"] },
  OKC: {
    name: "雷霆",
    aliases: ["leiting", "lt", "超音速", "chaoyinsu", "cys"],
  },
  ORL: { name: "魔术", aliases: ["moshu", "ms"] },
  PHI: {
    name: "76人",
    aliases: ["七六人", "qiliuren", "qslr", "76ers", "sixers"],
  },
  PHX: { name: "太阳", aliases: ["taiyang", "ty"] },
  POR: { name: "开拓者", aliases: ["kaitouzhe", "ktz"] },
  SAC: { name: "国王", aliases: ["guowang", "gw"] },
  SAS: { name: "马刺", aliases: ["maci", "mc"] },
  TOR: { name: "猛龙", aliases: ["menglong", "ml"] },
  UTA: { name: "爵士", aliases: ["jueshi", "js"] },
  WAS: { name: "奇才", aliases: ["qicai", "qc", "子弹", "zidan", "zd"] },
};

const searchInput = document.querySelector("#player-search");
const eraInput = document.querySelector("#era-search");
const teamInput = document.querySelector("#team-search");
const clearButton = document.querySelector("#clear-search");
const resultsBody = document.querySelector("#results-body");
const resultTitle = document.querySelector("#result-title");
const resultCount = document.querySelector("#result-count");
const emptyState = document.querySelector("#empty-state");
const tableWrap = document.querySelector(".table-wrap");
const suggestions = document.querySelector("#suggestions");

const popularSearches = ["詹姆斯", "杜兰特", "库里", "乔丹", "科比"];

function normalize(value) {
  return value
    .trim()
    .toLocaleLowerCase("zh-CN")
    .replaceAll("·", "-")
    .replace(/[\s_-]/g, "");
}

function getTeamSearchTerms(code) {
  const team = teams[code];
  return [code, team?.name, ...(team?.aliases ?? [])]
    .filter(Boolean)
    .map(normalize);
}

function matchesTeam(code, query) {
  if (!query) return true;
  return getTeamSearchTerms(code).some((term) => term.includes(query));
}

function formatTeam(code) {
  const name = teams[code]?.name;
  return name ? `${name} ${code}` : code;
}

function describeTeamFilter(query) {
  const matchingCodes = Object.keys(teams).filter((code) =>
    matchesTeam(code, query),
  );
  return matchingCodes.length === 1
    ? formatTeam(matchingCodes[0])
    : teamInput.value.trim();
}

function renderSuggestions() {
  suggestions.innerHTML = popularSearches
    .map(
      (name) =>
        `<button type="button" data-query="${name}">${name}</button>`,
    )
    .join("");
}

function getFilters() {
  return {
    name: normalize(searchInput.value),
    era: normalize(eraInput.value),
    team: normalize(teamInput.value),
  };
}

function renderRows() {
  const filters = getFilters();
  const hasFilters = Object.values(filters).some(Boolean);
  const matches = players.filter(
    (player) =>
      (!filters.name || normalize(player.name).includes(filters.name)) &&
      (!filters.era || normalize(player.era).includes(filters.era)) &&
      matchesTeam(player.team, filters.team),
  );
  const activeLabels = [
    filters.name && `姓名：${searchInput.value.trim()}`,
    filters.era && `年代：${eraInput.value.trim()}`,
    filters.team && `球队：${describeTeamFilter(filters.team)}`,
  ].filter(Boolean);

  clearButton.hidden = !hasFilters;
  resultTitle.textContent = hasFilters
    ? activeLabels.join(" · ")
    : "评分排行榜";
  resultCount.textContent = `共 ${matches.length} 条记录`;
  emptyState.hidden = matches.length > 0;
  tableWrap.hidden = matches.length === 0;

  resultsBody.innerHTML = matches
    .map(
      (player) => `
        <tr>
          <td><span class="rank">#${player.rank}</span></td>
          <td><strong>${player.name}</strong></td>
          <td>${player.era}</td>
          <td><span class="team">${formatTeam(player.team)}</span></td>
          <td class="score-column"><span class="score">${player.score}</span></td>
        </tr>
      `,
    )
    .join("");
}

[searchInput, eraInput, teamInput].forEach((input) => {
  input.addEventListener("input", renderRows);
});

clearButton.addEventListener("click", () => {
  searchInput.value = "";
  eraInput.value = "";
  teamInput.value = "";
  searchInput.focus();
  renderRows();
});

suggestions.addEventListener("click", (event) => {
  const button = event.target.closest("[data-query]");
  if (!button) return;

  searchInput.value = button.dataset.query;
  searchInput.focus();
  renderRows();
});

renderSuggestions();
renderRows();
