import { socket } from '../socket';

export default function Board({ state, isHost }) {
  return (
    <div className="h-full flex flex-col relative">
      <div className="grid grid-cols-5 gap-2 flex-1">
        {state.board.map((cell, idx) => {
          const closed = cell.state === 'closed';
          const color = closed
            ? cell.winner === 'A'
              ? 'bg-indigo-800'
              : 'bg-rose-800'
            : 'bg-slate-700 hover:bg-slate-600';
          return (
            <button
              key={idx}
              disabled={!isHost || closed || state.phase !== 'choosing'}
              onClick={() => socket.emit('host_pick_cell', { index: idx })}
              className={`rounded-lg p-2 text-center text-sm font-semibold transition ${color} ${closed ? 'opacity-60' : ''}`}
            >
              {cell.categoryName}
            </button>
          );
        })}
      </div>
    </div>
  );
}