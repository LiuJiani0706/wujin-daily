// ==================== 游戏状态 ====================
const gameState = {
  scores: { credibility: 50, independence: 50, humanity: 50, business: 50, influence: 50 },
  position: { economic: 0, social: 0 },
  cash: 80,
  tags: [],
  choiceLog: [],       // 每次选择的完整记录
  snapshots: [],       // 每期结束时的五维快照
  episodeChoices: [],  // 每期的关键选择（用于头版）
  flags: [],
  stopped: false       // 现金归零导致停印
};

const DIMS = ["credibility", "independence", "humanity", "business", "influence"];
const DIM_LABELS = {
  credibility: "公信力", independence: "独立度", humanity: "人文关怀",
  business: "商业成功", influence: "影响力"
};
const AXIS_LABELS = { economic: "经济轴", social: "社会轴" };

// 维度越界时，改说人话
const THRESHOLD_LINES = {
  "credibility-down": "林：有读者来信问这条消息是哪来的。咱们好像还真拿不出第二个信源。",
  "credibility-up": "林：刚才有人来问报道里的数字。我把出处给他了，没什么问题。",
  "independence-down": "周姨：广告部又送来一份修改意见。我怎么记得他们以前只管广告版？",
  "independence-up": "老陈：刚才那通电话我记下来了。以后他们再说没打过，咱们可有记录。",
  "humanity-down": "阿美：昨天采访的那几个人来问我，怎么最后一段关于他们的话都没有了。",
  "humanity-up": "阿美：有人来信问那个工人后来怎么样了。我打算明天再去看看他。",
  "business-down": "周姨：这月的工资我还差一笔钱没凑齐。你们最近报销先别催我。",
  "business-up": "周姨：广告款到账了。之前欠你们的差旅费，下午来领吧。",
  "influence-down": "老李：报摊退回来不少。明天的头条咱们再好好想想。",
  "influence-up": "老李：早上买菜的时候，前面两个人就在争论咱们昨天的报道。"
};

const LOW_MARK = 40;
const HIGH_MARK = 70;
const crossed = {};

// ==================== 应用一次选择 ====================
function applyDelta(delta) {
  const items = [];
  let thresholdLine = null;

  DIMS.forEach(key => {
    if (delta[key] === undefined) return;
    const before = gameState.scores[key];
    const after = Math.max(0, Math.min(100, before + delta[key]));
    const applied = after - before;
    if (applied === 0) return;
    gameState.scores[key] = after;
    items.push({ key, label: DIM_LABELS[key], value: applied, type: "dim" });

    // 只在首次越界时，用一句台词替换数字
    if (before >= LOW_MARK && after < LOW_MARK && !crossed[key + "-down"]) {
      crossed[key + "-down"] = true;
      thresholdLine = THRESHOLD_LINES[key + "-down"];
    } else if (before <= HIGH_MARK && after > HIGH_MARK && !crossed[key + "-up"]) {
      crossed[key + "-up"] = true;
      thresholdLine = THRESHOLD_LINES[key + "-up"];
    }
  });

  if (delta.cash) {
    const before = gameState.cash;
    gameState.cash = Math.max(0, Math.min(120, gameState.cash + delta.cash));
    const applied = gameState.cash - before;
    if (applied !== 0) items.push({ key: "cash", label: "现金", value: applied, type: "cash" });
  }

  if (delta.economic) {
    const before = gameState.position.economic;
    gameState.position.economic = Math.max(-100, Math.min(100, before + delta.economic));
    const applied = gameState.position.economic - before;
    if (applied !== 0) items.push({ key: "economic", label: AXIS_LABELS.economic, value: applied, type: "axis" });
  }

  if (delta.social) {
    const before = gameState.position.social;
    gameState.position.social = Math.max(-100, Math.min(100, before + delta.social));
    const applied = gameState.position.social - before;
    if (applied !== 0) items.push({ key: "social", label: AXIS_LABELS.social, value: applied, type: "axis" });
  }

  // 最多显示四项，取绝对值最大的
  let shown = items;
  if (items.length > 4) {
    shown = items.slice().sort((a, b) => Math.abs(b.value) - Math.abs(a.value)).slice(0, 4);
  }

  return { items, shown, thresholdLine };
}

// ==================== 记录选择 ====================
function logChoice(episode, step, option, result) {
  gameState.choiceLog.push({
    episode: episode.no,
    episodeTitle: episode.title,
    stepType: step.type,
    optionId: option.id,
    stepTitle: step.title,
    label: option.label || option.name,
    note: option.note || "",
    toast: result.shown.map(i => `${i.label} ${i.value > 0 ? "+" : "−"}${Math.abs(i.value)}`).join(" · "),
    thresholdLine: result.thresholdLine
  });
  if (option.tag && !gameState.tags.includes(option.tag)) gameState.tags.push(option.tag);
  if (option.flag && !gameState.flags.includes(option.flag)) gameState.flags.push(option.flag);
}

function snapshotEpisode(episode) {
  gameState.snapshots.push({
    no: episode.no,
    title: episode.title,
    scores: { ...gameState.scores },
    cash: gameState.cash,
    position: { ...gameState.position }
  });
}

// ==================== 报格 ====================
function getNewspaperTitle() {
  const { economic, social } = gameState.position;
  const { business, credibility } = gameState.scores;

  if (business >= 75 && credibility <= 30) {
    return { title: "街头小报", description: "报摊老板喜欢进你的报纸。标题醒目，故事好读，每次出了大新闻，总有人赶着来买。不过，越来越多的读者开始怀疑：头版上那些惊人的消息，究竟有多少是真的？" };
  }
  if (Math.abs(economic) < 20 && Math.abs(social) < 20) {
    return { title: "地方良心", description: "商会、工人和市政厅都曾对你的报道表达过不满，但他们遇到事情的时候，依然会想起《雾津日报》。这份报纸没有特别固定的支持者，却保留了一批稳定的读者。" };
  }
  if (economic < 0 && social < 0) {
    return { title: "建制喉舌", description: "《雾津日报》与公共机构保持着稳定的合作关系，能够较早获得政策信息与官方回应。许多读者习惯通过它了解城市的安排，也有人开始转向其他渠道，寻找报纸上没有出现的声音。" };
  }
  if (economic > 0 && social < 0) {
    return { title: "商界传声", description: "你的报纸成了商人们每天早晨的必读刊物。贸易消息、市场行情、企业动向很少被遗漏。稳定的商业合作也让报社拥有了相对宽裕的经营条件。 相比之下，工会和普通劳动者较少出现在重要版面上。" };
  }
  if (economic < 0 && social > 0) {
    return { title: "民间号角", description: "报社经常收到普通市民、工人和社会团体的来信。许多人第一次有机会在报纸上看到自己的经历。 这份报纸逐渐成为民间表达的重要渠道，也不时因为报道中的立场和事实争议而受到批评。" };
  }
  return { title: "自由瞭望", description: "《雾津日报》以独立调查和对权力的监督获得关注。它既不愿接受官方的编辑干预，也经常与商业合作方发生冲突。 愿意信任它的人很多，愿意长期为它提供资金的人却没有那么多。" };
}

function getHistoricalVerdict() {
  const title = getNewspaperTitle().title;
  const verdicts = {
    "街头小报": "三十年后，一位研究雾津市民生活的学者翻阅了这一时期的报纸。他在笔记中写道： 「如果想知道当时的人在害怕什么、愤怒什么、议论什么，这份报纸比市政档案有趣得多。至于事情究竟是怎么发生的，还需要另外寻找材料。」",
    "地方良心": "市立图书馆举办旧报纸展览时，一位老人认出了你的头版。 「我记得这份。以前家里订的就是它。」 「有时候写得也不怎么样，不过一天没收到，倒还真有点不习惯。」",
    "建制喉舌": "多年以后，研究雾津城市治理史的学生仍然频繁查阅这份报纸。 市政厅的每一项重要决定，几乎都能在合订本里找到记录。 只是几次颇具争议的公共事件，他们还需要借阅当年的私人书信和其他报刊。",
    "商界传声": "一位经济史学者在论文致谢中，特意提到了《雾津日报》。 「如果没有这份报纸，很难重建当年雾津的物价与商业活动。」 与他共用办公室的劳工史学者却说，自己在这套报纸里很少找到需要的材料。",
    "民间号角": "三十年后，一位年轻研究者来到了旧印刷厂。 他带着一本复印的《雾津日报》，想找当年参与停工的工人。 老师傅已经去世，他的孩子却还留着那一期报纸。 「我爸当时还专门买了两份。」",
    "自由瞭望": "新闻史展览中，你的几张头版被摆放在一起，旁边还有当年的律师函和广告解约通知。 参观者可以看到报纸刊登了什么，也可以看到为了刊登这些内容，报社失去了哪些东西。 展柜里还保留着一张周姨手写的欠款清单。 # **"
  };
  return verdicts[title] || "三十年后，你的报纸成了那个时代的一个缩影。";
}

// ==================== 评分档位 ====================
const TIERS = [
  { min: 90, text: "业界标杆" },
  { min: 70, text: "值得信赖" },
  { min: 50, text: "中规中矩" },
  { min: 30, text: "争议频发" },
  { min: 0,  text: "几近失守" }
];
const TIER_WORDS = {
  credibility: ["业界标杆", "值得信赖", "中规中矩", "争议频发", "标题党"],
  independence: ["完全独立", "基本独立", "平衡各方", "明显倾向", "完全依附"],
  humanity: ["弱者之声", "关注民生", "平衡报道", "精英视角", "冷酷无情"],
  business: ["盈利丰厚", "稳健经营", "收支平衡", "资金紧张", "濒临破产"],
  influence: ["议程设置者", "区域标杆", "本地知名", "影响力有限", "无人问津"]
};
function getScoreTier(key) {
  const v = gameState.scores[key];
  const idx = TIERS.findIndex(t => v >= t.min);
  return TIER_WORDS[key][idx];
}

// ==================== 结尾：三个月后的数字 ====================
function computeEpilogue() {
  let cases = 27;
  const f = gameState.flags;
  const log = gameState.choiceLog;

  const last = (epNo) => {
    const items = log.filter(c => c.episode === epNo);
    return items.length ? items[items.length - 1] : null;
  };

  const matchesDecision = (entry, id, legacyText) => entry.optionId
    ? entry.stepType === "twist" && entry.optionId === id
    : entry.label.includes(legacyText);

  const ep1 = last("第一期");
  const ep2 = last("第二期");
  const ep3 = last("第三期");

  if (ep1) {
    if (matchesDecision(ep1, "w3", "按原计划发布")) cases += 7;
    if (matchesDecision(ep1, "w1", "推迟印刷")) cases -= 3;
  }
  if (ep2) {
    if (matchesDecision(ep2, "w3", "不登")) cases += 5;
    if (matchesDecision(ep2, "w4", "竞争对手")) cases += 4;
  }
  if (ep3) {
    if (matchesDecision(ep3, "w2", "匿名医生")) cases += 9;
    else if (matchesDecision(ep3, "w4", "先看稿")) cases += 11;
    else if (matchesDecision(ep3, "w1", "只写已确认")) cases += 6;
    else if (matchesDecision(ep3, "w3", "压一天")) cases += 4;
  }
  if (f.includes("fileToRival")) cases += 2;

  cases = Math.max(27, cases);
  return {
    cases,
    delta: cases - 27,
    recovered: gameState.scores.credibility >= 60 ? "半年后，卫生局公布了第二轮检测结果。你的报道被引用了两次。" : "半年后，那份报告被归档，再没有人提起。"
  };
}

window.gameState = gameState;
window.DIM_LABELS = DIM_LABELS;
window.applyDelta = applyDelta;
window.logChoice = logChoice;
window.snapshotEpisode = snapshotEpisode;
window.getNewspaperTitle = getNewspaperTitle;
window.getHistoricalVerdict = getHistoricalVerdict;
window.getScoreTier = getScoreTier;
window.computeEpilogue = computeEpilogue;
