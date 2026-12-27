import { useState } from 'react';
import { socket } from '../socket';

export default function TeamPanel({ team, state, isHost, selecting }) {
  const t = state.teams[team];
  const [editingName, setEditingName] = useState(false);
  const [teamNameDraft, setTeamNameDraft] = useState('');
  const [editingPlayerId, setEditingPlayerId] = useState(null);
  const [playerNameDraft, setPlayerNameDraft] = useState('');

  const swapIds = state.swapSelection || [];

  const duel = state.duel;
  const isDuelActive = state.phase === 'duel' && duel && !duel.ready && !duel.countdownUntil;
  const isActiveTeam = isDuelActive && duel.activeTeam === team;
  const duelPlayerId = duel?.players?.[team]?.id ?? null;

  function handleSwapClick(playerId) {
    if (!isHost) return;
    const current = swapIds.includes(playerId);
    let next;
    if (current) {
      next = swapIds.filter((id) => id !== playerId);
    } else if (swapIds.length === 0) {
      next = [playerId];
    } else if (swapIds.length === 1) {
      const first = swapIds[0];
      const firstTeam = state.teams.A.players.some((p) => p.id === first) ? 'A' : 'B';
      if (firstTeam === team) {
        next = [playerId];
      } else {
        socket.emit('host_swap_players', { playerIdA: first, playerIdB: playerId });
        socket.emit('host_set_swap_selection', { ids: [] });
        return;
      }
    } else {
      next = [playerId];
    }
    socket.emit('host_set_swap_selection', { ids: next });
  }

  function startTeamRename() {
    setTeamNameDraft(t.name);
    setEditingName(true);
  }

  function saveTeamRename() {
    if (teamNameDraft.trim()) {
      socket.emit('host_rename_team', { team, name: teamNameDraft.trim() });
    }
    setEditingName(false);
  }

  function startPlayerRename(p) {
    setEditingPlayerId(p.id);
    setPlayerNameDraft(p.name);
  }

  function savePlayerRename(playerId) {
    if (playerNameDraft.trim()) {
      socket.emit('host_rename_player', { playerId, name: playerNameDraft.trim() });
    }
    setEditingPlayerId(null);
  }

  return (
    <div className={`bg-slate-800 rounded-xl p-3 flex flex-col gap-2 overflow-auto min-w-0 ${selecting ? 'ring-2 ring-yellow-400' : ''}`}>
      <div className="text-left">
        {editingName ? (
          <div className="flex gap-1">
            <input
              className="bg-slate-700 rounded px-2 py-1 text-sm w-full min-w-0"
              value={teamNameDraft}
              onChange={(e) => setTeamNameDraft(e.target.value)}
            />
            <button onClick={saveTeamRename} className="bg-emerald-600 px-2 py-1 rounded text-xs">OK</button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <div className="text-lg font-bold truncate">{t.name}</div>
            {isHost && (
              <button
                onClick={startTeamRename}
                className="text-xs text-slate-400 hover:text-slate-200"
                title="Переименовать команду"
              >
                ✎
              </button>
            )}
          </div>
        )}
        <div className="text-sm text-slate-400">Счёт: {t.score}</div>
        {selecting && (
          <div className="text-xs text-yellow-300 mt-1">Выбирает категорию</div>
        )}
      </div>

      <div className="flex-1 space-y-2">
        {t.players.length === 0 && (
          <div className="text-slate-500 text-sm text-center">Пока никого</div>
        )}
        {t.players.map((p) => {
          const selected = swapIds.includes(p.id);
          const duelist = duelPlayerId === p.id;
          const activeDuelist = duelist && isActiveTeam;

          return (
            <div
              key={p.id}
              className={`rounded-lg p-2 transition-all duration-300 ${
                duelist ? 'bg-slate-600 scale-105 shadow-lg' : 'bg-slate-700 scale-100'
              } ${activeDuelist ? 'ring-2 ring-emerald-400' : ''} ${selected ? 'ring-2 ring-yellow-400' : ''}`}
            >
              <div className="h-16 bg-slate-900 rounded mb-1 flex items-center justify-center text-slate-500 text-xs">
                {p.name}
              </div>
              {editingPlayerId === p.id ? (
                <div className="flex gap-1">
                  <input
                    className="flex-1 bg-slate-700 rounded px-2 py-1 text-sm min-w-0"
                    value={playerNameDraft}
                    onChange={(e) => setPlayerNameDraft(e.target.value)}
                  />
                  <button onClick={() => savePlayerRename(p.id)} className="bg-emerald-600 px-2 py-1 rounded text-xs">OK</button>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={!isHost}
                    onClick={() => handleSwapClick(p.id)}
                    className={`text-left font-semibold text-sm flex-1 truncate ${isHost ? 'cursor-pointer' : ''}`}
                  >
                    {p.name}
                    {selected && ' (выбран)'}
                  </button>
                  {isHost && (
                    <button
                      onClick={() => startPlayerRename(p)}
                      className="text-xs bg-slate-600 hover:bg-slate-500 px-2 py-1 rounded shrink-0"
                    >
                      ✎
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}