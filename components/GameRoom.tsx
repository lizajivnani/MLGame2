import React, { useState, useEffect, useRef } from 'react';
import { User, GameState, Room, Difficulty, Course, GameMode, SessionStepLog, CrosswordLevel } from '../types';
import { getGameState, updateGameState, getRooms, updateGameResult, moveToNextLevel, finishRoom, saveStandardLevelStats, saveCrosswordSession } from '../services/storageService';
import { getSequence, getTotalLevels, getCrosswordData, getCrosswordLevels } from '../constants';
import { generateCrossword } from '../services/crosswordGenerator';
import { Button } from './Button';
import { CheckCircle, AlertCircle, Loader, ArrowRight, Check, X, Lightbulb } from 'lucide-react';

// GLOBAL NAMESPACE DEFINITION
declare global {
  interface Window {
    activePuzzleState: {
      grid: string[][] | null;
      isRevealed: boolean;
    };
    forceRevealBoard: () => void;
  }
}

interface GameRoomProps {
  user: User;
  roomId: string;
  onExit: (course?: Course) => void;
}

export const GameRoom: React.FC<GameRoomProps> = ({ user, roomId, onExit }) => {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [roomInfo, setRoomInfo] = useState<Room | null>(null);
  const [showInstructions, setShowInstructions] = useState(true);
  const [inputVal, setInputVal] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  
  // Local state for Crossword interactions
  const [activeWordId, setActiveWordId] = useState<number | null>(null);
  const gridRefs = useRef<Array<Array<HTMLInputElement | null>>>(Array(15).fill(null).map(() => Array(15).fill(null)));
  
  // Local state to track mistakes during this session (level) - Keep for UI feedback
  const [sessionMistakes, setSessionMistakes] = useState<string[]>([]);

  // DECOUPLED STAT TRACKING (Local Session Vars)
  // These use refs to ensure they are isolated to this client instance and persist through re-renders without causing them.
  const localSessionClicks = useRef(0);
  const localSessionErrors = useRef(0);
  const localSessionHints = useRef(0); // Specific local variable for hint tracking
  const localSessionRevealed = useRef(false);
  const hasSavedStats = useRef(false);
  // NEW: Session Step Log for Detailed History
  const sessionLogRef = useRef<SessionStepLog[]>([]);
  
  // TIME TRACKING REFS
  const stepStartTime = useRef<number>(Date.now());
  const sessionTotalActiveTime = useRef<number>(0);

  // Effect to reset timer when turn changes (Standard Mode) or on mount (Lexicon)
  useEffect(() => {
      if (!gameState || !roomInfo) return;

      // STANDARD MODE: Start timer only when it becomes MY turn
      if (roomInfo.mode === GameMode.STANDARD) {
          if (gameState.turn === user.username) {
              stepStartTime.current = Date.now();
          }
      } 
  }, [gameState?.turn, roomInfo?.mode, user.username]);
  
  // LEXICON MODE: Start timer once on mount/level start
  useEffect(() => {
     if (roomInfo?.mode === GameMode.LEXICON && gameState) {
         // Reset for new level if needed, mostly handled by component remount/state reset
         if (localSessionClicks.current === 0) {
            stepStartTime.current = Date.now();
         }
     }
  }, [roomInfo?.mode, gameState?.levelIndex]);

  // Hydrate the Global Grid whenever level data changes (Essential for Refresh/Reload)
  useEffect(() => {
      if (gameState && gameState.generatedLevel) {
          const gridSize = 15;
          const grid = Array(gridSize).fill(null).map(() => Array(gridSize).fill(null));
          
          gameState.generatedLevel.words.forEach(w => {
              for(let i=0; i<w.word.length; i++) {
                  const r = w.orientation === 'across' ? w.start[0] : w.start[0] + i;
                  const c = w.orientation === 'across' ? w.start[1] + i : w.start[1];
                  grid[r][c] = w.word[i];
              }
          });
          
          // Ensure window object exists if not created in index
          if (!window.activePuzzleState) window.activePuzzleState = { grid: null, isRevealed: false };
          
          window.activePuzzleState.grid = grid;
      }
  }, [gameState?.generatedLevel, gameState?.roomId]);


  // Initial Load & Sync
  useEffect(() => {
    // Load Room Info
    const rooms = getRooms();
    const r = rooms.find(rm => rm.id === roomId);
    if (r) setRoomInfo(r);

    // Load Game State
    const loadState = () => {
        const s = getGameState(roomId);
        if (s) {
            setGameState(s);
        }
    };
    loadState();

    // Listener
    const handler = (e: StorageEvent) => {
      if (e.key === `oasus_game_state_${roomId}`) {
        if (e.newValue) {
            const newState = JSON.parse(e.newValue);
            
            // SYNC FIX: Detect if the game was ended/reset by the host (empty data)
            const hasSequence = newState.sequenceData && newState.sequenceData.length > 0;
            const hasLevel = newState.generatedLevel && newState.generatedLevel.words && newState.generatedLevel.words.length > 0;
            const isDataPresent = hasSequence || hasLevel;

            if (!isDataPresent) {
                onExit();
                return;
            }

            // RECEIVER LOGIC: Check if level completed remotely
            // This handles the "Partner clicked Check Puzzle and won" scenario
            if (newState.status === 'level_complete' && (!gameState || gameState.status !== 'level_complete')) {
                 if (!hasSavedStats.current) {
                      const course = newState.sequenceData ? (newState.sequenceData[0]?.label ? r?.course : Course.BIOS201) : Course.BIOS201; // Fallback infer
                      
                      if (r?.mode === GameMode.STANDARD) {
                          saveStandardLevelStats(
                              user.username, 
                              r.course, 
                              sessionMistakes, 
                              localSessionClicks.current, 
                              localSessionErrors.current,
                              newState.topic,
                              newState.levelIndex,
                              sessionLogRef.current,
                              sessionTotalActiveTime.current // Duration
                          );
                      } else if (r?.mode === GameMode.LEXICON) {
                          // REVEAL ALL LOGIC REMOVED - Standard Win Logic Only
                          alert(`Partner (${newState.winner || 'Player'}) solved the puzzle!`);
                          
                          // Time Calculation for Lexicon Receiver (Approximate: Now - Start)
                          const totalDuration = (Date.now() - stepStartTime.current) / 1000;
                          const wordCount = newState.generatedLevel?.words.length || 1;

                          // SAVE MY HISTORY (The Observer)
                          saveCrosswordSession(
                              user.username,
                              r.course,
                              newState.topic,
                              newState.levelIndex,
                              localSessionHints.current, // Use MY local hints count
                              false, // Did NOT reveal all
                              true,   // Completed
                              totalDuration,
                              wordCount
                          );
                      }
                      hasSavedStats.current = true;
                 }
            }

            setGameState(newState);
            
            // If the level index changed remotely (Next Level Started), reset local trackers
            if (gameState && newState.levelIndex !== gameState.levelIndex) {
                 setSessionMistakes([]);
                 setActiveWordId(null);
                 localSessionClicks.current = 0;
                 localSessionErrors.current = 0;
                 localSessionHints.current = 0;
                 localSessionRevealed.current = false;
                 
                 // Reset Timers
                 sessionTotalActiveTime.current = 0;
                 stepStartTime.current = Date.now();

                 if (window.activePuzzleState) window.activePuzzleState.isRevealed = false;
                 sessionLogRef.current = []; // Clear detailed log
                 hasSavedStats.current = false;
            }
        }
      }
      if (e.key === 'oasus_active_games') {
          const updatedRooms = JSON.parse(e.newValue || '[]');
          const updatedRoom = updatedRooms.find((rm: Room) => rm.id === roomId);
          if (updatedRoom) setRoomInfo(updatedRoom);
      }
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, [roomId, gameState?.levelIndex, onExit, user.username, roomInfo, gameState?.status, sessionMistakes]);

  const handleStart = () => {
    setShowInstructions(false);
  };

  const handleExitGame = () => {
    finishRoom(roomId);
    onExit(roomInfo?.course);
  };

  // --- STANDARD MODE LOGIC (Pathway Builder & Gene Mapper) ---

  const handleStandardMove = (answer: string) => {
    if (!gameState || !roomInfo) return;

    localSessionClicks.current += 1;
    
    // Capture Time for this move
    const timeSpent = (Date.now() - stepStartTime.current) / 1000;
    sessionTotalActiveTime.current += timeSpent;
    
    // Reset start time for next potential click (if incorrect)
    stepStartTime.current = Date.now();

    const currentSequenceStep = gameState.sequenceData[gameState.currentStep];
    const isCorrect = answer.toLowerCase().trim() === currentSequenceStep.label.toLowerCase().trim();

    // Log the step (Detailed History) with EXPECTED ANSWER logic fix
    sessionLogRef.current.push({
        step: currentSequenceStep.prompt,
        correct: isCorrect,
        userChoice: answer,
        expected: currentSequenceStep.label // Capture correct answer from current step state
    });

    if (!isCorrect) {
      localSessionErrors.current += 1;
      setErrorMsg("Incorrect. Try again.");
      setSessionMistakes(prev => [...prev, currentSequenceStep.prompt]);
      setTimeout(() => setErrorMsg(''), 2000);
      return;
    }

    // Logic for next turn
    const nextStep = gameState.currentStep + 1;
    const isFinished = nextStep >= gameState.sequenceData.length;
    
    const nextTurnUser = gameState.turn === gameState.p1 ? gameState.p2 : gameState.p1;

    // If Finished Level (Active Player), update stats immediately
    if (isFinished && !hasSavedStats.current) {
        saveStandardLevelStats(
            user.username, 
            roomInfo.course, 
            sessionMistakes, 
            localSessionClicks.current, 
            localSessionErrors.current,
            gameState.topic,
            gameState.levelIndex,
            sessionLogRef.current,
            sessionTotalActiveTime.current
        );
        hasSavedStats.current = true;
    }

    const newState: GameState = {
      ...gameState,
      currentStep: nextStep,
      history: [...gameState.history, answer],
      turn: isFinished ? '' : nextTurnUser,
      winner: isFinished ? 'shared' : undefined,
      status: isFinished ? 'level_complete' : 'playing' // Sync Barrier
    };

    setGameState(newState);
    updateGameState(newState);
    setInputVal('');
  };

  // --- LEXICON (CROSSWORD) LOGIC ---
  const handleCrosswordInput = (row: number, col: number, value: string, wordId: number, orientation: 'across' | 'down') => {
      if (!gameState || value.length > 1) return;
      
      const key = `${row},${col}`;
      const newGrid = { ...gameState.crosswordState, [key]: value.toUpperCase() };
      
      const newState: GameState = {
          ...gameState,
          crosswordState: newGrid
      };

      setGameState(newState);
      updateGameState(newState); // Sync

      // Focus Management
      if (value) {
          if (orientation === 'across' && col < 14) {
              gridRefs.current[row][col + 1]?.focus();
          } else if (orientation === 'down' && row < 14) {
              gridRefs.current[row + 1][col]?.focus();
          }
      }
  };

  const handleCrosswordKeyDown = (e: React.KeyboardEvent, row: number, col: number, orientation: 'across' | 'down') => {
      if (e.key === 'Backspace') {
          // If empty, move back then delete
          if (!gameState?.crosswordState?.[`${row},${col}`]) {
              if (orientation === 'across' && col > 0) {
                  const prev = gridRefs.current[row][col - 1];
                  prev?.focus();
              } else if (orientation === 'down' && row > 0) {
                  const prev = gridRefs.current[row - 1][col];
                  prev?.focus();
              }
          }
      }
  };

  // HINT LOGIC
  const handleHint = () => {
    if (!gameState || !gameState.generatedLevel) return;

    if (!activeWordId) {
      setErrorMsg("Please select a clue/word first.");
      setTimeout(() => setErrorMsg(''), 2000);
      return;
    }
    
    const wordObj = gameState.generatedLevel.words.find(w => w.id === activeWordId);
    if (!wordObj) return;

    // Find first incorrect/empty cell
    let targetR = -1, targetC = -1, charToFill = '';
    
    for(let i=0; i<wordObj.word.length; i++) {
       const r = wordObj.orientation === 'across' ? wordObj.start[0] : wordObj.start[0] + i;
       const c = wordObj.orientation === 'across' ? wordObj.start[1] + i : wordObj.start[1];
       const key = `${r},${c}`;
       const currentVal = gameState.crosswordState?.[key] || '';
       const correctVal = wordObj.word[i];
       
       if (currentVal !== correctVal) {
           targetR = r;
           targetC = c;
           charToFill = correctVal;
           break;
       }
    }

    if (targetR !== -1) {
        const key = `${targetR},${targetC}`;
        const newGrid = { ...gameState.crosswordState, [key]: charToFill };
        const newState = { ...gameState, crosswordState: newGrid };
        setGameState(newState);
        updateGameState(newState);
        
        // INCREMENT LOCAL HINT COUNTER
        localSessionHints.current += 1;
        console.log(`Local Hints Used: ${localSessionHints.current}`);
        
        // Find input in DOM and style it (optional visual cue for hint)
        const inputRef = document.getElementById(`cell-${targetR}-${targetC}`);
        if (inputRef) {
            inputRef.classList.add('bg-yellow-100');
            setTimeout(() => inputRef.classList.remove('bg-yellow-100'), 1000);
        }

    } else {
        setErrorMsg("This word is already correct!");
        setTimeout(() => setErrorMsg(''), 2000);
    }
  };

  // SENDER LOGIC: Check Puzzle
  const checkCrossword = () => {
      if (!roomInfo || !gameState) return;
      
      const levelWords = gameState.generatedLevel?.words || [];
      
      let allCorrect = true;
      let incorrectCount = 0;

      levelWords.forEach(word => {
          const startR = word.start[0];
          const startC = word.start[1];
          for (let i = 0; i < word.word.length; i++) {
              const r = word.orientation === 'across' ? startR : startR + i;
              const c = word.orientation === 'across' ? startC + i : startC;
              const cellVal = gameState.crosswordState?.[`${r},${c}`] || '';
              if (cellVal !== word.word[i]) {
                  allCorrect = false;
                  incorrectCount++;
              }
          }
      });

      if (allCorrect) {
          // 1. SAVE FIRST (Synchronous)
          if (!hasSavedStats.current) {
               console.log("Puzzle Solved! Saving session immediately...");
               
               // Calculate Time for Lexicon (Total Session Time)
               const totalDuration = (Date.now() - stepStartTime.current) / 1000;
               const wordCount = levelWords.length;

               saveCrosswordSession(
                   user.username,
                   roomInfo.course,
                   gameState.topic,
                   gameState.levelIndex,
                   localSessionHints.current, // My local hints
                   false, // Did NOT reveal all
                   true,   // Completed
                   totalDuration,
                   wordCount
               );
               hasSavedStats.current = true;
          }

          // 2. Update Network Status
          const winState: GameState = { 
              ...gameState, 
              winner: user.username, 
              status: 'level_complete' // Signals the win to the receiver
          };
          updateGameState(winState);
          setGameState(winState);

          // 3. Alert / UI Feedback (After save and state update)
          alert("Correct! Puzzle Solved. Session Saved.");
      } else {
          // Alert user to keep trying, as per instructions
          alert(`${incorrectCount} incorrect cells found. Keep trying!`);
      }
  };

  const handleNextLevel = () => {
    if (!gameState || !roomInfo) return;
    
    // Reset local trackers for host initiating next level
    localSessionClicks.current = 0;
    localSessionErrors.current = 0;
    localSessionHints.current = 0;
    localSessionRevealed.current = false;
    
    // Reset Timers
    sessionTotalActiveTime.current = 0;
    stepStartTime.current = Date.now();

    // Reset Global Reveal State
    if (window.activePuzzleState) window.activePuzzleState.isRevealed = false;
    
    sessionLogRef.current = [];
    hasSavedStats.current = false;

    // For Lexicon, we just regenerate a new level.
    if (roomInfo.mode === GameMode.LEXICON) {
         const nextLevel = generateCrossword(roomInfo.course, gameState.topic);
         
         const newState: GameState = {
            ...gameState,
            levelIndex: gameState.levelIndex + 1,
            winner: undefined,
            status: 'playing', // Reset status
            crosswordState: {},
            generatedLevel: nextLevel
         };
         
         setGameState(newState);
         updateGameState(newState);
         setSessionMistakes([]);
         setActiveWordId(null);
    } else {
        // Standard Mode logic
        const totalLevels = getTotalLevels(roomInfo.course, gameState.topic);
        const nextIndex = gameState.levelIndex + 1;
        
        if (nextIndex < totalLevels) {
             const nextSequenceData = getSequence(roomInfo.course, gameState.topic, nextIndex);
             const newState = moveToNextLevel(roomId, nextIndex, nextSequenceData);
             if (newState) setGameState(newState);
             setSessionMistakes([]);
             setActiveWordId(null);
        } else {
            finishRoom(roomId);
            onExit(roomInfo.course);
        }
    }
  };

  if (!gameState || !roomInfo) return <div className="p-10 text-center">Loading Game...</div>;

  // PRIORITY CHECK: Level Complete Sync Barrier
  if (gameState.status === 'level_complete') {
     return (
        <div className="fixed inset-0 bg-rice-blue/90 flex items-center justify-center p-4 z-50 animate-fadeIn">
             <div className="bg-white p-10 rounded-2xl shadow-2xl text-center max-w-lg w-full border border-rice-blue">
                 <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-6" />
                 <h1 className="text-4xl font-bold text-rice-blue mb-2">
                    Level Complete!
                 </h1>
                 <p className="text-gray-600 mb-8 text-lg">
                    {gameState.winner ? `${gameState.winner} solved the puzzle!` : 'Great teamwork!'}
                 </p>
                 
                 <div className="space-y-3">
                    <Button onClick={handleNextLevel} fullWidth>
                        Next Level <ArrowRight size={18} />
                    </Button>
                    <Button variant="secondary" onClick={handleExitGame} fullWidth>
                        Exit to Dashboard
                    </Button>
                 </div>
             </div>
        </div>
     );
  }

  // Waiting Room View
  if (!gameState.p2) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white p-8 rounded-xl shadow-lg text-center max-w-md w-full border-t-4 border-rice-blue">
            <Loader className="animate-spin h-10 w-10 text-rice-blue mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Waiting for Player 2...</h2>
            <p className="text-gray-500 mb-6">Topic: <strong>{gameState.topic}</strong></p>
            {roomInfo.mode === GameMode.LEXICON && <p className="text-sm font-bold text-purple-600 mb-2">Starting at Level {gameState.levelIndex + 1}</p>}
            <p className="text-sm text-gray-400 mb-6">Share Room Name: <strong>{roomInfo.name}</strong></p>
            <Button variant="secondary" onClick={handleExitGame} fullWidth>Cancel</Button>
        </div>
      </div>
    );
  }

  // Instructions Modal
  if (showInstructions && gameState.levelIndex === (roomInfo.initialLevelIndex || 0) && gameState.status === 'playing') {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white p-8 rounded-xl max-w-md w-full shadow-2xl">
          <h2 className="text-2xl font-bold text-rice-blue mb-4">HOW TO PLAY: {roomInfo.mode}</h2>
          <div className="mb-6 space-y-4 text-lg">
             {roomInfo.mode === GameMode.LEXICON ? (
                 <div className="bg-purple-50 p-4 rounded-lg border-l-4 border-purple-500">
                     <p className="font-medium text-purple-900">Co-op Crossword. Click clues to highlight. Type to fill. Both screens sync!</p>
                 </div>
             ) : (
                 <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-500">
                     <p className="font-medium text-blue-900">Take turns building the biological sequence. Correct answers advance the game.</p>
                 </div>
             )}
             <ul className="space-y-2 text-sm text-gray-500">
                 <li>1. Work together.</li>
                 <li>2. {roomInfo.mode === GameMode.LEXICON ? 'Real-time synchronization.' : 'Turn-based gameplay.'}</li>
                 <li>3. No communication outside the game!</li>
             </ul>
          </div>
          <Button onClick={handleStart} fullWidth>I Understand - Start Game</Button>
        </div>
      </div>
    );
  }

  // --- LEXICON (CROSSWORD) RENDER ---
  if (roomInfo.mode === GameMode.LEXICON) {
      // Use dynamic level data
      const levelWords = gameState.generatedLevel?.words || [];
      const gridSize = 15;

      // Pre-calculate cell data for rendering to handle intersections
      const gridCells: Record<string, { wordIds: number[], correctChar: string }> = {};
      
      levelWords.forEach(word => {
          for (let i = 0; i < word.word.length; i++) {
              const r = word.orientation === 'across' ? word.start[0] : word.start[0] + i;
              const c = word.orientation === 'across' ? word.start[1] + i : word.start[1];
              const key = `${r},${c}`;
              const char = word.word[i];

              if (!gridCells[key]) {
                  gridCells[key] = { wordIds: [word.id], correctChar: char };
              } else {
                  if (gridCells[key].correctChar === char) {
                       if (!gridCells[key].wordIds.includes(word.id)) {
                           gridCells[key].wordIds.push(word.id);
                       }
                  }
              }
          }
      });

      return (
        <div className="min-h-screen bg-gray-50 p-4 flex flex-col items-center">
            <style>{`
                #crossword-grid {
                    display: grid;
                    grid-template-columns: repeat(${gridSize}, 35px);
                    grid-template-rows: repeat(${gridSize}, 35px);
                    gap: 1px;
                    margin: 0 auto;
                }
                .grid-cell {
                    width: 35px;
                    height: 35px;
                    background: #eee;
                    border: 1px solid #ccc;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 0.9rem;
                }
                .grid-cell.has-input {
                    background: #fff;
                    position: relative;
                }
                .grid-cell.highlight {
                    background-color: #fef9c3; /* yellow-100 */
                }
                .grid-cell input {
                    width: 100%;
                    height: 100%;
                    text-align: center;
                    font-weight: bold;
                    border: none;
                    text-transform: uppercase;
                    background: transparent;
                    color: #1e3a8a;
                    font-size: 1rem;
                }
                .grid-cell input:focus {
                    background-color: #dbeafe; /* blue-100 */
                    outline: none;
                }
                .cell-number {
                    position: absolute;
                    top: 0px;
                    left: 1px;
                    font-size: 0.5rem;
                    color: #666;
                    pointer-events: none;
                    line-height: 1;
                }
            `}</style>

            <header className="w-full max-w-6xl mb-6 flex justify-between items-center bg-white p-4 rounded-xl shadow-sm">
                 <div>
                    <h1 className="text-2xl font-bold text-purple-700">Bio-Lexicon: {roomInfo.course}</h1>
                    <p className="text-gray-500">{gameState.topic}</p>
                 </div>
                 <div className="flex gap-4 items-center">
                     <div className="bg-purple-100 px-4 py-2 rounded-lg font-bold text-purple-900">
                         Level {gameState.levelIndex + 1}
                     </div>
                     <Button onClick={checkCrossword} variant="primary">Check Puzzle <Check size={16}/></Button>
                 </div>
            </header>

            {errorMsg && (
                <div className="fixed top-20 left-1/2 transform -translate-x-1/2 bg-red-500 text-white px-6 py-3 rounded-full shadow-lg font-bold z-50 flex items-center gap-2 animate-bounce">
                    <X size={18}/> {errorMsg}
                </div>
            )}

            <div className="flex flex-col lg:flex-row gap-8 items-start w-full max-w-6xl">
                {/* The Grid */}
                <div className="bg-white p-4 rounded-xl shadow-lg border border-gray-200 mx-auto">
                    <div id="crossword-grid">
                        {Array.from({ length: gridSize * gridSize }).map((_, i) => {
                            const r = Math.floor(i / gridSize);
                            const c = i % gridSize;
                            const key = `${r},${c}`;
                            const cellData = gridCells[key];
                            
                            if (!cellData) {
                                return <div key={i} className="grid-cell"></div>;
                            }

                            // Calculate highlight state
                            const isActive = cellData.wordIds.includes(activeWordId || -1);
                            const activeClass = isActive ? 'highlight' : '';
                            const inputValue = gameState.crosswordState?.[key] || '';

                            // Find which word starts here to show number
                            const startWord = levelWords.find(w => w.start[0] === r && w.start[1] === c);
                            
                            return (
                                <div key={i} className={`grid-cell has-input ${activeClass}`}>
                                    {startWord && <span className="cell-number">{startWord.id}</span>}
                                    <input
                                        id={`cell-${r}-${c}`}
                                        ref={el => gridRefs.current[r][c] = el}
                                        type="text"
                                        maxLength={1}
                                        data-answer={cellData.correctChar} 
                                        value={inputValue}
                                        onChange={(e) => {
                                            const wId = activeWordId && cellData.wordIds.includes(activeWordId) ? activeWordId : cellData.wordIds[0];
                                            const wordObj = levelWords.find(w => w.id === wId);
                                            handleCrosswordInput(r, c, e.target.value, wId, wordObj?.orientation || 'across');
                                        }}
                                        onKeyDown={(e) => {
                                            const wId = activeWordId && cellData.wordIds.includes(activeWordId) ? activeWordId : cellData.wordIds[0];
                                            const wordObj = levelWords.find(w => w.id === wId);
                                            handleCrosswordKeyDown(e, r, c, wordObj?.orientation || 'across');
                                        }}
                                        onFocus={() => {
                                             if (activeWordId && cellData.wordIds.includes(activeWordId)) {
                                                 // keep
                                             } else {
                                                 setActiveWordId(cellData.wordIds[0]);
                                             }
                                        }}
                                        className={`crossword-input w-full h-full text-center font-bold border-none uppercase bg-transparent text-blue-900 text-base focus:bg-blue-100 focus:outline-none`}
                                    />
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Clues Sidebar and Controls */}
                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 flex-grow w-full lg:w-auto flex flex-col gap-6">
                    {/* HINT CONTROLS */}
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 flex gap-2">
                        <Button id="hint-btn" onClick={handleHint} className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white">
                            <Lightbulb size={18}/> Hint
                        </Button>
                    </div>

                    <h3 className="font-bold text-gray-400 uppercase tracking-wider border-b pb-2">Clues</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-6 max-h-[600px] overflow-y-auto">
                        <div>
                            <h4 className="font-bold text-purple-700 mb-2">Across</h4>
                            <ul className="space-y-2">
                                {levelWords.filter(w => w.orientation === 'across').map(w => (
                                    <li 
                                        key={w.id} 
                                        className={`p-2 rounded cursor-pointer hover:bg-purple-50 transition flex gap-2 ${activeWordId === w.id ? 'bg-purple-100 ring-1 ring-purple-300' : ''}`}
                                        onClick={() => setActiveWordId(w.id)}
                                    >
                                        <span className="font-bold text-gray-500 w-4">{w.id}</span>
                                        <span className="text-gray-800">{w.clue}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-bold text-purple-700 mb-2">Down</h4>
                            <ul className="space-y-2">
                                {levelWords.filter(w => w.orientation === 'down').map(w => (
                                    <li 
                                        key={w.id} 
                                        className={`p-2 rounded cursor-pointer hover:bg-purple-50 transition flex gap-2 ${activeWordId === w.id ? 'bg-purple-100 ring-1 ring-purple-300' : ''}`}
                                        onClick={() => setActiveWordId(w.id)}
                                    >
                                        <span className="font-bold text-gray-500 w-4">{w.id}</span>
                                        <span className="text-gray-800">{w.clue}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      );
  }

  // --- STANDARD BOARD RENDER (UNCHANGED) ---
  const myTurn = gameState.turn === user.username;
  const currentStepData = gameState.sequenceData[gameState.currentStep];
  const totalLevels = getTotalLevels(roomInfo.course, gameState.topic);
  
  // Safely handle case where remote user cleared the data
  if (!currentStepData) {
      return <div className="p-10 text-center">Loading or Game Ended...</div>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
        <header className="bg-rice-blue text-white p-4 shadow-md">
            <div className="max-w-5xl mx-auto flex justify-between items-center">
                <div>
                    <h1 className="font-bold text-xl">{roomInfo.course}: {roomInfo.name}</h1>
                    <div className="text-xs text-blue-200">
                        Topic: {gameState.topic}
                    </div>
                </div>
                <div className="flex gap-4 items-center">
                    <div className="bg-white/20 px-4 py-2 rounded-lg font-bold hidden md:block">
                        Level {gameState.levelIndex + 1}
                    </div>
                    <div className="bg-white/10 px-4 py-2 rounded-lg font-mono text-sm">
                        Step {gameState.currentStep + 1} / {gameState.sequenceData.length}
                    </div>
                </div>
            </div>
        </header>

        <main className="flex-grow p-4 md:p-8 max-w-4xl mx-auto w-full flex flex-col gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 min-h-[150px]">
                <h3 className="text-gray-400 text-sm font-bold uppercase mb-4">Constructed Sequence</h3>
                <div className="flex flex-wrap items-center gap-2">
                    {gameState.history.map((step, i) => (
                        <React.Fragment key={i}>
                            <span className="px-3 py-1 bg-blue-50 text-rice-blue border border-blue-100 rounded-md font-medium">
                                {step}
                            </span>
                            {i < gameState.history.length && <span className="text-gray-300">→</span>}
                        </React.Fragment>
                    ))}
                    {gameState.history.length === 0 && <span className="text-gray-400 italic">Sequence starts here...</span>}
                </div>
            </div>

            <div className={`p-8 rounded-xl shadow-lg transition-all duration-300 ${myTurn ? 'bg-white scale-100 border-t-4 border-rice-blue' : 'bg-gray-200 opacity-90 scale-95 grayscale'}`}>
                {myTurn ? (
                    <div>
                        <div className="flex justify-between items-start mb-6">
                             <div>
                                <h2 className="text-2xl font-bold text-rice-blue mb-1">Your Turn</h2>
                                <p className="text-gray-600">Prompt: <span className="font-semibold text-black">{currentStepData.prompt}</span></p>
                             </div>
                             {errorMsg && <div className="text-red-500 font-bold flex items-center gap-1 animate-pulse"><AlertCircle size={16}/> {errorMsg}</div>}
                        </div>

                        {roomInfo.difficulty === Difficulty.STANDARD ? (
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {currentStepData.options.map((opt) => (
                                    <button
                                        key={opt}
                                        onClick={() => handleStandardMove(opt)}
                                        className="p-4 text-left border rounded-lg hover:bg-blue-50 hover:border-rice-blue transition font-medium text-lg shadow-sm"
                                    >
                                        {opt}
                                    </button>
                                ))}
                             </div>
                        ) : (
                            <div className="flex gap-2">
                                <input 
                                    type="text" 
                                    className="flex-grow p-4 border rounded-lg text-lg outline-none focus:ring-2 focus:ring-rice-blue"
                                    placeholder="Type the next step..."
                                    value={inputVal}
                                    onChange={(e) => setInputVal(e.target.value)}
                                />
                                <Button onClick={() => handleStandardMove(inputVal)}>Submit</Button>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="text-center py-8">
                        <Loader className="animate-spin mx-auto mb-4 text-gray-500" />
                        <h2 className="text-2xl font-bold text-gray-500">Partner is thinking...</h2>
                        <p className="text-gray-400 mt-2">Wait for {gameState.turn} to make a move.</p>
                    </div>
                )}
            </div>
        </main>
    </div>
  );
};