import Lobby from '../components/Lobby';
import GameBoard from '../components/GameBoard';
import VotingPanel from '../components/VotingPanel';
import Scoreboard from '../components/Scoreboard';

function Room({ roomState }) {
    const renderContent = () => {
        switch (roomState.status) {
            case 'lobby':
                return <Lobby roomState={roomState} />;
            case 'playing':
            case 'final_guess':
                return <GameBoard roomState={roomState} />;
            case 'voting':
                return <VotingPanel roomState={roomState} />;
            case 'scores':
                return <Scoreboard roomState={roomState} />;
            default:
                return <div>Unknown game state...</div>;
        }
    };

    return (
        <div className="w-full max-w-4xl">
            {renderContent()}
        </div>
    );
}

export default Room;