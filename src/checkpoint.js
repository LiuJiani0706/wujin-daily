/* One local checkpoint, written only after an edition goes to press. */
const EditionCheckpoint = (() => {
  const key = 'wujin-edition-checkpoint-v1';
  function read() {
    try {
      const entry = JSON.parse(localStorage.getItem(key));
      const episode = entry && GAME_DATA.episodes[entry.index];
      return episode && entry.version === 1 && entry.state &&
        Array.isArray(entry.state.choiceLog) && Array.isArray(entry.state.snapshots) &&
        entry.state.snapshots.at(-1)?.no === episode.no ? entry : null;
    } catch {
      return null;
    }
  }
  function save(index, headline, state, thresholds) {
    try {
      localStorage.setItem(key, JSON.stringify({version: 1, index, headline, state, thresholds}));
      return true;
    } catch {
      return false;
    }
  }
  return {read, save};
})();
