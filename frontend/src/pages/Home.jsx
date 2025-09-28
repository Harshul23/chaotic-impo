import { useState } from 'react';
import { socket } from '../utils/socket';

function Home() {
    const [playerName, setPlayerName] = useState('');
    const [roomCode, setRoomCode] = useState('');

    const handleCreateRoom = (e) => {
        e.preventDefault();
        if (playerName.trim()) {
            socket.emit('createRoom', { playerName });
        }
    };

    const handleJoinRoom = (e) => {
        e.preventDefault();
        if (playerName.trim() && roomCode.trim()) {
            socket.emit('joinRoom', { playerName, roomCode: roomCode.toUpperCase() });
        }
    };

    return (
        <div className="w-full max-w-md bg-surface p-8 rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold mb-6 text-center">Join the Chaos</h2>
            <div className="mb-4">
                <input
                    type="text"
                    placeholder="Enter your name"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    className="w-full px-4 py-2 rounded-md bg-background border border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary"
                />
            </div>
            
            <form onSubmit={handleCreateRoom} className="mb-4">
                <button type="submit" disabled={!playerName.trim()} className="w-full bg-primary text-white font-bold py-2 px-4 rounded-md hover:bg-indigo-500 disabled:bg-gray-500 transition-colors">
                    Create New Room
                </button>
            </form>

            <div className="flex items-center my-6">
                <div className="flex-grow border-t border-gray-600"></div>
                <span className="flex-shrink mx-4 text-text-secondary">OR</span>
                <div className="flex-grow border-t border-gray-600"></div>
            </div>

            <form onSubmit={handleJoinRoom}>
                <input
                    type="text"
                    placeholder="Enter room code"
                    value={roomCode}
                    onChange={(e) => setRoomCode(e.target.value)}
                    maxLength="5"
                    className="w-full px-4 py-2 rounded-md bg-background border border-gray-600 focus:outline-none focus:ring-2 focus:ring-secondary mb-4 uppercase"
                />
                <button type="submit" disabled={!playerName.trim() || !roomCode.trim()} className="w-full bg-secondary text-white font-bold py-2 px-4 rounded-md hover:bg-pink-500 disabled:bg-gray-500 transition-colors">
                    Join Room
                </button>
            </form>
        </div>
    );
}

export default Home;