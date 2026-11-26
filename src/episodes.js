/* 选集和第一集漫画，同一套入口用于网页和离线版。 */
(function () {
  const briefs = [
    '航道封锁，一艘货轮还停在港外。老李会带你签发第一版。',
    '自己家的印刷厂要停工。今天的头版，要不要写这件事？',
    '第三码头有二十七个人出现相似症状。你手上的证据能写到哪一步？'
  ];
  const panels = [
    ['01-harbor.webp', '雾中的货轮在港外等待', '港外', '海峡另一端打起来了。航道封了七天，那艘装着粮食和药品的船还停在港外。'],
    ['02-call.webp', '新任报社老板在拂晓拿起电话', '清晨来电', '“你父亲病倒了。今天的头版，得你来签。”祖父和父亲守了这张报纸两代。现在，轮到你了。'],
    ['03-newsroom.webp', '副主编老李递来三份稿件', '编辑部 · 八点', '副主编老李把三份稿放在你面前：“粮价、救命药，还有码头工人的工资。头版只够放一条。你先挑。”']
  ];
  const body = document.getElementById('modalBody');
  let panelIndex = 0;
  let timer, audio, mix, remaining, deadline;
  let paused = false;
  let muted = false;
  const duration = [6800, 7100, 8000];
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
    const chords = [[146.83, 220, 349.23, 440], [130.81, 196, 311.13, 392], [146.83, 220, 329.63, 440]];
    chords[scene].forEach((freq, i) => {
      note(freq, .22 + i * .47, 3.5, .052, 'triangle');
      note(freq * 2, 3.7 + i * .49, 1.8, .031);
    });

    if (scene === 0) {
      note(102, .75, 1.9, .085, 'triangle', 91);
      note(203, .75, 1.65, .036, 'sine', 182);
    } else if (scene === 1) {
      [.18, .42, .9, 1.14].forEach(t => {
        note(790, t, .14, .042, 'triangle');
        note(1110, t, .14, .036, 'triangle');
      });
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
    else location.href = 'proto/index.html?episode=' + (index + 1);
  }

  function openEpisodePicker() {
    stopOpening();
    openTitleModal('episodes');
    body.innerHTML = '<h3>选集</h3><div class="episode-list">' +
      GAME_DATA.episodes.map((episode, index) =>
        '<button class="episode-ticket" type="button" data-episode="' + index + '">' +
        '<small>第 ' + (index + 1) + ' 集' + (index === 0 ? ' · 新手教程' : '') + '</small>' +
        '<b>' + episode.title + '</b><span>' + (briefs[index] || '') + '</span></button>'
      ).join('') + '</div>';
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
