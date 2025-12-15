import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { loginUser, registerUser } from '../services/storageService';
import { Button } from './Button';
import { GraduationCap, UserPlus, LogIn, Lock } from 'lucide-react';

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

    if (username === 'tutor') {
      const user = loginUser(username, password);
      if (user) {
        onLogin(user);
      } else {
        setError('Invalid tutor credentials');
      }
      return;
    }

    if (isRegistering) {
      const success = registerUser(username, password);
      if (success) {
        // Auto-login after register
        const user = loginUser(username, password);
        if (user) onLogin(user);
      } else {
        setError('User already exists');
      }
    } else {
      const user = loginUser(username, password);
      if (user) {
        onLogin(user);
      } else {
        setError('Invalid username or password.');
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white p-8 rounded-xl shadow-xl w-full max-w-md border-t-4 border-rice-blue">
        <div className="text-center mb-8">
          <div className="bg-rice-blue/10 p-4 rounded-full w-20 h-20 mx-auto flex items-center justify-center mb-4">
            <GraduationCap className="w-10 h-10 text-rice-blue" />
          </div>
          <h1 className="text-2xl font-bold text-rice-blue">OASUS Login</h1>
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
              placeholder="Enter your NetID/Name"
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

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <Button type="submit" fullWidth>
            {isRegistering ? <><UserPlus size={18} /> Register Student</> : <><LogIn size={18} /> Login</>}
          </Button>

          {username !== 'tutor' && (
            <div className="text-center mt-4">
              <button
                type="button"
                onClick={() => setIsRegistering(!isRegistering)}
                className="text-sm text-rice-blue hover:underline"
              >
                {isRegistering ? 'Already have an account? Login' : 'New student? Create Account'}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
