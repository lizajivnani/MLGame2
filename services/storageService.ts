import { User, Room, GameState, GameSequence, Course, UserRole, GameMode, CrosswordLevel, SessionStepLog, SessionLog } from '../types';

const KEYS = {
  USERS: 'oasus_users',
  ACTIVE_GAMES: 'oasus_active_games',
  GAME_PREFIX: 'oasus_game_state_',
};

// --- User Management ---

export const initializeMockData = () => {
    // Requirements changed: No mock data seeding.
};

export const registerUser = (username: string, password?: string): boolean => {
  const users = getUsers();
  if (users.find(u => u.username === username)) return false;
  
  users.push({ 
    username, 
    password, 
    role: UserRole.STUDENT, // Crucial for Tutor Dashboard filtering
    sessionHistory: [],
    stats: {
      totalPoints: 0,
      bios201Attempts: 0,
      bios201Correct: 0,
      bios344Attempts: 0,
      bios344Correct: 0,
      missedConcepts: {},
      totalErrors: 0,
      totalTimeSeconds: 0,
      sessionsPlayed: 0,
      totalClicks: 0
    }
  });
  localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  return true;
};

export const loginUser = (username: string, password?: string): User | null => {
  // Hardcoded Tutor Credentials (Hidden from UI)
  if (username === 'tutor') {
    if (password === 'admin') {
      return { 
        username: 'tutor', 
        role: UserRole.TUTOR,
        sessionHistory: [], 
        stats: { 
            totalPoints: 0, bios201Attempts: 0, bios201Correct: 0, bios344Attempts: 0, bios344Correct: 0, missedConcepts: {},
            totalErrors: 0, totalTimeSeconds: 0, sessionsPlayed: 0, totalClicks: 0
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
    sessionHistory: u.sessionHistory || [], // Ensure array exists
    stats: {
        ...u.stats,
        totalErrors: u.stats.totalErrors || 0,
        totalTimeSeconds: u.stats.totalTimeSeconds || 0,
        sessionsPlayed: u.stats.sessionsPlayed || 0,
        totalClicks: u.stats.totalClicks || 0
    }
  }));
};

export const sendIntervention = (username: string, message: string) => {
    const users = getUsers();
    const idx = users.findIndex(u => u.username === username);
    if (idx !== -1) {
        users[idx].interventionMessage = message;
        localStorage.setItem(KEYS.USERS, JSON.stringify(users));
    }
};

export const clearIntervention = (username: string) => {
    const users = getUsers();
    const idx = users.findIndex(u => u.username === username);
    if (idx !== -1) {
        delete users[idx].interventionMessage;
        localStorage.setItem(KEYS.USERS, JSON.stringify(users));
    }
};

// --- Analytics & Game End ---

// Original function kept for Lexicon (shared stats)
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
      user.stats.totalClicks = (user.stats.totalClicks || 0) + 15 + mistakes.length;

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
      
      // Removed Legacy Log push from here to avoid duplication with saveCrosswordSession
    }
  });

  if (usersUpdated) {
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  }
};

// New function for Standard Mode (Individual Stats)
export const saveStandardLevelStats = (
    username: string, 
    course: Course, 
    mistakes: string[], 
    totalClicks: number, 
    errors: number,
    topic: string,
    levelIndex: number,
    sessionDetails: SessionStepLog[],
    totalDuration: number // New: Seconds
) => {
  const users = getUsers();
  const user = users.find(u => u.username === username);
  
  if (user) {
    user.stats.totalPoints += 100;
    user.stats.sessionsPlayed += 1;
    user.stats.totalTimeSeconds += totalDuration;
    user.stats.totalErrors += errors;
    user.stats.totalClicks = (user.stats.totalClicks || 0) + totalClicks;

    if (course === 'BIOS 201') {
      user.stats.bios201Attempts += 1;
      user.stats.bios201Correct += 1;
    } else {
      user.stats.bios344Attempts += 1;
      user.stats.bios344Correct += 1;
    }

    mistakes.forEach(prompt => {
      user.stats.missedConcepts[prompt] = (user.stats.missedConcepts[prompt] || 0) + 1;
    });

    // Calculate Avg Response Time (Duration / Interactions)
    const avgTime = totalClicks > 0 ? parseFloat((totalDuration / totalClicks).toFixed(2)) : 0;

    // --- DETAILED SESSION LOGGING ---
    const log: SessionLog = {
        id: Date.now(),
        date: new Date().toLocaleString(),
        course: course, // PERSIST COURSE
        game: course === Course.BIOS201 ? "Pathway Builder" : "Gene Mapper",
        category: topic,
        level: `Level ${levelIndex + 1}`,
        totalClicks: totalClicks,
        errors: errors,
        details: sessionDetails,
        totalDuration: parseFloat(totalDuration.toFixed(1)),
        avgResponseTime: avgTime
    };
    
    // Add to history (newest first)
    if (!user.sessionHistory) user.sessionHistory = [];
    user.sessionHistory.unshift(log);

    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  }
};

// Specific function for Bio-Lexicon logging
export const saveCrosswordSession = (
    username: string,
    course: Course,
    topic: string,
    levelIndex: number,
    hintsUsed: number,
    didRevealAll: boolean,
    completed: boolean,
    totalDuration: number, // New
    wordCount: number // New: To calculate avg time per word
) => {
    console.log(`[Storage] Attempting to save session for ${username}...`);

    // 1. FRESH READ: Get the latest user data directly from storage
    const users = getUsers(); // Reads directly from localStorage
    const userIndex = users.findIndex(u => u.username === username);
    
    if (userIndex !== -1) {
        const user = users[userIndex];

        // 2. Update Stats
        if (completed && !didRevealAll) {
            user.stats.totalPoints += 100;
        }
        user.stats.sessionsPlayed += 1;
        user.stats.totalTimeSeconds += totalDuration;
        
        // Calculate Avg Time Per Word
        const avgTime = wordCount > 0 ? parseFloat((totalDuration / wordCount).toFixed(2)) : 0;

        // 3. Prepare Log Entry
        const log: SessionLog = {
            id: Date.now(),
            date: new Date().toLocaleString(),
            course: course, // PERSIST COURSE
            game: "Bio-Lexicon",
            category: topic,
            level: `Level ${levelIndex + 1}`,
            totalClicks: 0, 
            errors: 0, 
            details: [],
            hintsUsed: hintsUsed || 0,
            didRevealAll: didRevealAll,
            totalDuration: parseFloat(totalDuration.toFixed(1)),
            avgResponseTime: avgTime
        };

        if (!user.sessionHistory) user.sessionHistory = [];
        user.sessionHistory.unshift(log);
        
        // 4. WRITE BACK
        users[userIndex] = user;
        localStorage.setItem(KEYS.USERS, JSON.stringify(users));
        console.log(`[Storage] Session saved successfully for: ${username}`);
    } else {
        console.error(`[Storage] User ${username} not found in database.`);
    }
}

export const finishRoom = (roomId: string) => {
  const state = getGameState(roomId);
  if (state) {
      const resetState: GameState = {
          ...state,
          currentStep: 0,
          winner: undefined,
          status: 'playing', 
          history: [],
          sequenceData: [], 
          generatedLevel: undefined,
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
        id: roomName,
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

    // Also update/init GameState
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
    
    const p1 = rooms[roomIndex].host;
    const p2 = rooms[roomIndex].p2 || '';

    const newState: GameState = {
        roomId,
        p1,
        p2,
        turn: p1,
        currentStep: 0,
        levelIndex: 0,
        topic,
        status: 'playing',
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

export const closeGameRoom = (roomId: string, closedBy: string) => {
    const state = getGameState(roomId);
    if (state) {
        // 1. Mark as closed
        const closingState: GameState = {
            ...state,
            status: 'ROOM_CLOSED',
            closedBy: closedBy
        };
        updateGameState(closingState);
        
        // 2. Remove from active list immediately
        const rooms = getRooms();
        const newRooms = rooms.filter(r => r.id !== roomId);
        localStorage.setItem(KEYS.ACTIVE_GAMES, JSON.stringify(newRooms));
        
        // 3. Delete state after delay to ensure event propagates
        setTimeout(() => {
            localStorage.removeItem(KEYS.GAME_PREFIX + roomId);
        }, 500);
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
    winner: undefined,
    status: 'playing',
    turn: state.p1,
    crosswordState: state.crosswordState ? {} : undefined
  };
  updateGameState(newState);
  return newState;
};
