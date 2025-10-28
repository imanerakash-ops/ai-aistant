/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect } from 'react';

const loadingMessages = [
  "Initializing quantum rendering core...",
  "Assembling photonic data stream...",
  "Calibrating dimensional matrix for video synthesis...",
  "Engaging AI director protocol...",
  "Compiling visual sequences...",
  "Applying temporal filters...",
  "This may require a moment, sir.",
  "Enhancing resolution to optimal parameters...",
  "Finalizing data extrapolation...",
  "The asset is nearly ready for your review.",
  "Analyzing heuristic patterns...",
  "Bypassing conventional processing limits...",
  "Reticulating splines...",
  "Defragmenting reality buffers...",
  "System is operating at peak efficiency.",
];

const LoadingIndicator: React.FC = () => {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setMessageIndex((prevIndex) => (prevIndex + 1) % loadingMessages.length);
    }, 3000); // Change message every 3 seconds

    return () => clearInterval(intervalId);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center p-12 hud-border rounded-lg">
      <div className="corner-bottom-left"></div>
      <div className="corner-bottom-right"></div>
      <div className="relative w-24 h-24">
        <div className="absolute inset-0 border-2 border-jarvis-blue/30 rounded-full"></div>
        <div className="absolute inset-2 border-2 border-jarvis-blue/40 rounded-full animate-spin [animation-duration:3s]"></div>
        <div className="absolute inset-4 border-2 border-jarvis-blue/60 rounded-full animate-spin [animation-direction:reverse] [animation-duration:2s]"></div>
        <div className="absolute inset-6 w-12 h-12 bg-jarvis-blue rounded-full animate-pulse"></div>
      </div>
      <h2 className="text-2xl font-semibold mt-8 text-jarvis-blue-light">Synthesizing Video</h2>
      <p className="mt-2 text-gray-300 text-center transition-opacity duration-500">
        {loadingMessages[messageIndex]}
      </p>
    </div>
  );
};

export default LoadingIndicator;