import { socket } from '../utils/socket';

function Scoreboard({ roomState }) {
    const isHost = socket.id === roomState.hostId;
    
    const handleNextRound = () => {
        socket.emit('nextRound', { roomCode: roomState.code });
    };

    return (
        <div className="bg-surface p-8 rounded-lg shadow-lg text-center">
            <h2 className="text-4xl font-bold text-secondary mb-6">Round Over!</h2>

            <div className="mb-8">
                <h3 className="text-2xl font-bold mb-4">Impostors Revealed!</h3>
                <div className="flex justify-center gap-4">
                {roomState.players.filter(p => p.role === 'impostor').map(impostor => (
                    <div key={impostor.id} className="bg-red-500/20 border border-red-500 p-4 rounded-lg">
                        <p className="text-2xl">😈</p>
                        <p className="font-bold text-red-300">{impostor.name}</p>
                    </div>
                ))}
                </div>
            </div>

            <h3 className="text-2xl font-bold mb-4">Leaderboard</h3>
            <div className="space-y-3 max-w-md mx-auto">
                {roomState.players.sort((a, b) => b.score - a.score).map((player, index) => (
                    <div key={player.id} className="flex justify-between items-center bg-background p-3 rounded-md">
                        <span className="font-bold">{index + 1}. {player.name} {player.role === 'impostor' && '😈'}</span>
                        <span className="text-lg font-bold text-primary">{player.score} pts</span>
                    </div>
                ))}
            </div>

            {isHost && (
                <button onClick={handleNextRound} className="mt-8 bg-primary text-white font-bold py-3 px-8 rounded-md hover:bg-indigo-500 transition-colors">
                    Next Round
                </button>
            )}
            {!isHost && (
                <p className="mt-8 text-text-secondary animate-pulse">Waiting for host to start the next round...</p>
            )}
        </div>
    );
}

export default Scoreboard;