import { nanoid } from 'nanoid';

// In-memory store for game rooms
const gameRooms = {};

// Game configuration
const PROMPTS = [
  "A zombie solving a Rubik’s cube in the shower",
  "A platypus DJing at a silent disco",
  "A robot trying to eat spaghetti",
  "A wizard ordering a pizza",
  "A ghost trying to use a smartphone",
  "A dinosaur riding a unicycle",
  "A vampire flossing its teeth",
  "An octopus knitting a sweater",
];

const TRANSFORMATIONS = [
  { type: 'emoji-only', name: 'Emoji Only' },
  { type: 'mathify', name: 'Mathify It' },
  { type: 'forbidden-words', name: 'Forbidden Words' },
  { type: 'rhyme', name: 'Rhyme Time' },
  { type: 'doodle', name: '15s Doodle' },
  { type: 'riddle', name: 'Riddle Trap' },
];

const FORBIDDEN_WORDS_LIST = ['the', 'a', 'is', 'it', 'in', 'of', 'and'];

export const initializeGameLogic = (io) => {

  const sendGameState = (roomCode) => {
    if (gameRooms[roomCode]) {
      io.to(roomCode).emit('updateGameState', gameRooms[roomCode]);
    }
  };

  const getNextPlayer = (room) => {
    const currentIndex = room.players.findIndex(p => p.id === room.currentPlayerId);
    const nextIndex = (currentIndex + 1) % room.players.length;
    return room.players[nextIndex];
  };

  const startNextTurn = (roomCode) => {
    const room = gameRooms[roomCode];
    if (!room) return;
    
    // Move to the next player
    const nextPlayer = getNextPlayer(room);
    room.currentPlayerId = nextPlayer.id;
    room.turnNumber++;
    
    // Check if the round is over
    if (room.turnNumber >= room.players.length) {
      // Time for the final guess
      room.status = 'final_guess';
      room.currentTransformation = { type: 'final-guess', name: 'Final Guess' };
    } else {
      // Assign a new random transformation
      room.currentTransformation = TRANSFORMATIONS[Math.floor(Math.random() * TRANSFORMATIONS.length)];
      if (room.currentTransformation.type === 'forbidden-words') {
        room.currentTransformation.data = FORBIDDEN_WORDS_LIST.slice(0, 3); // Give 3 random forbidden words
      }
    }
    
    sendGameState(roomCode);
  };

  io.on('connection', (socket) => {
    console.log(`🔌 New client connected: ${socket.id}`);

    socket.on('createRoom', ({ playerName }) => {
      const roomCode = nanoid(5).toUpperCase();
      const host = { id: socket.id, name: playerName, score: 0 };
      gameRooms[roomCode] = {
        code: roomCode,
        players: [host],
        hostId: socket.id,
        status: 'lobby', // lobby, playing, voting, scores
        chain: [],
      };
      socket.join(roomCode);
      socket.emit('roomCreated', gameRooms[roomCode]);
      console.log(`🚪 Room ${roomCode} created by ${playerName}`);
    });

    socket.on('joinRoom', ({ roomCode, playerName }) => {
      const room = gameRooms[roomCode];
      if (!room) {
        return socket.emit('error', { message: 'Room not found.' });
      }
      if (room.players.length >= 10) {
        return socket.emit('error', { message: 'Room is full.' });
      }
      if (room.status !== 'lobby') {
        return socket.emit('error', { message: 'Game has already started.' });
      }

      const newPlayer = { id: socket.id, name: playerName, score: 0 };
      room.players.push(newPlayer);
      socket.join(roomCode);
      socket.emit('roomJoined', room); // Send state to the joining player
      io.to(roomCode).emit('updateGameState', room); // Update all players in the room
      console.log(`${playerName} joined room ${roomCode}`);
    });

    socket.on('startGame', ({ roomCode }) => {
      const room = gameRooms[roomCode];
      if (!room || room.hostId !== socket.id) return;
      
      // Assign roles
      const shuffledPlayers = [...room.players].sort(() => 0.5 - Math.random());
      const impostorCount = Math.max(1, Math.floor(room.players.length / 4));
      shuffledPlayers.forEach((p, index) => {
        const playerInRoom = room.players.find(rp => rp.id === p.id);
        playerInRoom.role = index < impostorCount ? 'impostor' : 'normal';
      });

      // Setup first turn
      room.status = 'playing';
      room.originalPrompt = PROMPTS[Math.floor(Math.random() * PROMPTS.length)];
      room.chain = [{
          type: 'prompt',
          content: room.originalPrompt,
          author: 'Game Master'
      }];
      room.turnNumber = 0;
      room.currentPlayerId = room.players[0].id;
      room.currentTransformation = TRANSFORMATIONS[Math.floor(Math.random() * TRANSFORMATIONS.length)];
       if (room.currentTransformation.type === 'forbidden-words') {
        room.currentTransformation.data = FORBIDDEN_WORDS_LIST.slice(0, 3);
      }

      // Send personalized game state to each player (so they see their role)
      room.players.forEach(p => {
        io.to(p.id).emit('gameStarted', gameRooms[roomCode]);
      });
      console.log(`🚀 Game started in room ${roomCode}`);
    });

    socket.on('submitTransformation', ({ roomCode, content }) => {
      const room = gameRooms[roomCode];
      if (!room || socket.id !== room.currentPlayerId) return;

      const player = room.players.find(p => p.id === socket.id);
      room.chain.push({
        type: room.currentTransformation.type,
        content: content,
        author: player.name,
      });

      // Is it the last turn (final guess submission)?
      if (room.status === 'final_guess') {
        room.status = 'voting';
        room.finalGuess = content;
      } else {
        startNextTurn(roomCode);
      }
      
      sendGameState(roomCode);
    });

    socket.on('submitVote', ({ roomCode, votedPlayerId }) => {
        const room = gameRooms[roomCode];
        if (!room || room.status !== 'voting') return;

        const voter = room.players.find(p => p.id === socket.id);
        if (voter && !voter.votedFor) {
            voter.votedFor = votedPlayerId;
        }

        const allVoted = room.players.every(p => p.votedFor);
        if (allVoted) {
            // Tally votes and calculate scores
            const voteCounts = {};
            room.players.forEach(p => {
                voteCounts[p.votedFor] = (voteCounts[p.votedFor] || 0) + 1;
            });
            
            room.players.forEach(p => {
                const votedPlayer = room.players.find(pl => pl.id === p.votedFor);
                // Normal players get points for catching impostors
                if (p.role === 'normal' && votedPlayer.role === 'impostor') {
                    p.score += 100;
                }
                // Impostors get points for not being caught
                if (p.role === 'impostor' && (voteCounts[p.id] || 0) === 0) {
                    p.score += 150;
                }
            });
            
            // TODO: Add points for accuracy (chaos)
            
            room.status = 'scores';
            room.voteResults = voteCounts;
            sendGameState(roomCode);
        }
    });

    socket.on('nextRound', ({ roomCode }) => {
        const room = gameRooms[roomCode];
        if (!room || room.hostId !== socket.id) return;
        
        // Reset round-specific data
        room.players.forEach(p => {
            delete p.role;
            delete p.votedFor;
        });
        
        // Restart the game flow
        io.to(roomCode).emit('startGame', { roomCode }); // Re-use the startGame event
        // A bit of a shortcut, ideally this would be a separate 'startRound' function
        const eventArgs = { roomCode };
        // Manually trigger the startGame logic again. In a bigger app, refactor this.
        const handler = socket.listeners('startGame')[0];
        if (handler) handler(eventArgs);
    });

    socket.on('disconnect', () => {
      console.log(`👋 Client disconnected: ${socket.id}`);
      // Find which room the player was in and remove them
      for (const roomCode in gameRooms) {
        const room = gameRooms[roomCode];
        const playerIndex = room.players.findIndex(p => p.id === socket.id);
        if (playerIndex !== -1) {
          room.players.splice(playerIndex, 1);
          // If room is empty, delete it
          if (room.players.length === 0) {
            delete gameRooms[roomCode];
            console.log(`🗑️ Room ${roomCode} is empty and has been deleted.`);
          } else {
            // If host left, assign a new host
            if (room.hostId === socket.id) {
              room.hostId = room.players[0].id;
            }
            sendGameState(roomCode);
          }
          break;
        }
      }
    });
  });
};