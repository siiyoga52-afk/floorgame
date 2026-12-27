import { useState } from 'react';
import { socket } from '../socket';

export default function HostPanel({ state }) {
  const phase = state.phase;
  const [timeMode, setTimeMode] = useState(null); // { team, sign }

  if (phase === 'lobby') {
    return (
      <div className="bg-slate-800 rounded-xl p-3 flex justify-center">
        <button
          onClick={() => socket.emit('host_start_game')}
          className="bg-emerald-600 hover:bg-emerald-500 px-6 py-2 rounded font-semibold"
        >
          Начать игру
        </button>
      </div>
    );
  }

  if (phase === 'coin') {
    return null;
  }

  if (phase === 'pickChallenger') {
    const team = state.turn;
    return (
      <div className="bg-slate-800 rounded-xl p-3">
        <div className="text-sm mb-2">Кто из команды {team} выбрал категорию?</div>
        <div className="flex gap-2 flex-wrap">
          {state.teams[team].players.map((p) => (
            <button
              key={p.id}
              onClick={() => socket.emit('host_pick_challenger', { playerId: p.id })}
              className="bg-indigo-600 hover:bg-indigo-500 px-3 py-1 rounded"
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (phase === 'pickOpponent') {
    const other = state.turn === 'A' ? 'B' : 'A';
    return (
      <div className="bg-slate-800 rounded-xl p-3">
        <div className="text-sm mb-2">Кто противник из команды {other}?</div>
        <div className="flex gap-2 flex-wrap">
          {state.teams[other].players.map((p) => (
            <button
              key={p.id}
              onClick={() => socket.emit('host_pick_opponent', { playerId: p.id })}
              className="bg-rose-600 hover:bg-rose-500 px-3 py-1 rounded"
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (phase === 'duel') {
    if (state.duel?.ready) {
      return (
        <div className="bg-slate-800 rounded-xl p-3 flex justify-center">
          <button
            onClick={() => socket.emit('host_start_countdown')}
            className="bg-emerald-600 hover:bg-emerald-500 px-6 py-2 rounded font-semibold"
          >
            Начать дуэль
          </button>
        </div>
      );
    }
    return (
      <div className="bg-slate-800 rounded-xl p-3 flex flex-wrap gap-2 justify-center">
        <button
          onClick={() => socket.emit('host_correct')}
          className="bg-emerald-600 hover:bg-emerald-500 px-5 py-2 rounded font-semibold"
        >
          Верно
        </button>
        <button
          onClick={() => socket.emit('host_pass')}
          className="bg-red-600 hover:bg-red-500 px-5 py-2 rounded font-semibold"
        >
          Пасс
        </button>
        <button
          onClick={() => socket.emit('host_undo_card')}
          className="bg-slate-600 hover:bg-slate-500 px-4 py-2 rounded"
        >
          Откатить картинку
        </button>
        <button
          onClick={() => socket.emit('host_toggle_pause')}
          className="bg-yellow-600 hover:bg-yellow-500 px-4 py-2 rounded"
        >
          {state.duel?.paused ? 'Продолжить' : 'Пауза'}
        </button>

        {timeMode === null ? (
          <>
            <button
              onClick={() => setTimeMode({ team: 'A', sign: null })}
              className="bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded"
            >
              Изменить время A
            </button>
            <button
              onClick={() => setTimeMode({ team: 'B', sign: null })}
              className="bg-rose-600 hover:bg-rose-500 px-4 py-2 rounded"
            >
              Изменить время B
            </button>
          </>
        ) : (
          <div className="flex items-center gap-1 bg-slate-700 rounded px-2 py-1">
            <span className="text-xs">Команда {timeMode.team}:</span>
            {timeMode.sign === null ? (
              <>
                <button onClick={() => setTimeMode({ ...timeMode, sign: 1 })} className="bg-emerald-600 px-2 py-1 rounded text-xs">+</button>
                <button onClick={() => setTimeMode({ ...timeMode, sign: -1 })} className="bg-red-600 px-2 py-1 rounded text-xs">−</button>
              </>
            ) : (
              <>
                {[1,2,3,4,5,6,7,8,9,10].map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      socket.emit('host_change_time', { team: timeMode.team, delta: timeMode.sign * s });
                      setTimeMode(null);
                    }}
                    className="bg-slate-600 hover:bg-slate-500 px-1.5 py-0.5 rounded text-xs"
                  >
                    {s}
                  </button>
                ))}
              </>
            )}
            <button onClick={() => setTimeMode(null)} className="bg-slate-800 px-1.5 py-0.5 rounded text-xs">✕</button>
          </div>
        )}

        <button
          onClick={() => socket.emit('host_reset_duel')}
          className="bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded"
        >
          Сбросить дуэль
        </button>
      </div>
    );
  }

  if (phase === 'finished') {
    return (
      <div className="bg-slate-800 rounded-xl p-3 text-center font-semibold">
        Победила команда {state.winner}
      </div>
    );
  }

  return null;
}