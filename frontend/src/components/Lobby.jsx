import { socket } from '../utils/socket';

function Lobby({ roomState }) {
    const isHost = socket.id === roomState.hostId;

    const handleStartGame = () => {
        socket.emit('startGame', { roomCode: roomState.code });
    };

    const copyCodeToClipboard = () => {
        navigator.clipboard.writeText(roomState.code);
        // Add a small visual indicator if you like
    };

    return (
        <div className="bg-surface p-8 rounded-lg shadow-lg text-center">
            <h2 className="text-3xl font-bold mb-4">Lobby</h2>
            <p className="text-text-secondary mb-6">Waiting for players to join...</p>
            
            <div className="mb-6">
                <span className="text-text-secondary">Room Code:</span>
                <div 
                    className="text-4xl font-bold tracking-widest text-secondary bg-background p-3 rounded-md inline-block ml-4 cursor-pointer"
                    onClick={copyCodeToClipboard}
                    title="Copy to Clipboard"
                >
                    {roomState.code}
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                {roomState.players.map(player => (
                    <div key={player.id} className="bg-background p-4 rounded-md text-center">
                        <div className="text-4xl mb-2">👤</div>
                        <p className="font-semibold truncate">{player.name}</p>
                        {player.id === roomState.hostId && <span className="text-xs text-primary">HOST</span>}
                    </div>
                ))}
            </div>

            {isHost && (
                <button 
                    onClick={handleStartGame}
                    disabled={roomState.players.length < 3} // Example: require min 3 players
                    className="w-full max-w-xs mx-auto bg-primary text-white font-bold py-3 px-4 rounded-md hover:bg-indigo-500 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
                >
                    {roomState.players.length < 3 ? 'Need at least 3 players' : 'Start Game'}
                </button>
            )}
            {!isHost && (
                <p className="text-text-secondary animate-pulse">Waiting for the host to start the game...</p>
            )}
        </div>
    );
}

export default Lobby;