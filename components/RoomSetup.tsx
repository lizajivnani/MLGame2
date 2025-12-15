import React, { useState } from 'react';
import { Course, User } from '../types';
import { createNamedRoom, joinNamedRoom } from '../services/storageService';
import { Button } from './Button';
import { Users, LogIn } from 'lucide-react';

interface RoomSetupProps {
  user: User;
  course: Course;
  onRoomReady: (roomId: string) => void;
  onBack: () => void;
}

export const RoomSetup: React.FC<RoomSetupProps> = ({ user, course, onRoomReady, onBack }) => {
  const [roomName, setRoomName] = useState('');
  const [error, setError] = useState('');

  const handleCreate = () => {
    if (!roomName.trim()) {
      setError('Please enter a room name.');
      return;
    }
    const room = createNamedRoom(roomName.trim(), user.username, course);
    if (room) {
      onRoomReady(room.id);
    } else {
      setError('Room name already taken. Try another or Join.');
    }
  };

  const handleJoin = () => {
    if (!roomName.trim()) {
      setError('Please enter a room name.');
      return;
    }
    const room = joinNamedRoom(roomName.trim(), user.username);
    if (room) {
      onRoomReady(room.id);
    } else {
      setError('Room not found or is full.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-xl shadow-xl max-w-md w-full border-t-4 border-rice-blue">
        <h2 className="text-2xl font-bold text-rice-blue mb-2">Multiplayer Lobby</h2>
        <p className="text-gray-500 mb-6">Course: <span className="font-semibold">{course}</span></p>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Room Name</label>
            <input
              type="text"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rice-blue outline-none"
              placeholder="e.g. RiceOwls1"
            />
          </div>

          {error && <p className="text-red-500 text-sm font-medium">{error}</p>}

          <div className="grid grid-cols-2 gap-4 pt-2">
            <Button onClick={handleCreate} className="flex flex-col h-24 gap-2">
              <Users size={24} />
              <span>Create & Host</span>
            </Button>
            <Button onClick={handleJoin} variant="secondary" className="flex flex-col h-24 gap-2">
              <LogIn size={24} />
              <span>Join Room</span>
            </Button>
          </div>
          
          <button onClick={onBack} className="w-full text-center text-gray-400 text-sm mt-4 hover:text-rice-blue">
            Change Course
          </button>
        </div>
      </div>
    </div>
  );
};