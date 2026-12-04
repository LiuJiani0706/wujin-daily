/* One presentation for every completed editorial decision. */
function DecisionFeedback({comment, notes, changes, onContinue}) {
  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  const section = element('section', 'decision-feedback');
  section.setAttribute('aria-label', '选择反馈');
  const content = element('div', 'decision-feedback-content');
  const card = element('div', 'decision-feedback-paper');
  const copy = element('div', 'decision-feedback-copy');
  const identity = element('div', 'decision-feedback-identity');
  identity.append(element('strong', '', '老李'), element('span', '', '副主编'));
  copy.append(identity, element('p', 'decision-feedback-comment', comment));
  const portrait = element('span', 'cast-portrait cast-li');
  portrait.setAttribute('aria-hidden', 'true');
  card.append(portrait, copy);
  content.append(card);

  if (notes.length) {
    const lines = element('div', 'decision-feedback-notes');
    notes.forEach(text => lines.append(element('p', '', text)));
    content.append(lines);
  }

  if (changes.length) {
    const list = element('ul', 'decision-feedback-changes');
    list.setAttribute('aria-label', '数值变化');
    changes.forEach((change, index) => {
      const row = element('li', '', change.label);
      const value = element('strong', 'decision-feedback-delta',
        (change.value > 0 ? '+' : '−') + Math.abs(change.value));
      value.dataset.direction = change.value > 0 ? 'up' : 'down';
      value.style.animationDelay = (index * 28) + 'ms';
      row.append(value);
      list.append(row);
    });
    content.append(list);
  } else {
    content.append(element('p', 'decision-feedback-notes', '这一版，什么也没有改变。'));
  }

  const next = element('button', 'btn-next decision-feedback-next', '继续');
  next.type = 'button';
  next.addEventListener('click', () => {
    next.disabled = true;
    onContinue();
  }, {once: true});
  content.append(next);
  section.append(content);
  return {section, next};
}
