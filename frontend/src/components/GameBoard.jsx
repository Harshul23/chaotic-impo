import { useState, useEffect } from 'react';
import { socket } from '../utils/socket';
import DoodleCanvas from './DoodleCanvas';

function GameBoard({ roomState }) {
    const [submission, setSubmission] = useState('');
    const me = roomState.players.find(p => p.id === socket.id);
    const isMyTurn = roomState.currentPlayerId === socket.id;
    const currentPlayer = roomState.players.find(p => p.id === roomState.currentPlayerId);
    const currentTask = roomState.currentTransformation;
    const previousContent = roomState.chain[roomState.chain.length - 1];

    const handleSubmit = (e) => {
        e.preventDefault();
        if (submission.trim() || currentTask.type === 'doodle') { // Doodle can be an empty string for the data URL
            socket.emit('submitTransformation', { roomCode: roomState.code, content: submission });
            setSubmission('');
        }
    };
    
    const handleDoodleSubmit = (dataUrl) => {
        socket.emit('submitTransformation', { roomCode: roomState.code, content: dataUrl });
    };

    const renderMyTurn = () => {
        return (
            <div className="w-full">
                <h3 className="text-3xl font-bold text-center text-secondary mb-2">{currentTask.name}</h3>
                <p className="text-center text-text-secondary mb-6">Your role: <span className={me.role === 'impostor' ? 'text-red-400 font-bold' : 'text-green-400 font-bold'}>{me.role.toUpperCase()}</span></p>

                {currentTask.type === 'doodle' ? (
                     <DoodleCanvas onDone={handleDoodleSubmit} />
                ) : (
                    <form onSubmit={handleSubmit} className="flex flex-col items-center">
                         {currentTask.type === 'forbidden-words' && (
                            <p className="mb-2 text-red-400">Forbidden words: {currentTask.data.join(', ')}</p>
                        )}
                        <textarea
                            value={submission}
                            onChange={(e) => setSubmission(e.target.value)}
                            className="w-full max-w-lg h-32 p-4 rounded-md bg-background border border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary mb-4"
                            placeholder="Type your transformation here..."
                        />
                        <button type="submit" className="bg-primary text-white font-bold py-2 px-8 rounded-md hover:bg-indigo-500 transition-colors">Submit</button>
                    </form>
                )}
            </div>
        );
    };

    const renderWaiting = () => {
        return (
            <div className="text-center">
                <h3 className="text-2xl font-bold animate-pulse">Waiting for {currentPlayer?.name}...</h3>
                <p className="text-text-secondary mt-2">They are completing the task: <span className="font-bold text-secondary">{currentTask.name}</span></p>
            </div>
        );
    };
    
    const renderPreviousContent = () => {
        if (!previousContent) return null;
        
        switch (previousContent.type) {
            case 'prompt':
            case 'emoji-only':
            case 'mathify':
            case 'rhyme':
            case 'riddle':
            case 'forbidden-words':
                 return <div className="p-4 bg-background rounded-lg mb-6 max-w-2xl mx-auto"><p className="text-lg text-center italic">"{previousContent.content}"</p></div>;
            case 'doodle':
                return <div className="p-4 bg-background rounded-lg mb-6 max-w-2xl mx-auto"><img src={previousContent.content} alt="Doodle from previous player" className="mx-auto rounded-md border-2 border-surface"/></div>;
            default:
                return null;
        }
    };

    return (
        <div className="bg-surface p-8 rounded-lg shadow-lg flex flex-col items-center">
            <h2 className="text-xl font-bold mb-2">Turn {roomState.turnNumber + 1} / {roomState.players.length}</h2>
            <div className="w-full mb-6">
                <div className="bg-gray-700 rounded-full h-2.5">
                    <div className="bg-secondary h-2.5 rounded-full" style={{ width: `${((roomState.turnNumber + 1) / roomState.players.length) * 100}%` }}></div>
                </div>
            </div>
            
            {renderPreviousContent()}

            {isMyTurn ? renderMyTurn() : renderWaiting()}
        </div>
    );
}

export default GameBoard;