import React, { useEffect, useState } from 'react';
import { Course, User } from '../types';
import { clearIntervention, getUsers } from '../services/storageService';
import { BookOpen, Dna, AlertTriangle, Check } from 'lucide-react';
import { Button } from './Button';

interface CourseSelectionProps {
  onSelect: (course: Course) => void;
  user: User; // Need user to check for messages
}

export const CourseSelection: React.FC<CourseSelectionProps> = ({ onSelect, user }) => {
  const [intervention, setIntervention] = useState<string | undefined>(undefined);

  // Check for intervention on mount and listen for updates
  useEffect(() => {
    // Initial check
    const checkIntervention = () => {
        const users = getUsers();
        const me = users.find(u => u.username === user.username);
        if (me && me.interventionMessage) {
            setIntervention(me.interventionMessage);
        } else {
            setIntervention(undefined);
        }
    };
    checkIntervention();

    // Listen
    const handler = (e: StorageEvent) => {
        if (e.key === 'oasus_users') {
            checkIntervention();
        }
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, [user.username]);

  const handleMarkAsRead = () => {
      clearIntervention(user.username);
      setIntervention(undefined);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 relative">
      <h1 className="text-3xl font-bold text-rice-blue mb-8">Select Your Course</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl w-full">
        <button
          onClick={() => onSelect(Course.BIOS201)}
          className="bg-white p-8 rounded-2xl shadow-lg border-2 border-transparent hover:border-rice-blue hover:scale-105 transition-all text-left flex flex-col gap-4 group"
        >
          <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center group-hover:bg-rice-blue transition-colors">
            <BookOpen className="w-8 h-8 text-rice-blue group-hover:text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">BIOS 201</h2>
            <p className="text-gray-500 font-medium">Intro Bio</p>
            <p className="text-sm text-gray-400 mt-2">Pathway Builder & Lexicon</p>
          </div>
        </button>

        <button
          onClick={() => onSelect(Course.BIOS344)}
          className="bg-white p-8 rounded-2xl shadow-lg border-2 border-transparent hover:border-rice-blue hover:scale-105 transition-all text-left flex flex-col gap-4 group"
        >
          <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center group-hover:bg-green-600 transition-colors">
            <Dna className="w-8 h-8 text-green-700 group-hover:text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">BIOS 344</h2>
            <p className="text-gray-500 font-medium">Molecular Bio</p>
            <p className="text-sm text-gray-400 mt-2">Gene Mapper & Lexicon</p>
          </div>
        </button>
      </div>

      {/* INTERVENTION MODAL */}
      {intervention && (
          <div className="fixed inset-0 bg-red-900/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn">
              <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-lg w-full border-t-8 border-red-500">
                  <div className="flex items-center gap-3 mb-4">
                      <div className="bg-red-100 p-3 rounded-full text-red-600">
                          <AlertTriangle size={32} />
                      </div>
                      <div>
                          <h2 className="text-2xl font-bold text-gray-800">Tutor Notification</h2>
                          <p className="text-red-500 font-medium text-sm uppercase tracking-wide">Action Required</p>
                      </div>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mb-6 text-lg text-gray-700 leading-relaxed">
                      "{intervention}"
                  </div>

                  <Button onClick={handleMarkAsRead} fullWidth className="bg-red-600 hover:bg-red-700">
                      <Check size={20}/> Mark as Read
                  </Button>
              </div>
          </div>
      )}
    </div>
  );
};