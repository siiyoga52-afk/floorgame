import { useState } from 'react';

export default function Lobby({ onJoin }) {
  const [roomId, setRoomId] = useState('MAIN');
  const [name, setName] = useState('');
  const [hostKey, setHostKey] = useState('');

  function submit(e) {
    e.preventDefault();
    const playerId = 'p_' + Math.random().toString(36).slice(2, 9);
    onJoin({
      roomId: roomId.trim().toUpperCase(),
      name: name.trim() || 'Игрок',
      role: 'player',
      playerId,
    });
  }

  function hostLogin() {
    onJoin({
      roomId: roomId.trim().toUpperCase(),
      name: 'Ведущий',
      role: 'host',
      hostKey: hostKey.trim(),
    });
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 text-slate-100 p-4">
      <form onSubmit={submit} className="bg-slate-800 p-6 rounded-2xl w-full max-w-md space-y-4 shadow-xl">
        <h1 className="text-2xl font-bold text-center">The Floor — локальная версия</h1>

        <div>
          <label className="block text-sm mb-1">Код комнаты</label>
          <input
            className="w-full bg-slate-700 rounded px-3 py-2"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm mb-1">Имя</label>
          <input
            className="w-full bg-slate-700 rounded px-3 py-2"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Как тебя зовут"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-emerald-600 hover:bg-emerald-500 py-2 rounded font-semibold"
        >
          Войти в комнату
        </button>

        <div className="border-t border-slate-700 pt-4 space-y-2">
          <div className="text-xs text-slate-400">Вход для ведущего</div>
          <input
            className="w-full bg-slate-700 rounded px-3 py-2 text-sm"
            value={hostKey}
            onChange={(e) => setHostKey(e.target.value)}
            placeholder="Пароль"
          />
          <button
            type="button"
            onClick={hostLogin}
            className="w-full bg-indigo-600 hover:bg-indigo-500 py-2 rounded font-semibold"
          >
            Войти как ведущий
          </button>
        </div>
      </form>
    </div>
  );
}