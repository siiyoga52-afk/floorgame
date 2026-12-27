import { useEffect, useState } from 'react';
import { socket } from '../socket';

export default function DuelScreen({ state, isHost }) {
  const d = state.duel;
  const [now, setNow] = useState(Date.now());
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    setImgError(false);
  }, [d?.currentItem]);

  if (!d) return null;

  const passActive = d.passUntil && now < d.passUntil;
  const passRemaining = passActive ? Math.max(0, d.passUntil - now) : 0;
  const freezeActive = d.freezeUntil && now < d.freezeUntil;
  const countdownActive = d.countdownUntil && now < d.countdownUntil;
  const countdownNum = countdownActive ? Math.ceil((d.countdownUntil - now) / 1000) : 0;

  const current = d.currentItem;
  const isText = current && !current.file && current.prompt;
  const imgSrc = current?.file
    ? `/images/${d.categoryId}/${encodeURIComponent(current.file)}`
    : null;

  if (d.ready) {
    return (
      <div className="h-full flex flex-col items-center justify-center rounded-xl p-4 bg-slate-800 gap-6">
        <div className="text-4xl font-bold">Дуэль готова</div>
        <div className="text-2xl text-slate-300">{d.categoryName}</div>
        <div className="text-sm text-slate-400">
          {d.players[d.activeTeam]?.name} — отвечает первым
        </div>
        {isHost && (
          <button
            onClick={() => socket.emit('host_start_countdown')}
            className="bg-emerald-600 hover:bg-emerald-500 px-8 py-3 rounded-lg font-bold text-lg"
          >
            Начать дуэль
          </button>
        )}
      </div>
    );
  }

  if (countdownActive) {
    return (
      <div className="h-full flex flex-col items-center justify-center rounded-xl p-4 bg-slate-800 gap-4">
        <div className="text-2xl text-slate-300">{d.categoryName}</div>
        <div className="text-8xl font-bold text-yellow-300">{countdownNum}</div>
      </div>
    );
  }

  return (
    <div className={`h-full flex flex-col rounded-xl p-4 relative ${passActive ? 'bg-red-900/60' : 'bg-slate-800'}`}>
      {d.paused && (
        <div className="absolute inset-0 bg-slate-950/60 flex items-center justify-center z-10 rounded-xl">
          <div className="text-3xl font-bold text-yellow-300">ПАУЗА</div>
        </div>
      )}

      <div className="text-center text-lg font-semibold mb-2">
        {d.categoryName}
      </div>

      {isHost && current && (
        <div className="text-center mb-2">
          <span className="inline-block bg-slate-900 text-slate-300 text-xs px-3 py-1 rounded">
            Правильный ответ: <span className="text-emerald-400 font-bold">{current.answer}</span>
          </span>
        </div>
      )}

      {d.revealedAnswer && (
        <div className="text-center mb-3">
          <div className="inline-block bg-emerald-700 text-white text-2xl font-bold px-6 py-2 rounded-lg">
            {d.revealedAnswer}
          </div>
        </div>
      )}

      <div className="flex-1 flex items-center justify-center min-h-0">
        {passActive ? (
          <div className="text-center w-full max-w-md">
            <div className="text-4xl font-bold mb-4 text-red-200">ПАСС</div>
            <div className="h-3 bg-red-950 rounded overflow-hidden">
              <div
                className="h-full bg-red-400 transition-all"
                style={{ width: `${(passRemaining / 3000) * 100}%` }}
              />
            </div>
          </div>
        ) : isText ? (
          <div className="text-center max-w-3xl">
            <div className="text-4xl font-semibold">{current.prompt}</div>
            <div className="text-sm text-slate-400 mt-4">
              отвечает: {d.players[d.activeTeam]?.name}
            </div>
          </div>
        ) : freezeActive ? (
          <div className="text-center w-full h-full flex items-center justify-center">
            {current && !imgError ? (
              <img
                src={imgSrc}
                alt=""
                className="max-h-full max-w-full object-contain rounded-lg opacity-70"
                onError={() => setImgError(true)}
              />
            ) : null}
          </div>
        ) : (
          <div className="text-center w-full h-full flex flex-col items-center justify-center">
            {current && !imgError ? (
              <img
                src={imgSrc}
                alt=""
                className="max-h-[75vh] max-w-full object-contain rounded-lg"
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="text-4xl font-bold text-red-300">
                Нет картинки: {current?.file}
              </div>
            )}
            <div className="text-sm text-slate-400 mt-2">
              отвечает: {d.players[d.activeTeam]?.name}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}