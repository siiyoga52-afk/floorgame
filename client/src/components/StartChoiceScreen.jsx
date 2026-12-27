import { socket } from '../socket';

export default function StartChoiceScreen({ state, isHost }) {
  return (
    <div className="h-full flex flex-col items-center justify-center gap-6">
      <h2 className="text-3xl font-bold">Кто первый выбирает категорию?</h2>

      {isHost ? (
        <div className="flex gap-4">
          <button
            onClick={() => socket.emit('host_choose_first_team', { team: 'A' })}
            className="bg-indigo-600 hover:bg-indigo-500 px-8 py-4 rounded-xl text-xl font-bold"
          >
            Команда A
          </button>
          <button
            onClick={() => socket.emit('host_choose_first_team', { team: 'B' })}
            className="bg-rose-600 hover:bg-rose-500 px-8 py-4 rounded-xl text-xl font-bold"
          >
            Команда B
          </button>
        </div>
      ) : (
        <div className="text-slate-400">Ведущий выбирает первую команду...</div>
      )}
    </div>
  );
}