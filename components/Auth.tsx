import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { loginUser, registerUser } from '../services/storageService';
import { Button } from './Button';
import { GraduationCap, LogIn, Lock, Info, UserPlus, Trash2 } from 'lucide-react';

interface AuthProps {
  onLogin: (user: User) => void;
}

export const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('Username and Password are required');
      return;
    }

    if (isRegistering) {
        // Registration Logic
        const success = registerUser(username, password);
        if (success) {
            // Auto-login after registration
            const user = loginUser(username, password);
            if (user) onLogin(user);
        } else {
            setError('Username already exists. Please choose another.');
        }
    } else {
        // Login Logic
        const user = loginUser(username, password);
        if (user) {
            onLogin(user);
        } else {
            setError('Invalid credentials.');
        }
    }
  };

  const handleSystemReset = () => {
      if (window.confirm("WARNING: This will delete ALL student data, rooms, and progress. Are you sure?")) {
          localStorage.clear();
          window.location.reload();
      }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4 relative">
      <div className="bg-white p-8 rounded-xl shadow-xl w-full max-w-md border-t-4 border-rice-blue">
        <div className="text-center mb-8">
          <div className="bg-rice-blue/10 p-4 rounded-full w-20 h-20 mx-auto flex items-center justify-center mb-4">
            <GraduationCap className="w-10 h-10 text-rice-blue" />
          </div>
          <h1 className="text-2xl font-bold text-rice-blue">OASUS {isRegistering ? 'Register' : 'Login'}</h1>
          <p className="text-rice-gray mt-2">Rice BIOS Collaborative Learning</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-rice-blue focus:outline-none"
              placeholder={isRegistering ? "Create a username" : "Enter your NetID/Name"}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full p-2 pl-8 border border-gray-300 rounded focus:ring-2 focus:ring-rice-blue focus:outline-none"
                  placeholder="********"
                />
                <Lock className="absolute left-2 top-2.5 w-4 h-4 text-gray-400" />
            </div>
          </div>

          {error && <p className="text-red-500 text-sm animate-pulse">{error}</p>}

          <Button type="submit" fullWidth>
            {isRegistering ? <UserPlus size={18} /> : <LogIn size={18} />} 
            {isRegistering ? 'Create Account' : 'Login'}
          </Button>

          <div className="text-center pt-2">
            <button 
                type="button" 
                onClick={() => {
                    setIsRegistering(!isRegistering);
                    setError('');
                }}
                className="text-sm text-rice-blue hover:underline"
            >
                {isRegistering ? "Already have an account? Login" : "New Student? Register here"}
            </button>
          </div>
        </form>
      </div>

      {/* Discrete Hard Reset Button */}
      <button 
        onClick={handleSystemReset}
        className="absolute bottom-4 right-4 text-xs text-red-300 hover:text-red-600 flex items-center gap-1 transition-colors"
        title="Clear all data and reset system"
      >
          <Trash2 size={12} /> Hard Reset System
      </button>
    </div>
  );
};