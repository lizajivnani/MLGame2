import React, { useEffect, useState } from 'react';
import { Room, User } from '../types';
import { getRooms, getUsers } from '../services/storageService';
import { Button } from './Button';
import { LogOut, Activity, BookOpen, BarChart2 } from 'lucide-react';

interface DashboardProps {
  onLogout: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onLogout }) => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    const sync = () => {
        setRooms(getRooms());
        setUsers(getUsers());
    };
    sync();

    const handler = (e: StorageEvent) => {
        if (e.key === 'oasus_active_games' || e.key === 'oasus_users') {
            sync();
        }
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);

  // --- Analytics Calculations ---
  const studentUsers = users.filter(u => u.role === 'STUDENT');
  const totalStudents = studentUsers.length;
  
  const classAvgScore = totalStudents > 0 
    ? Math.round(studentUsers.reduce((sum: number, u) => sum + u.stats.totalPoints, 0) / totalStudents)
    : 0;

  // Find most missed topic
  const allMistakes: Record<string, number> = {};
  studentUsers.forEach(u => {
      Object.entries(u.stats.missedConcepts).forEach(([topic, count]) => {
          allMistakes[topic] = (allMistakes[topic] || 0) + (count as number);
      });
  });
  const mostMissedTopic = Object.entries(allMistakes).sort((a, b) => b[1] - a[1])[0];

  // Find struggling student (Lowest total points for now, or accuracy)
  // Let's use accuracy if possible, otherwise points
  const strugglingStudent = [...studentUsers].sort((a, b) => a.stats.totalPoints - b.stats.totalPoints)[0];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <header className="flex justify-between items-center mb-8 bg-white p-6 rounded-xl shadow-sm">
            <div>
                <h1 className="text-3xl font-bold text-rice-blue">Tutor Dashboard</h1>
                <p className="text-gray-500">Rice BIOS Overview</p>
            </div>
            <Button variant="secondary" onClick={onLogout}><LogOut size={16}/> Logout</Button>
        </header>

        {/* Analytics Panel */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
             <div className="bg-white p-6 rounded-xl shadow border-l-4 border-rice-blue">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-blue-50 rounded-full text-rice-blue"><BarChart2 /></div>
                    <div>
                        <p className="text-gray-500 text-sm">Class Avg Score</p>
                        <p className="text-3xl font-bold">{classAvgScore}</p>
                    </div>
                </div>
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow border-l-4 border-yellow-500">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-yellow-50 rounded-full text-yellow-600"><Activity /></div>
                    <div>
                        <p className="text-gray-500 text-sm">Most Missed Topic</p>
                        <p className="text-lg font-bold leading-tight">{mostMissedTopic ? mostMissedTopic[0] : "None yet"}</p>
                        {mostMissedTopic && <p className="text-xs text-gray-400">{mostMissedTopic[1]} misses</p>}
                    </div>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow border-l-4 border-red-500">
                 <div className="flex items-center gap-4">
                    <div className="p-3 bg-red-50 rounded-full text-red-600"><BookOpen /></div>
                    <div>
                        <p className="text-gray-500 text-sm">Top Struggling</p>
                        <p className="text-xl font-bold">{strugglingStudent ? strugglingStudent.username : "N/A"}</p>
                        <p className="text-xs text-gray-400">{strugglingStudent?.stats.totalPoints || 0} pts</p>
                    </div>
                </div>
            </div>
        </div>

        <div className="bg-white rounded-xl shadow overflow-hidden">
            <div className="p-6 border-b">
                <h2 className="text-xl font-bold text-gray-800">Live Room Status</h2>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 text-gray-500 text-sm uppercase">
                        <tr>
                            <th className="p-4 font-semibold">Room Name</th>
                            <th className="p-4 font-semibold">Host</th>
                            <th className="p-4 font-semibold">Player 2</th>
                            <th className="p-4 font-semibold">Course</th>
                            <th className="p-4 font-semibold">Mode</th>
                            <th className="p-4 font-semibold">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {rooms.length === 0 && (
                            <tr><td colSpan={6} className="p-8 text-center text-gray-400">No active rooms found.</td></tr>
                        )}
                        {rooms.map(room => (
                            <tr key={room.id} className="hover:bg-gray-50">
                                <td className="p-4 font-medium">{room.name}</td>
                                <td className="p-4">{room.host}</td>
                                <td className="p-4 text-gray-500">{room.p2 || 'Waiting...'}</td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded text-xs font-bold ${room.course === 'BIOS 201' ? 'bg-blue-100 text-rice-blue' : 'bg-gray-200 text-gray-700'}`}>
                                        {room.course}
                                    </span>
                                </td>
                                <td className="p-4">{room.difficulty}</td>
                                <td className="p-4">
                                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold ${
                                        room.status === 'PLAYING' ? 'bg-green-100 text-green-700' : 
                                        room.status === 'FINISHED' ? 'bg-gray-100 text-gray-500' : 'bg-yellow-100 text-yellow-700'
                                    }`}>
                                        <span className={`w-2 h-2 rounded-full ${
                                            room.status === 'PLAYING' ? 'bg-green-500' : 
                                            room.status === 'FINISHED' ? 'bg-gray-500' : 'bg-yellow-500'
                                        }`}></span>
                                        {room.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
      </div>
    </div>
  );
};