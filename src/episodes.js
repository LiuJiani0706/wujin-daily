/* 选集和第一集漫画，同一套入口用于网页和离线版。 */
(function () {
  const briefs = [
    '航道封锁，一艘货轮还停在港外。老李会带你签发第一版。',
    '自己家的印刷厂要停工。今天的头版，要不要写这件事？',
    '第三码头有二十七个人出现相似症状。你手上的证据能写到哪一步？'
  ];
  const panels = [
    ['01-harbor.webp', '雾里的货轮等在防波堤外', '封航第七天',
      "海峡对岸打起了仗，往来的商船被迫停航。 一艘载着粮食和药品的货轮在雾津港外等了七天。粮食是雾津人等着吃的，药品则有一部分要送往战区的医院。", 'harbor'],
    ['02-call.webp', '一位年轻人在天亮前拿起电话', '清晨来电',
      "天还没亮，报社打来了电话：「你父亲住院了。今天的头版还没人签字。」你二十多岁，对这份报纸最熟悉的地方，是它每天都出现在早餐桌上。", 'phone'],
    ['market.webp', '清晨的市场里，摊主和码头工人等着消息', '码头与菜市',
      "去报社的路上，你看见米铺又改了价目表。码头工人七天没领工钱，还在商量今天要不要去港口。收音机里，商会叫市民别抢购。", 'street'],
    ['press.webp', '年轻继承人走进印刷车间，排字工在机器旁等他', '印刷厂门口',
      "「小老板来了！」印刷厂的人还不知道你父亲住院了。广告部却已接到商会的电话：今天别把港口的情况写得太严重。", 'press'],
    ['03-newsroom.webp', '副主编老李把三份稿递给年轻的新老板', '编辑部 · 八点',
      "老李放下三份稿：「粮价、战区的药，还有码头工人的工资。你爸平时八点半定头条。今天可以晚一点。」他看了看表。「但也别太晚。」", 'paper']
  ];
  const body = document.getElementById('modalBody');
  let panelIndex = 0;
  let timer, audio, mix, remaining, deadline;
  let paused = false;
  let muted = false;
  const duration = [8600, 8500, 8200, 9000, 8700];
  const front = document.getElementById('frontHarbor');
  if (window.__introAssets) front.src = window.__introAssets['01-harbor.webp'];
  panels.forEach(([file]) => {
    const art = new Image();
    art.src = window.__introAssets?.[file] || 'game_assets/intro/' + file;
  });

  function startSound() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    audio ||= new Audio();
    audio.resume().catch(() => {});
  }

  function stopSound() {
    if (!mix) return;
    const ending = mix;
    mix = null;
    ending.gain.setTargetAtTime(0, audio.currentTime, .045);
    setTimeout(() => ending.disconnect(), 250);
  }

  function sceneSound(scene) {
    if (!audio || muted || paused) return;
    stopSound();
    mix = audio.createGain();
    mix.gain.value = .7;
    mix.connect(audio.destination);
    const now = audio.currentTime;

    function note(freq, offset, length, volume, type = 'sine', slide = freq) {
      const oscillator = audio.createOscillator();
      const envelope = audio.createGain();
      const start = now + offset;
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(freq, start);
      oscillator.frequency.linearRampToValueAtTime(slide, start + length);
      envelope.gain.setValueAtTime(.0001, start);
      envelope.gain.exponentialRampToValueAtTime(volume, start + Math.min(.09, length / 3));
      envelope.gain.exponentialRampToValueAtTime(.0001, start + length);
      oscillator.connect(envelope).connect(mix);
      oscillator.start(start);
      oscillator.stop(start + length);
    }

    // Quiet minor-key piano-like notes under each scene.
    const chords = [
      [146.83, 220, 349.23, 440], [116.54, 174.61, 293.66, 349.23],
      [130.81, 196, 311.13, 392], [164.81, 246.94, 329.63, 392],
      [146.83, 220, 329.63, 440]
    ];
    const effect = panels[scene][4];
    chords[scene].forEach((freq, i) => {
      note(freq, .22 + i * .47, 3.5, .052, 'triangle');
      note(freq * 2, 3.7 + i * .49, 1.8, .031);
    });

    if (effect === 'harbor') {
      note(102, .75, 1.9, .085, 'triangle', 91);
      note(203, .75, 1.65, .036, 'sine', 182);
    } else if (effect === 'street') {
      [1.2, 1.55, 2.04].forEach(t => note(135, t, .18, .027, 'triangle', 70));
    } else if (effect === 'phone') {
      [.18, .42, .9, 1.14].forEach(t => {
        note(790, t, .14, .042, 'triangle');
        note(1110, t, .14, .036, 'triangle');
      });
    } else if (effect === 'press') {
      for (let i = 0; i < 5; i++) note(91, .7 + i * .35, .17, .054, 'triangle', 49);
    } else {
      const paper = audio.createBuffer(1, Math.ceil(audio.sampleRate * .44), audio.sampleRate);
      const samples = paper.getChannelData(0);
      for (let i = 0; i < samples.length; i++) {
        const phase = i / samples.length;
        samples[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * phase) * (.5 + .5 * Math.sin(phase * 44) ** 2);
      }
      const rustle = audio.createBufferSource();
      rustle.buffer = paper;
      const filter = audio.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1050;
      const level = audio.createGain();
      level.gain.value = .2;
      rustle.connect(filter).connect(level).connect(mix);
      rustle.start(now + .35);
    }
  }

  function stopOpening() {
    clearTimeout(timer);
    stopSound();
  }
  window.stopOpening = stopOpening;

  function queue() {
    deadline = performance.now() + remaining;
    timer = setTimeout(advance, remaining);
  }

  function advance() {
    if (panelIndex === panels.length - 1) enter(0);
    else { panelIndex++; showPanel(); }
  }

  function enter(index) {
    closeTitleModal();
    if (window.__startInnerGame) window.enterEditorial(index);
    else location.href = index === 'resume' ? 'proto/index.html?resume' : 'proto/index.html?episode=' + (index + 1);
  }

  function openEpisodePicker() {
    stopOpening();
    openTitleModal('episodes');
    const checkpoint = EditionCheckpoint.read();
    const coverFiles = ['01-harbor.webp', 'press.webp', 'market.webp'];
    function cover(index) {
      const file = coverFiles[index];
      return file ? '<img class="ticket-scene" alt="" src="' +
        (window.__introAssets?.[file] || 'game_assets/intro/' + file) + '">' : '';
    }
    body.innerHTML = '<section class="episode-archive"><header><small>EPISODES</small><h3>选集</h3></header>' +
      (checkpoint ? '<button class="episode-ticket resume-ticket" type="button" data-resume>' +
        cover(checkpoint.index) + '<span class="ticket-copy"><small>本机存档</small><b>继续上次游戏</b><span>' +
        GAME_DATA.episodes[checkpoint.index].title + ' · 已付印</span></span><strong>继续游戏 →</strong></button>' : '') +
      '<div class="episode-list">' + GAME_DATA.episodes.map((episode, index) =>
        '<button class="episode-ticket" type="button" data-episode="' + index + '">' + cover(index) +
        '<span class="ticket-copy"><small>第 ' + (index + 1) + ' 集' + (index === 0 ? ' · 新手教程' : '') + '</small>' +
        '<b>' + episode.title + '</b><span>' + (briefs[index] || '') + '</span></span></button>'
      ).join('') + '</div></section>';
    body.querySelector('[data-resume]')?.addEventListener('click', () => enter('resume'));
    body.querySelectorAll('[data-episode]').forEach(ticket => {
      ticket.onclick = () => {
        const index = Number(ticket.dataset.episode);
        if (index === 0) {
          panelIndex = 0;
          paused = false;
          startSound();
          showPanel();
        } else enter(index);
      };
    });
    body.querySelector('button').focus();
  }

  function showPanel() {
    const [file, alt, title, caption] = panels[panelIndex];
    const last = panelIndex === panels.length - 1;
    stopOpening();
    remaining = duration[panelIndex];
    body.innerHTML = '<h3>港口的第七天</h3><figure class="opening-comic" style="--scene-time:' + remaining +
      'ms"><div class="comic-frame"><img data-scene="' + panelIndex + '" alt="' + alt + '"></div>' +
      '<figcaption aria-live="polite"><b>' + (panelIndex + 1) + ' / ' + panels.length + '　' + title +
      '</b><p>' + caption + '</p></figcaption></figure>' +
      '<div class="comic-progress" aria-hidden="true">' + panels.map((_, i) =>
        '<i class="' + (i < panelIndex ? 'done' : i === panelIndex ? 'current' : '') + '"></i>').join('') + '</div>' +
      '<div class="comic-controls"><button type="button" data-pause>' + (paused ? '播放' : '暂停') + '</button>' +
      '<button type="button" data-sound>' + (muted ? '开启声音' : '静音') + '</button>' +
      '<button type="button" data-skip>跳过开场</button>' +
      (panelIndex ? '<button type="button" data-prev>上一幕</button>' : '') +
      '<button type="button" data-next>' + (last ? '进编辑部' : '下一幕') + '</button></div>';
    body.querySelector('img').src = window.__introAssets?.[file] || 'game_assets/intro/' + file;
    body.classList.toggle('comic-paused', paused);
    body.querySelector('[data-pause]').onclick = function () {
      paused = !paused;
      body.classList.toggle('comic-paused', paused);
      this.textContent = paused ? '播放' : '暂停';
      if (paused) {
        remaining = Math.max(0, deadline - performance.now());
        stopOpening();
      } else {
        startSound();
        sceneSound(panelIndex);
        queue();
      }
    };
    body.querySelector('[data-sound]').onclick = function () {
      muted = !muted;
      this.textContent = muted ? '开启声音' : '静音';
      if (muted) stopSound();
      else { startSound(); sceneSound(panelIndex); }
    };
    body.querySelector('[data-skip]').onclick = () => enter(0);
    const previous = body.querySelector('[data-prev]');
    if (previous) previous.onclick = () => { panelIndex--; showPanel(); };
    body.querySelector('[data-next]').onclick = advance;
    body.querySelector('[data-next]').focus({ preventScroll: true });
    body.parentElement.scrollTop = 0;
    if (!paused) {
      sceneSound(panelIndex);
      queue();
    }
  }

  window.openEpisodePicker = openEpisodePicker;
  if (new URLSearchParams(location.search).has('episodes')) openEpisodePicker();
})();
