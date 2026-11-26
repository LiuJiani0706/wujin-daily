/* =========================================================
   雾津日报 · 版面原型
   复用 ../src/data.js 与 ../src/engine.js（window 全局）
   ========================================================= */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var stage = $('#stage');
  var panelInner = $('#panelInner');
  var toastEl = $('#toast');
  var overlay = $('#overlay');

  /* ---------------- 运行时状态 ---------------- */
  var epIndex = 0;
  var stepIndex = 0;
  var curEpisode = null;
  var curStep = null;
  var locked = false;
  var lastHeadline = '';
  var toastTimer = null;
  var cashShown = 0;

  var NODE_OF_TYPE = { topic: 0, frame: 1, headline: 1, reporter: 2, pressure: 3, twist: 4 };
  var TAG_OF_TYPE = { topic: null, frame: '框架', headline: '标题', reporter: '记者', pressure: '压力', twist: '反转' };
  var PICK_LABEL = {
    topic: '选择此选题', frame: '选择此框架', headline: '选择此标题',
    reporter: '派他前往', pressure: '这样回复', twist: '作此决定'
  };
  var FOOT_RIGHT = {
    topic: '选择将改变今日议程 TOP 3',
    frame: '框架决定读者该怪谁',
    headline: '标题出去，就收不回来',
    reporter: '派谁去，等于表明我们信谁',
    pressure: '这一次，压力有名字',
    twist: '距付印还有四十分钟'
  };
  var SAY = {
    topic: '先敲定头条，印刷厂还等着排版。',
    frame: '同一件事，怎么讲，比讲什么更要紧。',
    headline: '标题出了街，就收不回来了。',
    reporter: '派谁去，等于告诉读者我们信谁。',
    pressure: '电话是打给我的，决定还得你做。',
    twist: '还有四十分钟。你说了算。'
  };

  /* =========================================================
     初始化
     ========================================================= */
  function init(index) {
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

    renderStats();
    updateCash(false);
    updateCompass();
    startEpisode();
  }

  var SHORT_LABEL = { credibility: '公信', independence: '独立', humanity: '关怀', business: '商业', influence: '影响' };
  var SCORE_NOTES = ['读者对报道的信任', '报社抵住外部干预的能力', '报道对当事人处境的顾及', '报纸吸引读者和广告主的能力', '报道推动公众讨论的能力'];
  function renderStats() {
    $('#stats').innerHTML = DIMS.map(function (key) {
      return '<div class="stat" data-key="' + key + '" title="' + DIM_LABELS[key] + '">' +
        '<span class="name">' + SHORT_LABEL[key] + '</span><strong class="val">' + gameState.scores[key] +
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
    DIMS.forEach(function (key) {
      var cell = $('.stat[data-key="' + key + '"]');
      var current = gameState.scores[key];
      var delta = current - before[key];
      var change = cell.querySelector('.stat-change');
      cell.querySelector('.val').textContent = current;
      if (!delta) return;
      clearTimeout(change.timer);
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
    topic: '头版只有一个位置。先看三条事实，再挑今天最需要被全城看见的那条。',
    frame: '选题定了。换一个讲法，读者就会注意到不同的人和原因。',
    headline: '标题是读者看到的第一句话。先确认它说的每个字，稿子都撑得住。',
    reporter: '派记者前想一想：他认识谁？他能把哪些事实查实？',
    pressure: '电话我帮你接了。稿子，得你签。'
  };

  function startEpisode() {
    curEpisode = GAME_DATA.episodes[epIndex];
    stepIndex = 0;
    curStep = null;
    lastHeadline = '';
    $('.corner-left').textContent = curEpisode.day + ' · ' + curEpisode.time;
    $('.corner-right').textContent = '雾津日报 · ' + curEpisode.no;
    if (epIndex === 0) { renderStep(); return; }

    panelInner.innerHTML = '<div class="step-eyebrow">今日简报</div><h2 class="step-title">' +
      curEpisode.title + '</h2><div class="brief-copy">' + curEpisode.intro.map(function (paragraph) {
        return '<p>' + paragraph + '</p>';
      }).join('') + '</div><button class="btn-next">开始截稿</button>';
    panelInner.querySelector('.btn-next').onclick = renderStep;
    syncSteps();
    say('先看看编辑部送来的消息。');
  }

  function renderStep() {
    if (stepIndex >= curEpisode.steps.length) { showEpisodeEnd(); return; }
    curStep = curEpisode.steps[stepIndex];
    locked = false;

    var parts = curStep.title.split('·');
    var eyebrow = (stepIndex + 1) + ' / ' + curEpisode.steps.length + '　' + parts[0].trim();
    var title = parts.slice(1).join('·').trim() || parts[0].trim();

    panelInner.classList.remove('in');
    panelInner.innerHTML =
      '<div class="step-eyebrow">' + eyebrow + '</div>' +
      '<h2 class="step-title">' + titleChars(title) + '</h2>' +
      '<div class="rule"></div>' +
      (epIndex === 0 && TUTORIAL[curStep.type] ? '<p class="editor-note"><b>老李</b>　' + TUTORIAL[curStep.type] + '</p>' : '') +
      (curStep.content ? '<button class="open-brief" type="button">' +
        (curStep.from ? curStep.from + ' · ' : '') + '查看完整消息</button>' : '') +
      '<div class="options">' + curStep.options.map(function (o, i) { return cardHTML(o, i); }).join('') + '</div>' +
      (curStep.hint ? '<p class="step-hint">' + curStep.hint + '</p>' : '');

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

    var lesson = epIndex === 0 && TUTORIAL[curStep.type];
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

    var quoteSpeaker = '老编';
    var quoteText = '';
    if (opt.bubble && typeof opt.bubble === 'object') {
      quoteSpeaker = opt.bubble.speaker || quoteSpeaker;
      quoteText = opt.bubble.text;
    } else if (typeof opt.bubble === 'string') {
      quoteText = opt.bubble;
    }

    var facts = [];
    if (opt.facts) facts = opt.facts.slice();
    if (curStep.type === 'frame') {
      facts = ['突出：' + opt.highlight, '弱化：' + opt.downplay];
    } else if (curStep.type === 'reporter') {
      facts = [opt.specialty];
    } else if (curStep.type === 'twist' && opt.note) {
      facts = [opt.note];
    }

    var tag = curStep.type === 'topic' ? (['要闻', '民生', '劳工'][i] || '要闻') : (TAG_OF_TYPE[curStep.type] || '选题');

    return '<article class="opt" data-id="' + opt.id + '">' +
      '<div class="opt-tab">' + tag + '</div>' +
      '<h3 class="opt-title">' + title + '</h3>' +
      (sub ? '<div class="opt-sub">' + sub + '</div>' : '') +
      '<div class="opt-body">' +
        (quoteText ? '<p class="opt-quote"><b>' + quoteSpeaker + '：</b>' + quoteText + '</p>' : '') +
        (facts.length ? '<div class="opt-facts">' + facts.map(function (f) { return '<span class="opt-fact">' + f + '</span>'; }).join('') + '</div>' : '') +
      '</div>' +
      '<div class="draft-actions">' +
      (sub || quoteText || facts.length ? '<button class="read-draft" type="button">看详情</button>' : '') +
      '<button class="pick" type="button">' + (PICK_LABEL[curStep.type] || '选择') + '</button></div>' +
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

    panelInner.querySelectorAll('.opt').forEach(function (el) {
      if (el.dataset.id === id) el.classList.add('chosen');
      else el.classList.add('dim');
    });

    var before = {
      credibility: gameState.scores.credibility, independence: gameState.scores.independence,
      humanity: gameState.scores.humanity, business: gameState.scores.business,
      influence: gameState.scores.influence
    };

    panelInner.querySelectorAll('.pick').forEach(function (button) { button.disabled = true; });

    var result = applyDelta(opt.delta);
    logChoice(curEpisode, curStep, opt, result);

    if (curStep.type === 'headline') lastHeadline = (opt.label || '').replace(/[《》]/g, '');

    updateStats(before);
    updateCash(true);
    updateCompass();

    setTimeout(function () { showToast(result); }, 240);

    function advance() {
      stepIndex++;
      if (gameState.cash <= 0) { showStopped(); return; }
      renderStep();
    }
    if (epIndex === 0 && stepIndex < 4) {
      var feedback = document.createElement('div');
      feedback.className = 'tutorial-feedback';
      var comment = document.createElement('p');
      var coach = opt.bubble && typeof opt.bubble === 'object' ? opt.bubble.text : '';
      comment.textContent = (coach || '这一项已经定了，看看这些变化，再进下一步。') +
        ' ' + result.shown.map(function (item) {
          return item.label + ' ' + (item.value > 0 ? '+' : '−') + Math.abs(item.value);
        }).join(' · ');
      var next = document.createElement('button');
      next.className = 'btn-next';
      next.textContent = '继续';
      next.onclick = advance;
      feedback.append(comment, next);
      panelInner.querySelector('.options').replaceWith(feedback);
      next.focus();
    } else setTimeout(advance, 760);
  }

  /* ---------------- 反馈条 ---------------- */
  function showToast(result) {
    var html = '';
    if (result.thresholdLine) {
      html = '<span class="toast-line">' + result.thresholdLine + '</span>';
    } else if (result.shown.length) {
      html = result.shown.map(function (item) {
        return '<span class="kv"><em>' + item.label + '</em>' + (item.value > 0 ? '+' : '−') + Math.abs(item.value) + '</span>';
      }).join('<span class="dot">·</span>');
    } else {
      html = '<span class="toast-line">这一版，什么也没有改变。</span>';
    }
    notify(html);
  }

  function notify(html) {
    toastEl.innerHTML = html;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2000);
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

    var canContinue = epIndex + 1 < GAME_DATA.episodes.length;
    var headline = lastHeadline || curEpisode.steps[0].options[0].label;
    panelInner.innerHTML = '<div class="end-wrap"><div class="step-eyebrow">付印</div>' +
      '<h2 class="step-title">报纸开印了</h2><div class="printed">' + headline + '</div>' +
      '<div class="edition-actions"><button class="btn-next" data-report>查看本期报纸</button>' +
      (canContinue ? '<button class="btn-next" data-continue>进入下一集</button>' : '') +
      '<button class="btn-next" data-episodes>返回选集</button></div></div>';
    panelInner.querySelector('[data-report]').onclick = function () { openReport(curEpisode); };
    if (canContinue) panelInner.querySelector('[data-continue]').onclick = function () {
      epIndex++;
      startEpisode();
    };
    panelInner.querySelector('[data-episodes]').onclick = returnToEpisodes;
    say('这一版，出去了。');
  }

  function showStopped() {
    gameState.stopped = true;
    panelInner.innerHTML =
      '<div class="end-wrap">' +
        '<div class="step-eyebrow">停印 · STOP PRESS</div>' +
        '<h2 class="step-title">这一期没能印出来</h2>' +
        '<p class="end-note">账上已经没有钱了。纸厂的账、印刷厂的工资、记者的差旅，全都停在那里。<br><br>《雾津日报》第一次在早晨没有出现在报摊上。</p>' +
        '<button class="btn-next">查看本期报纸</button>' +
      '</div>';
    $('.btn-next').addEventListener('click', function () { openReport(curEpisode); });
    say('机器停了。');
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
  init(Number(new URLSearchParams(location.search).get('episode')) - 1);
})();
