import { socket } from '../utils/socket';

function VotingPanel({ roomState }) {
    
    const me = roomState.players.find(p => p.id === socket.id);
    const hasVoted = !!me?.votedFor;

    const handleVote = (playerId) => {
        if (!hasVoted) {
            socket.emit('submitVote', { roomCode: roomState.code, votedPlayerId: playerId });
        }
    };
    
    const renderChainItem = (item, index) => {
        return (
            <div key={index} className="bg-background p-4 rounded-lg">
                <p className="text-sm text-text-secondary font-bold mb-2">Turn {index} by {item.author}</p>
                {item.type === 'doodle' ? (
                    <img src={item.content} alt="Doodle" className="rounded-md mx-auto" />
                ) : (
                    <p className="text-lg italic">"{item.content}"</p>
                )}
            </div>
        );
    }

    return (
        <div className="bg-surface p-8 rounded-lg shadow-lg">
            <h2 className="text-3xl font-bold text-center mb-4">The Reveal!</h2>

            <div className="text-center mb-6 p-4 bg-background rounded-lg">
                <p className="text-text-secondary">The original prompt was:</p>
                <p className="text-2xl font-bold text-primary">"{roomState.originalPrompt}"</p>
                <p className="text-text-secondary mt-4">The final guess was:</p>
                <p className="text-2xl font-bold text-secondary">"{roomState.finalGuess}"</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                {roomState.chain.slice(1).map(renderChainItem)}
            </div>
            
            <hr className="border-gray-600 my-8"/>
            
            <h3 className="text-2xl font-bold text-center mb-6">Who is the Impostor? 😈</h3>
            
            { hasVoted ? (
                <p className="text-center text-xl animate-pulse">Waiting for other players to vote...</p>
            ) : (
                <div className="flex flex-wrap justify-center gap-4">
                    {roomState.players.filter(p => p.id !== socket.id).map(player => (
                        <button 
                            key={player.id} 
                            onClick={() => handleVote(player.id)}
                            className="bg-secondary hover:bg-pink-500 text-white font-bold py-3 px-6 rounded-md transition-colors"
                        >
                            Vote {player.name}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

export default VotingPanel;