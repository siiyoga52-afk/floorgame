import { socket } from '../socket';

export default function DuelEndScreen({ state, isHost }) {
  const r = state.duelResult;
  if (!r) return null;

  return (
    <div className="h-full flex flex-col items-center justify-center rounded-xl p-6 bg-slate-800 gap-6">
      <div className="text-2xl text-slate-300">Победитель</div>
      <div className="text-6xl font-bold text-emerald-400">{r.winnerName}</div>
      <div className="text-lg text-slate-400">{r.categoryName}</div>

      <div className="flex gap-8 text-sm text-slate-400">
        <div>A: {r.timeLeft?.A?.toFixed(1)} с</div>
        <div>B: {r.timeLeft?.B?.toFixed(1)} с</div>
      </div>

      {isHost && (
        <button
          onClick={() => socket.emit('host_clear_duel_result')}
          className="bg-emerald-600 hover:bg-emerald-500 px-8 py-3 rounded-lg font-bold text-lg"
        >
          Продолжить
        </button>
      )}
    </div>
  );
}