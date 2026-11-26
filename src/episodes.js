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

  function enter(index) {
    closeTitleModal();
    if (window.__startInnerGame) window.enterEditorial(index);
    else location.href = 'proto/index.html?episode=' + (index + 1);
  }

  function openEpisodePicker() {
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
          showPanel();
        } else enter(index);
      };
    });
    body.querySelector('button').focus();
  }

  function showPanel() {
    const [file, alt, title, caption] = panels[panelIndex];
    const last = panelIndex === panels.length - 1;
    body.innerHTML = '<h3>港口的第七天</h3><figure class="opening-comic">' +
      '<img alt="' + alt + '" src="game_assets/intro/' + file + '">' +
      '<figcaption><b>' + (panelIndex + 1) + ' / ' + panels.length + '　' + title +
      '</b><p>' + caption + '</p></figcaption></figure>' +
      '<div class="comic-controls"><button type="button" data-skip>跳过开场</button>' +
      '<button type="button" data-prev>' + (panelIndex ? '上一格' : '返回选集') + '</button>' +
      '<button type="button" data-next>' + (last ? '进编辑部' : '下一格') + '</button></div>';
    if (window.__introAssets) body.querySelector('img').src = window.__introAssets[file];
    body.querySelector('[data-skip]').onclick = () => enter(0);
    body.querySelector('[data-prev]').onclick = () => {
      if (!panelIndex) openEpisodePicker();
      else { panelIndex--; showPanel(); }
    };
    const next = body.querySelector('[data-next]');
    next.onclick = () => {
      if (last) enter(0);
      else { panelIndex++; showPanel(); }
    };
    next.focus({ preventScroll: true });
    body.parentElement.scrollTop = 0;
  }

  window.openEpisodePicker = openEpisodePicker;
  if (new URLSearchParams(location.search).has('episodes')) openEpisodePicker();
})();
