import Board from './Board';
import TeamPanel from './TeamPanel';
import DuelistSlot from './DuelistSlot';
import DuelScreen from './DuelScreen';
import DuelEndScreen from './DuelEndScreen';
import HostPanel from './HostPanel';
import LobbyPanel from './LobbyPanel';
import StartChoiceScreen from './StartChoiceScreen';

export default function Game({ state, me }) {
  const isHost = me.role === 'host';
  const phase = state.phase;
  const duel = state.duel;
  const inDuel = phase === 'duel' && duel;
  const inDuelEnd = phase === 'duelEnd' && state.duelResult;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4">
      <div
        className="grid gap-4 h-[calc(100vh-2rem)] transition-all duration-300"
        style={{
          gridTemplateColumns: inDuel || inDuelEnd
            ? '200px 220px 1fr 220px 200px'
            : '220px 0px 1fr 0px 220px',
        }}
      >
        <TeamPanel
          team="A"
          state={state}
          isHost={isHost}
          selecting={phase === 'choosing' && state.turn === 'A'}
        />

        <div className={inDuel ? '' : 'overflow-hidden'}>
          {inDuel && <DuelistSlot team="A" state={state} />}
        </div>

        <div className="flex flex-col gap-4 overflow-hidden min-w-0 relative">
          <div className="flex-1 overflow-auto min-h-0">
            {phase === 'lobby' && <LobbyPanel state={state} isHost={isHost} />}
            {phase === 'startChoice' && <StartChoiceScreen state={state} isHost={isHost} />}
            {phase === 'duel' && <DuelScreen state={state} isHost={isHost} />}
            {phase === 'duelEnd' && <DuelEndScreen state={state} isHost={isHost} />}
            {(phase === 'choosing' || phase === 'pickChallenger' || phase === 'pickOpponent' || phase === 'finished') && (
              <Board state={state} isHost={isHost} />
            )}
          </div>

          {isHost && <HostPanel state={state} />}
        </div>

        <div className={inDuel ? '' : 'overflow-hidden'}>
          {inDuel && <DuelistSlot team="B" state={state} />}
        </div>

        <TeamPanel
          team="B"
          state={state}
          isHost={isHost}
          selecting={phase === 'choosing' && state.turn === 'B'}
        />
      </div>
    </div>
  );
}