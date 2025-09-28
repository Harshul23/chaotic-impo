import { useState, useEffect } from 'react';
import { socket } from './utils/socket';
import Home from './pages/Home';
import Room from './pages/Room';

function App() {
  const [roomState, setRoomState] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    socket.on('connect', () => {
      console.log('Connected to server!');
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from server!');
      setRoomState(null); // Reset on disconnect
    });

    const handleUpdate = (newState) => setRoomState(newState);
    const handleRoomCreated = (newState) => setRoomState(newState);
    const handleRoomJoined = (newState) => setRoomState(newState);
    const handleGameStarted = (newState) => setRoomState(newState);
    
    const handleError = (err) => {
        setError(err.message);
        setTimeout(() => setError(''), 3000); // Clear error after 3s
    };

    socket.on('updateGameState', handleUpdate);
    socket.on('roomCreated', handleRoomCreated);
    socket.on('roomJoined', handleRoomJoined);
    socket.on('gameStarted', handleGameStarted);
    socket.on('error', handleError);

    return () => {
      socket.off('updateGameState', handleUpdate);
      socket.off('roomCreated', handleRoomCreated);
      socket.off('roomJoined', handleRoomJoined);
      socket.off('gameStarted', handleGameStarted);
      socket.off('error', handleError);
    };
  }, []);

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4">
        <h1 className="text-5xl font-bold text-center mb-2">
            Chaos <span className="text-secondary">Impostors</span> 😈
        </h1>
        <p className="text-text-secondary mb-8">The game of delightful deception.</p>
        
        {error && <div className="bg-red-500 text-white p-2 rounded-md mb-4">{error}</div>}

        { !roomState ? <Home /> : <Room roomState={roomState} /> }

    </div>
  );
}

export default App;