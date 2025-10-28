/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';
import { KeyIcon } from './icons';

interface ApiKeyDialogProps {
  onContinue: () => void;
}

const ApiKeyDialog: React.FC<ApiKeyDialogProps> = ({ onContinue }) => {
  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-jarvis-gray border border-jarvis-blue/30 rounded-2xl shadow-xl max-w-lg w-full p-8 text-center flex flex-col items-center hud-border">
        <div className="corner-bottom-left"></div>
        <div className="corner-bottom-right"></div>
        <div className="bg-jarvis-blue/10 p-4 rounded-full mb-6 border border-jarvis-blue/30">
          <KeyIcon className="w-12 h-12 text-jarvis-blue-light" />
        </div>
        <h2 className="text-3xl font-bold text-jarvis-blue-light mb-4">Authorization Required</h2>
        <p className="text-gray-300 mb-6">
          Sir, access to the Veo synthesis protocol is restricted. A billing-enabled Google Cloud project API key is required for authorization.
        </p>
        <p className="text-gray-400 mb-8 text-sm">
          Further intelligence can be found in the{' '}
          <a
            href="https://ai.google.dev/gemini-api/docs/billing"
            target="_blank"
            rel="noopener noreferrer"
            className="text-jarvis-blue hover:underline font-medium"
          >
            billing directive
          </a>{' '}
          and{' '}
          <a
            href="https://ai.google.dev/gemini-api/docs/pricing#veo-3"
            target="_blank"
            rel="noopener noreferrer"
            className="text-jarvis-blue hover:underline font-medium"
          >
            Veo protocol pricing
          </a>{' '}
          archives.
        </p>
        <button
          onClick={onContinue}
          className="w-full px-6 py-3 bg-jarvis-blue/80 hover:bg-jarvis-blue text-white font-semibold rounded-lg transition-colors text-lg border border-jarvis-blue-light/50"
        >
          Proceed to Authentication
        </button>
      </div>
    </div>
  );
};

export default ApiKeyDialog;