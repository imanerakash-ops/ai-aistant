/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState } from 'react';
import { ArcReactorIcon, LockClosedIcon } from './icons';

interface PasswordProtectionProps {
  onSuccess: () => void;
}

const PasswordProtection: React.FC<PasswordProtectionProps> = ({ onSuccess }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const correctPassword = 'farabi';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.toLowerCase() === correctPassword) {
      onSuccess();
    } else {
      setError('Incorrect access protocol. Verification failed.');
      setPassword('');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-jarvis-gray border border-jarvis-blue/30 rounded-2xl shadow-xl max-w-md w-full p-8 text-center flex flex-col items-center hud-border">
        <div className="corner-bottom-left"></div>
        <div className="corner-bottom-right"></div>
        <div className="bg-jarvis-blue/10 p-4 rounded-full mb-6 border border-jarvis-blue/30 animate-pulse">
          <ArcReactorIcon className="w-12 h-12 text-jarvis-blue-light" />
        </div>
        <h2 className="text-3xl font-bold text-jarvis-blue-light mb-4">Authentication Required</h2>
        <p className="text-gray-300 mb-6">
          Sir, access to this interface requires security protocol confirmation.
        </p>
        <form onSubmit={handleSubmit} className="w-full">
          <div className="relative mb-4">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-jarvis-blue/80">
                  <LockClosedIcon className="w-5 h-5" />
              </div>
              <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-jarvis-gray-dark border border-jarvis-blue/30 rounded-lg pl-10 pr-4 py-3 text-white placeholder-gray-500 focus:ring-1 focus:ring-jarvis-blue focus:border-jarvis-blue"
              placeholder="Enter access protocol..."
              autoFocus
              />
          </div>
          {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
          <button
            type="submit"
            className="w-full px-6 py-3 bg-jarvis-blue/80 hover:bg-jarvis-blue text-white font-semibold rounded-lg transition-colors text-lg border border-jarvis-blue-light/50"
          >
            Authenticate
          </button>
        </form>
      </div>
    </div>
  );
};

export default PasswordProtection;