import { useState } from 'react';
import { socket } from '../socket';

export default function LobbyPanel({ state, isHost }) {
  const [editing, setEditing] = useState(null);
  const [newName, setNewName] = useState('');

  const lobby = state.lobbyPlayers || [];

  function startRename(p) {
    setEditing(p.id);
    setNewName(p.name);
  }

  function saveRename(playerId) {
    if (newName.trim()) {
      socket.emit('host_rename_player', { playerId, name: newName.trim() });
    }
    setEditing(null);
  }

  return (
    <div className="h-full flex flex-col items-center justify-center gap-6">
      <h2 className="text-3xl font-bold">Лобби</h2>
      <div className="text-slate-400 text-sm">Ожидание игроков ({lobby.length}/6)</div>

      <div className="w-full max-w-lg space-y-2">
        {lobby.length === 0 && (
          <div className="text-slate-500 text-center">Пока никто не зашёл</div>
        )}
        {lobby.map((p) => (
          <div key={p.id} className="bg-slate-800 rounded-lg p-3 flex items-center justify-between gap-2">
            {editing === p.id ? (
              <div className="flex gap-2 flex-1">
                <input
                  className="flex-1 bg-slate-700 rounded px-2 py-1"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                />
                <button
                  onClick={() => saveRename(p.id)}
                  className="bg-emerald-600 px-2 py-1 rounded text-sm"
                >
                  OK
                </button>
              </div>
            ) : (
              <span className="font-semibold">{p.name}</span>
            )}
            {isHost && editing !== p.id && (
              <div className="flex gap-2">
                <button
                  onClick={() => startRename(p)}
                  className="text-xs bg-slate-600 px-2 py-1 rounded"
                >
                  Имя
                </button>
                <button
                  onClick={() => socket.emit('host_assign_player', { playerId: p.id, toTeam: 'A' })}
                  className="text-xs bg-indigo-600 px-2 py-1 rounded"
                >
                  → A
                </button>
                <button
                  onClick={() => socket.emit('host_assign_player', { playerId: p.id, toTeam: 'B' })}
                  className="text-xs bg-rose-600 px-2 py-1 rounded"
                >
                  → B
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}