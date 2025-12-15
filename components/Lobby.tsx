import React, { useState, useEffect } from 'react';
import { User, Room, Course, Difficulty, GameMode } from '../types';
import { getRooms, getUsers, setupGameInRoom, getGameState } from '../services/storageService';
import { getSequence, getLexiconSequence, getGameCategories, getGameLevels } from '../constants';
import { generateCrossword } from '../services/crosswordGenerator';
import { Button } from './Button';
import { Play, LogOut, Coffee, TrendingUp, BookType, ArrowLeft, ChevronRight, List, Grid } from 'lucide-react';

interface LobbyProps {
  user: User;
  course: Course;
  activeRoomId: string;
  onStartGame: (roomId: string) => void;
  onLogout: () => void;
  onBack: () => void;
}

type ViewState = 'DASHBOARD' | 'CATEGORY_SELECT' | 'LEVEL_SELECT';

export const Lobby: React.FC<LobbyProps> = ({ user, course, activeRoomId, onStartGame, onLogout, onBack }) => {
  const [currentUser, setCurrentUser] = useState<User>(user);
  const [room, setRoom] = useState<Room | null>(null);
  
  // Navigation State
  const [viewState, setViewState] = useState<ViewState>('DASHBOARD');
  const [selectedMode, setSelectedMode] = useState<GameMode | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Sync data
  useEffect(() => {
    const syncData = () => {
      const users = getUsers();
      const freshUser = users.find(u => u.username === user.username);
      if (freshUser) setCurrentUser(freshUser);

      const rooms = getRooms();
      const r = rooms.find(rm => rm.id === activeRoomId);
      if (r) setRoom(r);
    };

    syncData();
    const handler = (e: StorageEvent) => {
      if (e.key === 'oasus_active_games' || e.key === 'oasus_users') {
        syncData();
      }
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, [user.username, activeRoomId]);

  // Guest Sync: Detect when Host starts game
  useEffect(() => {
    const checkGameStart = (e: StorageEvent) => {
        if (e.key === `oasus_game_state_${activeRoomId}` && e.newValue) {
            const newState = JSON.parse(e.newValue);
            // If sequenceData is populated or level generated, game has started
            if (newState.sequenceData?.length > 0 || newState.generatedLevel) {
                 onStartGame(activeRoomId);
            }
        }
    };
    window.addEventListener('storage', checkGameStart);
    // Initial check in case we joined late
    const state = getGameState(activeRoomId);
    if (state && (state.sequenceData?.length > 0 || state.generatedLevel)) {
         onStartGame(activeRoomId);
    }
    
    return () => window.removeEventListener('storage', checkGameStart);
  }, [activeRoomId, onStartGame]);

  const handleModuleClick = (mode: GameMode) => {
      setSelectedMode(mode);
      setViewState('CATEGORY_SELECT');
  };

  const handleCategoryClick = (category: string) => {
      setSelectedCategory(category);
      setViewState('LEVEL_SELECT');
  };

  const handleLevelClick = (levelIndex: number) => {
      if (!selectedMode || !selectedCategory) return;

      if (selectedMode === GameMode.LEXICON) {
          const sequence = getLexiconSequence(course, selectedCategory, levelIndex);
          const generatedLevel = generateCrossword(course, selectedCategory);
          setupGameInRoom(activeRoomId, selectedCategory, GameMode.LEXICON, sequence, generatedLevel);
      } else {
          const sequence = getSequence(course, selectedCategory, levelIndex);
          setupGameInRoom(activeRoomId, selectedCategory, GameMode.STANDARD, sequence);
      }
      
      onStartGame(activeRoomId);
  };

  const handleNavBack = () => {
      if (viewState === 'LEVEL_SELECT') {
          setViewState('CATEGORY_SELECT');
          setSelectedCategory(null);
      } else if (viewState === 'CATEGORY_SELECT') {
          setViewState('DASHBOARD');
          setSelectedMode(null);
      } else {
          onBack();
      }
  };

  // --- Render Sections ---

  const renderDashboard = () => (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fadeIn">
          <div 
              onClick={() => handleModuleClick(GameMode.STANDARD)}
              className="bg-white p-8 rounded-xl shadow-md hover:shadow-xl cursor-pointer transition border-t-4 border-rice-blue group"
          >
              <div className="flex justify-between items-start mb-6">
                  <div className="bg-blue-100 p-4 rounded-xl text-rice-blue group-hover:bg-rice-blue group-hover:text-white transition">
                      <Play size={32} />
                  </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">
                  {course === Course.BIOS201 ? "Pathway Builder" : "Gene Mapper"}
              </h3>
              <p className="text-gray-500">
                  {course === Course.BIOS201 
                    ? "Construct metabolic pathways in correct sequence." 
                    : "Map genetic traits and analyze inheritance patterns."}
              </p>
          </div>

          <div 
              onClick={() => handleModuleClick(GameMode.LEXICON)}
              className="bg-white p-8 rounded-xl shadow-md hover:shadow-xl cursor-pointer transition border-t-4 border-purple-500 group"
          >
              <div className="flex justify-between items-start mb-6">
                  <div className="bg-purple-100 p-4 rounded-xl text-purple-700 group-hover:bg-purple-600 group-hover:text-white transition">
                      <BookType size={32} />
                  </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Bio-Lexicon</h3>
              <p className="text-gray-500">
                  Co-operative crossword puzzle. Master terminology with real-time syncing.
              </p>
          </div>
      </div>
  );

  const renderCategorySelect = () => {
      const categories = selectedMode ? getGameCategories(course, selectedMode) : [];
      
      return (
          <div className="bg-white p-6 rounded-xl shadow-lg animate-fadeIn">
               <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                   <List className="text-rice-blue"/> Select Topic
               </h2>
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                   {categories.map(cat => (
                       <button
                           key={cat}
                           onClick={() => handleCategoryClick(cat)}
                           className="p-4 text-left border rounded-lg hover:bg-blue-50 hover:border-rice-blue transition flex justify-between items-center group"
                       >
                           <span className="font-medium text-gray-700 group-hover:text-rice-blue">{cat}</span>
                           <ChevronRight size={16} className="text-gray-300 group-hover:text-rice-blue" />
                       </button>
                   ))}
               </div>
          </div>
      );
  };

  const renderLevelSelect = () => {
      const levels = (selectedMode && selectedCategory) ? getGameLevels(course, selectedMode, selectedCategory) : [];

      return (
          <div className="bg-white p-6 rounded-xl shadow-lg animate-fadeIn">
               <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                   <Grid className="text-rice-blue"/> Select Level
               </h2>
               <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                   {levels.map((lvl, idx) => (
                       <button
                           key={idx}
                           onClick={() => handleLevelClick(idx)}
                           className="p-6 text-center border-2 border-dashed border-gray-200 rounded-xl hover:bg-blue-50 hover:border-rice-blue transition group flex flex-col items-center gap-2"
                       >
                           <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center font-bold text-gray-500 group-hover:bg-rice-blue group-hover:text-white transition">
                               {idx + 1}
                           </div>
                           <span className="font-medium text-gray-700">{lvl}</span>
                       </button>
                   ))}
               </div>
          </div>
      );
  };

  const stats = currentUser.stats;
  const coffeeProgress = (stats.totalPoints % 1000) / 10;
  const avgTime = stats.sessionsPlayed > 0 ? (stats.totalTimeSeconds / stats.sessionsPlayed).toFixed(1) : "0.0";
  const errorRate = stats.totalPoints > 0 
    ? ((stats.totalErrors / (stats.totalErrors + (stats.totalPoints/100))) * 100).toFixed(1) 
    : "0.0";

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      {/* Top Bar */}
      <header className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm">
        <div className="flex items-center gap-4">
             <Button variant="ghost" onClick={handleNavBack}><ArrowLeft size={16}/></Button>
             <div>
                 <h1 className="text-2xl font-bold text-rice-blue">{course} Dashboard</h1>
                 <p className="text-gray-500 text-sm">
                    {currentUser.username} • <span className="text-green-600 font-bold">{room?.id}</span> 
                    {room?.p2 ? <span className="text-xs ml-2 bg-green-100 text-green-700 px-2 py-1 rounded-full">P2 Connected</span> : <span className="text-xs ml-2 bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full">Waiting for P2</span>}
                 </p>
             </div>
        </div>
        
        <div className="flex items-center gap-6">
             <div className="flex items-center gap-2">
                 <div className="text-right">
                     <p className="text-xs text-gray-500 font-bold uppercase">Chaus Coffee Meter</p>
                     <div className="w-32 bg-gray-200 rounded-full h-2 mt-1">
                         <div className="bg-orange-500 h-2 rounded-full" style={{ width: `${coffeeProgress}%` }}></div>
                     </div>
                 </div>
                 <div className="bg-orange-100 p-2 rounded-full text-orange-600">
                     <Coffee size={20} />
                 </div>
             </div>
             <Button variant="ghost" onClick={onLogout}><LogOut size={16}/></Button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Column: Metrics */}
          <div className="lg:col-span-1 space-y-6">
              <div className="bg-white p-6 rounded-xl shadow border-l-4 border-rice-blue">
                  <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
                      <TrendingUp size={18} /> My Performance
                  </h3>
                  <div className="space-y-4">
                      <div>
                          <p className="text-sm text-gray-500">Avg Response Time</p>
                          <p className="text-2xl font-bold text-rice-blue">{avgTime}s</p>
                      </div>
                      <div>
                          <p className="text-sm text-gray-500">Error Rate</p>
                          <p className="text-2xl font-bold text-red-500">{errorRate}%</p>
                      </div>
                      <div>
                          <p className="text-sm text-gray-500">Total Points</p>
                          <p className="text-2xl font-bold text-green-600">{stats.totalPoints}</p>
                      </div>
                  </div>
              </div>
          </div>

          {/* Right Column: Game Navigation Stack */}
          <div className="lg:col-span-3">
              {viewState === 'DASHBOARD' && (
                  <h2 className="text-xl font-bold text-gray-800 mb-4">Available Modules</h2>
              )}
              {viewState === 'CATEGORY_SELECT' && (
                  <div className="mb-4">
                      <h2 className="text-xl font-bold text-gray-800">
                          {selectedMode === GameMode.LEXICON ? "Bio-Lexicon" : (course === Course.BIOS201 ? "Pathway Builder" : "Gene Mapper")}
                      </h2>
                      <p className="text-gray-500 text-sm">Select a category to continue</p>
                  </div>
              )}
              {viewState === 'LEVEL_SELECT' && (
                  <div className="mb-4">
                       <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                           <span className="text-gray-400">{selectedCategory}</span> <ChevronRight size={16}/> Levels
                       </h2>
                  </div>
              )}

              {viewState === 'DASHBOARD' && renderDashboard()}
              {viewState === 'CATEGORY_SELECT' && renderCategorySelect()}
              {viewState === 'LEVEL_SELECT' && renderLevelSelect()}
          </div>
      </div>
    </div>
  );
};