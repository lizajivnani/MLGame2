import { User, Room, GameState, GameSequence, Course, UserRole, GameMode, CrosswordLevel } from '../types';

const KEYS = {
  USERS: 'oasus_users',
  ACTIVE_GAMES: 'oasus_active_games',
  GAME_PREFIX: 'oasus_game_state_',
};

// --- User Management ---

export const registerUser = (username: string, password?: string): boolean => {
  const users = getUsers();
  if (users.find(u => u.username === username)) return false;
  
  users.push({ 
    username, 
    password, 
    role: UserRole.STUDENT,
    stats: {
      totalPoints: 0,
      bios201Attempts: 0,
      bios201Correct: 0,
      bios344Attempts: 0,
      bios344Correct: 0,
      missedConcepts: {},
      totalErrors: 0,
      totalTimeSeconds: 0,
      sessionsPlayed: 0
    }
  });
  localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  return true;
};

export const loginUser = (username: string, password?: string): User | null => {
  if (username === 'tutor') {
    if (password === 'rice_bios') {
      return { 
        username: 'tutor', 
        role: UserRole.TUTOR, 
        stats: { 
            totalPoints: 0, bios201Attempts: 0, bios201Correct: 0, bios344Attempts: 0, bios344Correct: 0, missedConcepts: {},
            totalErrors: 0, totalTimeSeconds: 0, sessionsPlayed: 0
        } 
      };
    }
    return null;
  }
  
  const users = getUsers();
  const user = users.find(u => u.username === username);
  
  if (user && user.password === password) {
    return user;
  }
  return null;
};

export const getUsers = (): User[] => {
  const str = localStorage.getItem(KEYS.USERS);
  const users = str ? JSON.parse(str) : [];
  return users.map((u: any) => ({
    ...u,
    stats: {
        ...u.stats,
        totalErrors: u.stats.totalErrors || 0,
        totalTimeSeconds: u.stats.totalTimeSeconds || 0,
        sessionsPlayed: u.stats.sessionsPlayed || 0
    }
  }));
};

// --- Analytics & Game End ---

export const updateGameResult = (roomId: string, winners: string[], course: Course, mistakes: string[]) => {
  const users = getUsers();
  let usersUpdated = false;

  winners.forEach(winnerName => {
    const user = users.find(u => u.username === winnerName);
    if (user) {
      usersUpdated = true;
      user.stats.totalPoints += 100;
      user.stats.sessionsPlayed += 1;
      user.stats.totalTimeSeconds += 30;
      user.stats.totalErrors += mistakes.length;

      if (course === 'BIOS 201') {
        user.stats.bios201Attempts += 1;
        user.stats.bios201Correct += 1;
      } else {
        user.stats.bios344Attempts += 1;
        user.stats.bios344Correct += 1;
      }

      mistakes.forEach(topic => {
        user.stats.missedConcepts[topic] = (user.stats.missedConcepts[topic] || 0) + 1;
      });
    }
  });

  if (usersUpdated) {
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  }
};

export const finishRoom = (roomId: string) => {
  // We don't delete the room in named sessions, just set status to WAITING or maintain it
  // But for the game loop, we must clear the GameState data to prevent auto-rejoin loops
  const state = getGameState(roomId);
  if (state) {
      const resetState: GameState = {
          ...state,
          currentStep: 0,
          winner: undefined,
          status: 'playing', // Reset status so it doesn't stay finished
          history: [],
          sequenceData: [], // Clear sequence to stop Lobby loop
          generatedLevel: undefined, // Clear level to stop Lobby loop
          crosswordState: state.crosswordState ? {} : undefined
      };
      updateGameState(resetState);
  }
};

// --- Room Management (Session Level) ---

export const getRooms = (): Room[] => {
  const str = localStorage.getItem(KEYS.ACTIVE_GAMES);
  return str ? JSON.parse(str) : [];
};

export const createNamedRoom = (roomName: string, host: string, course: Course): Room | null => {
    const rooms = getRooms();
    if (rooms.find(r => r.name === roomName)) return null; // Exists

    const newRoom: Room = {
        id: roomName, // ID is the name for simplicity in this requirement
        name: roomName,
        host,
        course,
        topic: 'Lobby',
        difficulty: 'Standard' as any,
        mode: 'STANDARD' as any,
        status: 'WAITING' as any,
        sequenceId: '',
        initialLevelIndex: 0
    };

    rooms.push(newRoom);
    localStorage.setItem(KEYS.ACTIVE_GAMES, JSON.stringify(rooms));
    return newRoom;
};

export const joinNamedRoom = (roomName: string, guest: string): Room | null => {
    const rooms = getRooms();
    const roomIndex = rooms.findIndex(r => r.name === roomName);
    
    if (roomIndex === -1) return null; // Not found
    
    const room = rooms[roomIndex];
    if (room.p2 && room.p2 !== guest) return null; // Full

    room.p2 = guest;
    room.status = 'PLAYING' as any; // Session is active
    
    // Update rooms list
    rooms[roomIndex] = room;
    localStorage.setItem(KEYS.ACTIVE_GAMES, JSON.stringify(rooms));

    // Also update/init GameState if it exists to ensure P2 is synced immediately
    const stateKey = KEYS.GAME_PREFIX + room.id;
    const stateStr = localStorage.getItem(stateKey);
    if (stateStr) {
        const state: GameState = JSON.parse(stateStr);
        state.p2 = guest;
        localStorage.setItem(stateKey, JSON.stringify(state));
    }

    return room;
};

// --- Game Logic Injection ---

export const setupGameInRoom = (roomId: string, topic: string, mode: GameMode, sequence?: GameSequence, level?: CrosswordLevel) => {
    const rooms = getRooms();
    const roomIndex = rooms.findIndex(r => r.id === roomId);
    if (roomIndex === -1) return;

    // Update Room Metadata
    rooms[roomIndex].topic = topic;
    rooms[roomIndex].mode = mode;
    localStorage.setItem(KEYS.ACTIVE_GAMES, JSON.stringify(rooms));

    // Update/Create Game State
    let currentState = getGameState(roomId);
    
    // If state doesn't exist, create it. If it does, update it.
    // Preserving players is critical.
    const p1 = rooms[roomIndex].host;
    const p2 = rooms[roomIndex].p2 || '';

    const newState: GameState = {
        roomId,
        p1,
        p2,
        turn: p1, // Host starts
        currentStep: 0,
        levelIndex: 0,
        topic,
        status: 'playing', // Explicitly start playing
        sequenceData: sequence?.steps || [],
        history: [],
        crosswordState: mode === GameMode.LEXICON ? {} : undefined,
        generatedLevel: level,
        winner: undefined
    };

    localStorage.setItem(KEYS.GAME_PREFIX + roomId, JSON.stringify(newState));
};

// --- Game State Management ---

export const getGameState = (roomId: string): GameState | null => {
  const str = localStorage.getItem(KEYS.GAME_PREFIX + roomId);
  return str ? JSON.parse(str) : null;
};

export const updateGameState = (state: GameState) => {
  localStorage.setItem(KEYS.GAME_PREFIX + state.roomId, JSON.stringify(state));
};

export const initializeGameSequence = (roomId: string, sequence: GameSequence) => {
  const state = getGameState(roomId);
  if (state) {
    state.sequenceData = sequence.steps;
    state.status = 'playing';
    updateGameState(state);
  }
};

export const moveToNextLevel = (roomId: string, nextLevelIndex: number, nextSequence: GameSequence): GameState | null => {
  const state = getGameState(roomId);
  if (!state) return null;

  const newState: GameState = {
    ...state,
    levelIndex: nextLevelIndex,
    currentStep: 0,
    sequenceData: nextSequence?.steps || [],
    history: [],
    winner: undefined, // Clears the win modal
    status: 'playing', // Reset to playing for next level
    turn: state.p1, // Reset turn to Host
    crosswordState: state.crosswordState ? {} : undefined // Reset crossword grid
  };
  updateGameState(newState);
  return newState;
};