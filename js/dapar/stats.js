/**
 * Numbers for one dapar section, from the saved answers (store.dapar.answers,
 * newest first). Answers to questions that no longer exist are ignored.
 *
 *   solved    ids answered right at least once, in either mode
 *   firstTry  first tries: learn answers with attempt 1, plus every simulation answer
 *   simAvgMs  average time per question in simulations (null: none yet)
 *   sets      simulation runs, newest first: { id, at, right, total, timeouts, avgMs }
 */
export function sectionStats(questions, answers) {
  const ids = new Set(questions.map((q) => q.id));
  const mine = answers.filter((a) => ids.has(a.question_id));
  const solved = new Set(mine.filter((a) => a.correct).map((a) => a.question_id));
  const first = mine.filter((a) => a.mode === 'sim' || a.attempt === 1);
  const right = first.filter((a) => a.correct).length;
  const sim = mine.filter((a) => a.mode === 'sim');
  const simAvgMs = sim.length ? Math.round(sim.reduce((t, a) => t + a.ms, 0) / sim.length) : null;

  const bySet = new Map();
  for (const a of sim) {
    const s = bySet.get(a.set_id) || { id: a.set_id, at: a.at, right: 0, total: 0, timeouts: 0, ms: 0 };
    s.total += 1;
    s.ms += a.ms;
    if (a.correct) s.right += 1;
    if (a.choice == null) s.timeouts += 1;
    if (a.at < s.at) s.at = a.at; // the run started at its first answer
    bySet.set(a.set_id, s);
  }
  const sets = [...bySet.values()]
    .map(({ ms, ...s }) => ({ ...s, avgMs: Math.round(ms / s.total) }))
    .sort((a, b) => b.at.localeCompare(a.at));

  return {
    total: questions.length,
    solved,
    firstTry: { right, total: first.length },
    accuracy: first.length ? right / first.length : null,
    simAvgMs,
    sets,
  };
}

/** "14.2 שנ׳" */
export function seconds(ms) {
  return `${(ms / 1000).toFixed(1)} שנ׳`;
}

/** "80%" */
export function percent(fraction) {
  return `${Math.round(fraction * 100)}%`;
}
