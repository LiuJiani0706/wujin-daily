/* =========================================================
   雾津日报 · 版面原型
   复用 ../src/data.js 与 ../src/engine.js（window 全局）
   ========================================================= */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var stage = $('#stage');
  var panelInner = $('#panelInner');
  var overlay = $('#overlay');

  /* ---------------- 运行时状态 ---------------- */
  var epIndex = 0;
  var stepIndex = 0;
  var curEpisode = null;
  var curStep = null;
  var locked = false;
  var lastHeadline = '';
  var cashShown = 0;

  var NODE_OF_TYPE = { topic: 0, frame: 1, headline: 1, reporter: 2, pressure: 3, twist: 4 };
  var TAG_OF_TYPE = { topic: null, frame: '框架', headline: '标题', reporter: '记者', pressure: '压力', twist: '反转' };
  var PICK_LABEL = {
    topic: '选择此选题', frame: '选择此框架', headline: '选择此标题',
    reporter: '派他前往', pressure: '这样回复', twist: '作此决定'
  };
  var SAY = {
    topic: "先定头条，楼下等着排版呢。",
    frame: "这篇稿子从哪儿写起？给记者一个方向。",
    headline: "标题再看一遍。没问题就送下去。",
    reporter: "今天这条，交给谁？",
    pressure: "电话转给你了。你自己跟他说吧。",
    twist: "还有四十分钟。要改稿，我现在就去通知楼下。"
  };

  /* =========================================================
     初始化
     ========================================================= */
  function init(index) {
    var checkpoint = index === 'resume' ? EditionCheckpoint.read() : null;
    if (checkpoint) index = checkpoint.index;
    epIndex = Number.isInteger(index) && GAME_DATA.episodes[index] ? index : 0;
    var presets = [
      { scores: [78, 62, 85, 51, 67], cash: 80 },
      { scores: [76, 64, 81, 49, 69], cash: 70 },
      { scores: [79, 65, 82, 47, 72], cash: 64 }
    ];
    var preset = presets[epIndex] || presets[0];
    gameState.scores = Object.fromEntries(DIMS.map(function (key, i) { return [key, preset.scores[i]]; }));
    gameState.cash = preset.cash;
    gameState.position = { economic: 12, social: -8 };

    if (checkpoint) {
      Object.assign(gameState, checkpoint.state);
      Object.assign(crossed, checkpoint.thresholds);
      lastHeadline = checkpoint.headline;
    }

    renderStats();
    updateCash(false);
    updateCompass();
    if (checkpoint) {
      curEpisode = GAME_DATA.episodes[epIndex];
      showIssueHeading();
      showEdition(true);
    } else startEpisode();
  }

  function initFromUrl() {
    var params = new URLSearchParams(location.search);
    init(params.has('resume') ? 'resume' : Number(params.get('episode')) - 1);
  }

  var SHORT_LABEL = { credibility: '公信', independence: '独立', humanity: '关怀', business: '商业', influence: '影响' };
  var SCORE_NOTES = ['读者对报道的信任', '报社抵住外部干预的能力', '报道对当事人处境的顾及', '报纸吸引读者和广告主的能力', '报道推动公众讨论的能力'];
  function scorePoints(values) {
    return values.map(function (value, i) {
      var angle = -Math.PI / 2 + i * Math.PI * 2 / values.length;
      return [53 + Math.cos(angle) * .46 * value, 53 + Math.sin(angle) * .46 * value].join(',');
    }).join(' ');
  }

  function drawScoreRadar() {
    $('#scoreRadarFill').setAttribute('points', scorePoints(DIMS.map(function (key) { return gameState.scores[key]; })));
  }

  function renderStats() {
    $('#scoreRadarGrid').innerHTML = [25, 50, 75, 100].map(function (ring) {
      return '<polygon points="' + scorePoints(DIMS.map(function () { return ring; })) + '"></polygon>';
    }).join('');
    drawScoreRadar();
    $('#stats').innerHTML = DIMS.map(function (key) {
      return '<div class="stat" data-key="' + key + '" title="' + DIM_LABELS[key] + '">' +
        '<span class="name"><span class="score-short">' + SHORT_LABEL[key] + '</span><span class="score-full">' +
        DIM_LABELS[key] + '</span></span><strong class="val">' + gameState.scores[key] +
        '</strong><span class="stat-change" aria-hidden="true"></span></div>';
    }).join('');
    $('#scoreNotes').innerHTML = DIMS.map(function (key, i) {
      return '<div><b>' + DIM_LABELS[key] + '</b>　' + SCORE_NOTES[i] + '</div>';
    }).join('');
  }

  $('#scoreHelp').onclick = function () {
    var notes = $('#scoreNotes');
    notes.hidden = !notes.hidden;
    this.setAttribute('aria-expanded', String(!notes.hidden));
  };

  function updateStats(before) {
    drawScoreRadar();
    DIMS.forEach(function (key) {
      var cell = $('.stat[data-key="' + key + '"]');
      var current = gameState.scores[key];
      var delta = current - before[key];
      var change = cell.querySelector('.stat-change');
      cell.querySelector('.val').textContent = current;
      clearTimeout(change.timer);
      change.textContent = '';
      if (!delta) return;
      change.textContent = (delta > 0 ? '+' : '−') + Math.abs(delta);
      change.dataset.direction = delta > 0 ? 'up' : 'down';
      change.timer = setTimeout(function () { change.textContent = ''; }, 2000);
    });
  }

  /* ---------------- 现金 / 立场 ---------------- */
  function formatMoney(n) {
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function updateCash(animate) {
    var target = gameState.cash * 155;
    var el = $('#cashNum');
    var box = $('#cashBox');

    if (animate) {
      box.classList.remove('flash');
      void box.offsetWidth;
      box.classList.add('flash');
    }

    var from = cashShown || target;
    var start = performance.now();
    var dur = 520;
    function tick(now) {
      var p = Math.min(1, (now - start) / dur);
      var v = from + (target - from) * (1 - Math.pow(1 - p, 3));
      el.textContent = formatMoney(v);
      if (p < 1) requestAnimationFrame(tick);
      else { cashShown = target; el.textContent = formatMoney(target); }
    }
    requestAnimationFrame(tick);
  }

  function updateCompass() {
    var dot = $('#compassDot');
    if (!dot) return;
    var x = 50 + gameState.position.economic * 0.42;
    var y = 26 - gameState.position.social * 0.18;
    dot.setAttribute('cx', Math.max(9, Math.min(91, x)).toFixed(1));
    dot.setAttribute('cy', Math.max(8, Math.min(44, y)).toFixed(1));
  }

  /* ---------------- 台词打字机 ---------------- */
  function say(text) {
    $('#line').textContent = text;
  }

  var TUTORIAL = {
    topic: "三份选题都在这儿。你先看看，哪一条值得放在今天的头版。",
    frame: "选题定了。记者还等着你的采访指令。",
    headline: "标题不能太长。排字工刚才已经上来催过一次了。",
    reporter: "三个人手上都有活。你挑一个负责今天的头条。",
    pressure: "商会找你。说是问候你父亲，聊着聊着就说到今天的头条了。"
  };

  var RETURNING_STORIES = {
    t1: { speaker: '周姨', quote: "商会送了份行业账，说昨天的粮价稿写得不错。你让小周看看，外包那项我没算明白。", option: 't2', dimension: 'credibility', change: 3, material: "商会提供的印刷行业账目。" },
    t2: { speaker: '阿美', quote: "昨天有人看了报纸去问怎么捐药。救援站想在明天登个募集公告，咱们还印吗？", option: 't3', dimension: 'humanity', change: 3, material: "救援站来信。" },
    t3: { speaker: '老陈', quote: "老师傅拿着昨天的报纸来了，说咱们也该给自己厂里的人算算。喏，夜班工资单。", option: 't1', dimension: 'credibility', change: 3, material: "印刷车间夜班工资单。" }
  };

  function returningStory() {
    if (epIndex !== 1) return null;
    var choice = gameState.choiceLog.find(function (item) {
      return item.episode === GAME_DATA.episodes[0].no && item.stepType === 'topic';
    });
    return choice ? RETURNING_STORIES[choice.optionId] : null;
  }

  function showIssueHeading() {
    $('.corner-left').textContent = curEpisode.day + ' · ' + curEpisode.time;
    $('.issue-name').textContent = '雾津日报 · ' + curEpisode.no;
  }

  function startEpisode() {
    curEpisode = GAME_DATA.episodes[epIndex];
    stepIndex = 0;
    curStep = null;
    lastHeadline = '';
    gameState.issueOpeningScores = { ...gameState.scores };
    showIssueHeading();
    if (epIndex === 0) { renderStep(); return; }

    var carry = returningStory();
    panelInner.innerHTML = '<div class="step-eyebrow">今日简报</div><h2 class="step-title">' +
      curEpisode.title + '</h2><div class="brief-copy">' + curEpisode.intro.map(function (paragraph) {
        return '<p>' + paragraph + '</p>';
      }).join('') + '</div>' +
      (carry ? speakerLine(carry.speaker, '昨天的头版', carry.quote, 'cross-issue') : '') +
      '<button class="btn-next brief-start">开始截稿</button>';
    panelInner.querySelector('.btn-next').onclick = renderStep;
    syncSteps();
    say('先看看编辑部送来的消息。');
  }

  var CAST = {
    '老李': ['li', '副主编'],
    '小周': ['zhou', '数据记者'],
    '阿美': ['mei', '叙事记者'],
    '老陈': ['chen', '调查记者'],
    '林': ['lin', '文字编辑'],
    '周姨': ['aunt', '报社同事']
  };

  function portrait(name, source) {
    var person = CAST[name];
    if (person) return '<span class="cast-portrait cast-' + person[0] + '" aria-hidden="true"></span>';
    var paths = source === 'call'
      ? '<path d="m5 3 4 4-2 2c1.7 3.5 4.5 6.3 8 8l2-2 4 4-1.4 2.1c-1.4 1.7-7.2-.4-12.7-5.9S-.4 3.9 1.3 2.5L3 1z"/>'
      : '<path d="M4 3h16v18H4zM8 8h8m-8 4h8m-8 4h5"/>';
    return '<span class="cast-portrait offstage" aria-hidden="true"><svg viewBox="0 0 24 24">' + paths + '</svg></span>';
  }

  function speakerLine(name, role, line, kind, action) {
    return '<div class="speaker-line ' + kind + '">' + portrait(name, kind === 'incoming-call' ? 'call' : 'record') +
      '<div class="speaker-copy"><div><b>' + name + '</b>' + (role ? '<span>' + role + '</span>' : '') +
      '</div><p>' + line + '</p></div>' + (action || '') + '</div>';
  }

  function renderStep() {
    if (stepIndex >= curEpisode.steps.length) { showEpisodeEnd(); return; }
    curStep = curEpisode.steps[stepIndex];
    locked = false;

    var parts = curStep.title.split('·');
    var eyebrow = (stepIndex + 1) + ' / ' + curEpisode.steps.length + '　' + parts[0].trim();
    var title = parts.slice(1).join('·').trim() || parts[0].trim();

    var lesson = epIndex === 0 && TUTORIAL[curStep.type];
    var carry = curStep.type === 'topic' && returningStory();
    var source = carry ? speakerLine(carry.speaker, '昨天的头版', carry.quote, 'cross-issue') : curStep.content
      ? speakerLine(curStep.from || '编辑部收到的消息', curStep.role || '信源', curStep.preview || curStep.content,
        curStep.type === 'pressure' && !curStep.channel ? 'incoming-call' : 'incoming-record',
        curStep.preview ? '<button class="open-brief" type="button">查看原文</button>' : '')
      : speakerLine('老李', CAST['老李'][1], lesson || curStep.hint || SAY[curStep.type], 'editor-note');

    panelInner.classList.remove('in');
    panelInner.innerHTML =
      '<div class="step-eyebrow">' + eyebrow + '</div>' +
      '<h2 class="step-title">' + titleChars(title) + '</h2>' +
      source +
      '<div class="options">' + curStep.options.map(cardHTML).join('') + '</div>';

    void panelInner.offsetWidth;
    panelInner.classList.add('in');

    var brief = panelInner.querySelector('.open-brief');
    if (brief) brief.onclick = function () {
      var dialog = $('#draftDialog');
      dialog.querySelector('h3').textContent = curStep.from || '编辑部收到的消息';
      dialog.querySelector('.draft-copy').textContent = curStep.content;
      dialog.showModal();
    };

    panelInner.querySelectorAll('.opt').forEach(function (el) {
      el.querySelector('.pick').onclick = function () { choose(el.dataset.id); };
      var read = el.querySelector('.read-draft');
      if (read) read.onclick = function () {
        var dialog = $('#draftDialog');
        dialog.querySelector('h3').textContent = el.querySelector('.opt-title').textContent;
        dialog.querySelector('.draft-copy').innerHTML = (el.querySelector('.opt-sub')?.outerHTML || '') + el.querySelector('.opt-body').innerHTML;
        dialog.showModal();
      };
    });

    say(lesson ? '副主编老李：' + lesson : (SAY[curStep.type] || ''));
    syncSteps();
  }

  function titleChars(text) {
    return text.split('').map(function (ch, i) {
      return '<span class="ch" style="animation-delay:' + (80 + i * 34) + 'ms">' + (ch === ' ' ? '&nbsp;' : ch) + '</span>';
    }).join('');
  }

  function cardHTML(opt, i) {
    var title = (opt.label || opt.name || '').replace(/[《》]/g, '');
    title = breakTitle(title);

    var sub = opt.sub || opt.angle || opt.question || opt.role || opt.style || '';
    if (!sub && opt.highlight) sub = '突出：' + opt.highlight;

    var voice = opt.proposal || (typeof opt.bubble === 'string'
      ? { speaker: opt.name, text: opt.bubble }
      : opt.bubble);
    var name = voice && voice.speaker;
    var role = name && CAST[name] ? CAST[name][1] : '';

    var facts = [];
    if (opt.facts) facts = opt.facts.slice();
    if (curStep.type === 'frame') {
      facts = ['突出：' + opt.highlight, '弱化：' + opt.downplay];
    } else if (curStep.type === 'reporter') {
      facts = [opt.specialty];
    } else if (curStep.type === 'twist' && opt.note) {
      facts = [opt.note];
    }

    var carry = curStep.type === 'topic' && returningStory();
    var followup = carry && carry.option === opt.id;
    if (followup) facts.push(carry.material);
    var tag = curStep.type === 'topic' ? (['要闻', '民生', '劳工'][i] || '要闻') : (TAG_OF_TYPE[curStep.type] || '选题');

    var photo = epIndex === 0 && curStep.type === 'topic' ? ['harbor', 'ship', 'dock'][i] : '';
    return '<article class="opt' + (voice ? ' has-voice' : '') + '" data-id="' + opt.id + '">' +
      (voice ? '<div class="draft-speaker">' + portrait(name) + '<div><b>' + name + '</b><span>' + role +
        '</span></div>' + (photo ? '<span aria-hidden="true" class="draft-photo draft-photo-' + photo + '"></span>' : '') +
        '</div>' : ('<div class="opt-tab">' + tag + '</div>')) +
      '<h3 class="opt-title">' + title + '</h3>' +
      (voice ? '<p class="draft-view">' + voice.text + '</p>' : '') +
      (photo && facts.length ? '<ul class="desk-facts" aria-hidden="true">' +
        facts.map(function (fact) { return '<li>' + fact + '</li>'; }).join('') + '</ul>' : '') +
      (followup ? '<span class="followup-label">有后续线索</span>' : '') +
      (sub ? '<div class="opt-sub">' + sub + '</div>' : '') +
      '<div class="opt-body">' +
        (voice ? '<p class="opt-quote"><b>' + name + '：</b>' + voice.text + '</p>' : '') +
        (facts.length ? '<div class="opt-facts">' + facts.map(function (f) { return '<span class="opt-fact">' + f + '</span>'; }).join('') + '</div>' : '') +
      '</div>' +
      '<div class="draft-actions">' +
      (sub || voice || facts.length ? '<button class="read-draft" type="button">看详情</button>' : '') +
      '<button class="pick" type="button">' + (voice ? '采用' : (PICK_LABEL[curStep.type] || '选择')) + '</button></div>' +
      '</article>';
  }

  function breakTitle(t) {
    if (t.length < 12) return t;
    var at = t.indexOf('，');
    if (at < 0 || at > 14) return t;
    if (t.length - at - 1 <= 9) return t.slice(0, at + 1) + '<br>' + t.slice(at + 1);
    var mid = Math.ceil(t.length / 2);
    return t.slice(0, mid) + '<br>' + t.slice(mid);
  }

  /* ---------------- 选择 ---------------- */
  function choose(id) {
    if (locked) return;
    var opt = curStep.options.filter(function (o) { return o.id === id; })[0];
    if (!opt) return;
    locked = true;

    var before = {
      credibility: gameState.scores.credibility, independence: gameState.scores.independence,
      humanity: gameState.scores.humanity, business: gameState.scores.business,
      influence: gameState.scores.influence
    };

    var carry = curStep.type === 'topic' && returningStory();
    var delta = Object.assign({}, opt.delta);
    if (carry && carry.option === opt.id) {
      delta[carry.dimension] = (delta[carry.dimension] || 0) + carry.change;
    }
    var result = applyDelta(delta);
    logChoice(curEpisode, curStep, opt, result);

    if (curStep.type === 'headline') lastHeadline = (opt.label || '').replace(/[《》]/g, '');

    updateStats(before);
    updateCash(true);
    updateCompass();

    var voice = typeof opt.bubble === 'string'
      ? {speaker: opt.name, text: opt.bubble}
      : opt.bubble;
    var tutorial = epIndex === 0 && TUTORIAL[curStep.type];
    var comment = tutorial || (voice && voice.speaker === '老李' && voice.text) ||
      '这一项已经定了，看看这些变化，再进下一步。';
    var notes = [];
    if (voice && voice.text !== comment) notes.push((voice.speaker ? voice.speaker + '：' : '') + voice.text);
    if (result.thresholdLine && !notes.includes(result.thresholdLine)) notes.push(result.thresholdLine);

    var feedback = DecisionFeedback({
      comment: comment,
      notes: notes,
      changes: result.items,
      onContinue: function () {
        stepIndex++;
        if (gameState.cash <= 0) { showStopped(); return; }
        renderStep();
      }
    });
    var title = panelInner.querySelector('.step-title');
    while (title.nextSibling) title.nextSibling.remove();
    panelInner.append(feedback.section);
    feedback.next.focus({preventScroll: true});
  }

  /* ---------------- 五步节点 ---------------- */
  function syncSteps() {
    var node = NODE_OF_TYPE[curStep ? curStep.type : 'topic'] || 0;
    document.querySelectorAll('.step').forEach(function (el) {
      var n = Number(el.dataset.step);
      el.classList.toggle('done', n < node);
      el.classList.toggle('active', n === node);
    });
  }

  /* =========================================================
     每期结束 / 停印 / 三天结算
     ========================================================= */
  function showEpisodeEnd() {
    document.querySelectorAll('.step').forEach(function (el) { el.classList.add('done'); });
    snapshotEpisode(curEpisode);
    var saved = EditionCheckpoint.save(epIndex, lastHeadline, gameState, crossed);
    showEdition(saved);
    openReport(curEpisode);
  }

  function showEdition(saved) {
    document.querySelectorAll('.step').forEach(function (el) { el.classList.add('done'); });
    var canContinue = epIndex + 1 < GAME_DATA.episodes.length;
    var headline = lastHeadline || curEpisode.steps[0].options[0].label;
    panelInner.innerHTML = '<div class="end-wrap"><div class="step-eyebrow">付印</div>' +
      '<h2 class="step-title">今日头版已付印</h2><div class="printed">' + headline + '</div>' +
      '<p class="edition-checkpoint">' + (saved ? '今天的工作结束了。进度已保存。' : '浏览器未能保存本期进度。') + '</p>' +
      '<div class="edition-actions"><button class="btn-next" data-report>查看本期报纸</button>' +
      (canContinue ? '<button class="btn-next" data-continue>进入下一集</button>' : '') +
      '<button class="btn-next" data-episodes>返回选集</button></div></div>';
    panelInner.querySelector('[data-report]').onclick = function () { openReport(curEpisode); };
    if (canContinue) panelInner.querySelector('[data-continue]').onclick = function () {
      epIndex++;
      startEpisode();
    };
    panelInner.querySelector('[data-episodes]').onclick = returnToEpisodes;
    say("老李：「行了，楼下开印吧。」");
  }

  function showStopped() {
    gameState.stopped = true;
    panelInner.innerHTML =
      '<div class="end-wrap">' +
        '<div class="step-eyebrow">停印 · STOP PRESS</div>' +
        '<h2 class="step-title">明天没有《雾津日报》了</h2>' +
        '<p class="end-note">周姨把最后一本账交给你。纸厂不愿再赊账，工人的工资还没有结清，报社已经拿不出下一期的印刷费用。老李给各家报摊打了电话，通知他们明天不用来取报纸。</p>' +
        '<button class="btn-next">查看本期报纸</button>' +
      '</div>';
    $('.btn-next').addEventListener('click', function () { openReport(curEpisode); });
    say("老李：「楼下的工人还等着呢。你去说，还是我去？」");
  }

  function returnToEpisodes() {
    if (window.__startInnerGame) location.search = '?episodes';
    else location.href = '../index.html?episodes';
  }
  window.returnToEpisodes = returnToEpisodes;

  /* =========================================================
     工具按钮 / 日志
     ========================================================= */
  $('#btnSetting').addEventListener('click', function () {
    returnToEpisodes();
  });

  $('#btnLog').addEventListener('click', function () {
    var body = $('#logBody');
    if (!gameState.choiceLog.length) {
      body.innerHTML = '<div class="log-empty">今天的编辑日志还是空白的。</div>';
    } else {
      body.innerHTML = gameState.choiceLog.map(function (c) {
        return '<div class="log-item">' +
          '<div class="meta">' + c.episode + ' · ' + c.stepTitle + '</div>' +
          '<div class="what">' + c.label + '</div>' +
          '<div class="chg">' + (c.thresholdLine || c.toast || '—') + '</div>' +
          '</div>';
      }).join('');
    }
    overlay.classList.add('open');
  });

  function closeOverlay() { overlay.classList.remove('open'); }
  $('#overlayClose').addEventListener('click', closeOverlay);
  overlay.addEventListener('click', function (e) { if (e.target === overlay) closeOverlay(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeOverlay(); });

  /* ---------------- go ---------------- */
  initFromUrl();
})();
