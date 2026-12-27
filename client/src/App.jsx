import { useEffect, useState } from 'react';
import { socket } from './socket';
import Lobby from './components/Lobby';
import Game from './components/Game';
import SoundEffects from './components/SoundEffects';

export default function App() {
  const [joined, setJoined] = useState(null);
  const [state, setState] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    socket.on('joined', (info) => setJoined(info));
    socket.on('state', (s) => setState(s));
    socket.on('error_msg', (msg) => {
      setError(msg);
      setTimeout(() => setError(null), 3000);
    });
    return () => {
      socket.off('joined');
      socket.off('state');
      socket.off('error_msg');
    };
  }, []);

  function handleJoin(info) {
    const send = () => socket.emit('join', info);
    if (socket.connected) send();
    else {
      socket.once('connect', send);
      socket.connect();
    }
  }

  if (!joined) {
    return (
      <>
        {error && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-red-600 text-white px-4 py-2 rounded z-50">
            {error}
          </div>
        )}
        <Lobby onJoin={handleJoin} />
      </>
    );
  }

  if (!state) {
    return <div className="p-8 text-center">Загрузка...</div>;
  }

  return (
    <>
      {error && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-red-600 text-white px-4 py-2 rounded z-50">
          {error}
        </div>
      )}
      <SoundEffects state={state} />
      <Game state={state} me={joined} />
    </>
  );
}