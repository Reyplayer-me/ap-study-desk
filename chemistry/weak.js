// Weak spots: the topics the visitor misses most, kept in this browser only. The planner
// site cannot read this site's storage, so the visitor carries the list across in a link.
export const PLANNER_URL = "https://ap-study-desk-planner.vercel.app/";

export class Weak {
  static record(stats, topicId, correct) {
    const old = stats[topicId] || {tried: 0, missed: 0};
    return {...stats, [topicId]: {tried: old.tried + 1, missed: old.missed + (correct ? 0 : 1)}};
  }

  // A topic is weak when the visitor has missed at least half of what they tried there.
  static spots(stats, topics) {
    return topics
      .filter((t) => stats[t.id] && stats[t.id].missed > 0 && stats[t.id].missed * 2 >= stats[t.id].tried)
      .map((t) => ({topic: t.id, label: `Unit ${t.unit}: ${t.title}`, courses: t.courses, tried: stats[t.id].tried, missed: stats[t.id].missed}))
      .sort((a, b) => b.missed - a.missed || b.missed / b.tried - a.missed / a.tried || a.label.localeCompare(b.label))
      .slice(0, 8);
  }

  // Keep only well-formed saved counts for topics that exist.
  static clean(raw, topics) {
    const out = {};
    if (!raw || typeof raw !== "object") {
      return out;
    }
    for (const t of topics) {
      const v = raw[t.id];
      if (v && Number.isInteger(v.tried) && Number.isInteger(v.missed) && v.missed >= 0 && v.tried >= v.missed && v.tried <= 10000) {
        out[t.id] = {tried: v.tried, missed: v.missed};
      }
    }
    return out;
  }

  static plannerLink(spots, base = PLANNER_URL) {
    const items = spots.map((s) => ({courses: s.courses, label: s.label}));
    return `${base}#focus=${encodeURIComponent(JSON.stringify({v: 1, items}))}`;
  }
}
