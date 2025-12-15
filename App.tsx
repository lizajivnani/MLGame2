import React, { useState } from 'react';
import { Auth } from './components/Auth';
import { Lobby } from './components/Lobby';
import { GameRoom } from './components/GameRoom';
import { Dashboard } from './components/Dashboard';
import { CourseSelection } from './components/CourseSelection';
import { RoomSetup } from './components/RoomSetup';
import { User, UserRole, Course } from './types';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [isRoomReady, setIsRoomReady] = useState(false);

  const handleLogout = () => {
    setUser(null);
    setActiveRoomId(null);
    setSelectedCourse(null);
    setIsRoomReady(false);
  };

  const handleExitGame = (course?: Course) => {
    // When exiting a game, we stay in the Dashboard (Lobby) but clear the active Game view if needed.
    // However, App.tsx renders GameRoom if activeRoomId is present AND isRoomReady.
    // Actually, in the new flow, we keep activeRoomId because that's the session ID.
    // We need a way to distinguish "In Lobby" vs "In Game".
    // Let's add an explicit state for "In Game Mode".
    setIsInGame(false);
  };
  
  const [isInGame, setIsInGame] = useState(false);

  const handleBackToCourses = () => {
    setSelectedCourse(null);
    setActiveRoomId(null);
    setIsRoomReady(false);
  }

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
          <CourseSelection onSelect={setSelectedCourse} />
      );
  }

  // 4. Room Setup (New Step)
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

  // 5. Game View (Actually Playing)
  if (isInGame && activeRoomId) {
    return (
      <GameRoom 
        user={user} 
        roomId={activeRoomId} 
        onExit={handleExitGame} 
      />
    );
  }

  // 6. Course Dashboard (Lobby) - Default after Room Setup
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