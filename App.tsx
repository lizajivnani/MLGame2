import React, { useState, useEffect } from 'react';
import { Auth } from './components/Auth';
import { Lobby } from './components/Lobby';
import { GameRoom } from './components/GameRoom';
import { Dashboard } from './components/Dashboard';
import { CourseSelection } from './components/CourseSelection';
import { RoomSetup } from './components/RoomSetup';
import { User, UserRole, Course } from './types';
import { closeGameRoom } from './services/storageService';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [isRoomReady, setIsRoomReady] = useState(false);
  const [isInGame, setIsInGame] = useState(false);

  // Global Listener for Room Disconnection (The "Survivor" Logic)
  useEffect(() => {
      if (!activeRoomId) return;

      const handleStorage = (e: StorageEvent) => {
          if (e.key === `oasus_game_state_${activeRoomId}`) {
              // CASE 1: Room Deleted Abruptly (newValue is null)
              if (!e.newValue) {
                  alert("The game room was closed. Returning to menu.");
                  handleForceExit();
                  return;
              }

              // CASE 2: Room Explicitly Closed
              const newState = JSON.parse(e.newValue);
              if (newState.status === 'ROOM_CLOSED') {
                  const closer = newState.closedBy || "Partner";
                  // Avoid alert if I am the one who closed it (logout handler covers this, but just in case)
                  if (user && closer !== user.username) {
                       alert(`Player ${closer} disconnected. Returning to menu.`);
                       handleForceExit();
                  }
              }
          }
      };
      
      window.addEventListener('storage', handleStorage);
      return () => window.removeEventListener('storage', handleStorage);
  }, [activeRoomId, user]);

  const handleForceExit = () => {
      // Return to Course Selection Screen
      setActiveRoomId(null);
      setIsRoomReady(false);
      setIsInGame(false);
      setSelectedCourse(null);
  };

  const handleLogout = () => {
    // 1. Check if active room exists and perform Close Protocol
    if (activeRoomId && user) {
        closeGameRoom(activeRoomId, user.username);
    }

    // 2. Perform standard logout cleanup
    setUser(null);
    setActiveRoomId(null);
    setSelectedCourse(null);
    setIsRoomReady(false);
    setIsInGame(false);
  };

  const handleExitGame = (course?: Course) => {
    setIsInGame(false);
  };
  
  // 1. Not Logged In
  if (!user) {
    return <Auth onLogin={setUser} />;
  }

  // 2. Tutor View
  if (user.role === UserRole.TUTOR) {
    return <Dashboard onLogout={handleLogout} />;
  }

  // 3. Course Selection
  if (!selectedCourse) {
      return (
          <CourseSelection onSelect={setSelectedCourse} user={user} />
      );
  }

  // 4. Room Setup
  if (!isRoomReady) {
      return (
          <RoomSetup 
            user={user}
            course={selectedCourse}
            onRoomReady={(roomId) => {
                setActiveRoomId(roomId);
                setIsRoomReady(true);
            }}
            onBack={() => setSelectedCourse(null)}
          />
      );
  }

  // 5. Game View
  if (isInGame && activeRoomId) {
    return (
      <GameRoom 
        user={user} 
        roomId={activeRoomId} 
        onExit={handleExitGame} 
      />
    );
  }

  // 6. Lobby
  return (
    <Lobby 
      user={user} 
      course={selectedCourse}
      activeRoomId={activeRoomId!}
      onStartGame={() => setIsInGame(true)}
      onLogout={handleLogout} 
      onBack={() => setIsRoomReady(false)}
    />
  );
}

export default App;
