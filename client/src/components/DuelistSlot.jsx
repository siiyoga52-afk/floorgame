export default function DuelistSlot({ team, state }) {
  const d = state.duel;
  if (!d) return null;

  const player = d.players?.[team];
  const isActive = d.activeTeam === team;

  return (
    <div className="h-full flex flex-col gap-2">
      <div className="text-sm text-slate-400">Дуэлянт {team}</div>
      <div
        className={`w-full rounded-xl bg-slate-700 flex flex-col gap-2 p-2 transition-all duration-300 ${
          isActive ? 'ring-4 ring-emerald-400 scale-105 shadow-2xl' : 'ring-2 ring-slate-600 scale-100'
        }`}
      >
        <div className="h-28 bg-slate-900 rounded flex items-center justify-center text-slate-500 text-xs">
          {player?.name || '—'}
        </div>
        <div className="text-lg font-bold text-left px-1">{player?.name || '—'}</div>
        <div className="text-2xl font-mono text-emerald-300 text-left px-1">
          {d.timeLeft[team].toFixed(1)} с
        </div>
        {isActive && <div className="text-xs text-emerald-400 font-semibold px-1">отвечает</div>}
      </div>
    </div>
  );
}