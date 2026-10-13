import { memo, useMemo, useState } from 'react';
import { RULE_SECTIONS } from '../data/rules';

export const RulesReference = memo(function RulesReference() {
  const [q, setQ] = useState('');

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return RULE_SECTIONS;
    return RULE_SECTIONS.map((s) => ({
      ...s,
      points: s.points.filter((p) => (s.title + p).toLowerCase().includes(needle)),
    })).filter((s) => s.points.length > 0);
  }, [q]);

  return (
    <div>
      <div className="card-surface pa3 mb3">
        <h2 className="white f4 fw7 ma0 mb1">📖 Complete rules reference</h2>
        <p className="f6 moon-gray ma0 mb2">Every rule from the lessons, searchable. Type “side pot”, “show”, “raise”…</p>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search rules…"
          aria-label="Search rules"
          className="w-full pa3 br2 bn bg-white/10 white f5"
        />
      </div>
      <div className="grid gap-2 grid-cols-1 md:grid-cols-2">
        {filtered.map((s) => (
          <section key={s.id} className="card-surface pa3">
            <h3 className="white f5 fw7 ma0 mb2">{s.icon} {s.title}</h3>
            <ul className="pl3 ma0 moon-gray f6 lh-copy">
              {s.points.map((p) => (
                <li key={p} className="mb1">{p}</li>
              ))}
            </ul>
          </section>
        ))}
        {filtered.length === 0 && (
          <p className="moon-gray f6">No rules match “{q}”. Try “blind”, “raise”, “showdown”.</p>
        )}
      </div>
    </div>
  );
});
