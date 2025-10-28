/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';
import {ArrowPathIcon, PlusIcon, SparklesIcon} from './icons';

interface VideoResultProps {
  videoUrl: string;
  onRetry: () => void;
  onNewVideo: () => void;
  onExtend: () => void;
  canExtend: boolean;
}

const VideoResult: React.FC<VideoResultProps> = ({
  videoUrl,
  onRetry,
  onNewVideo,
  onExtend,
  canExtend,
}) => {
  return (
    <div className="w-full flex flex-col items-center gap-8 p-8 hud-border rounded-lg shadow-2xl">
      <div className="corner-bottom-left"></div>
      <div className="corner-bottom-right"></div>
      <h2 className="text-2xl font-bold text-jarvis-blue-light">
        Synthesis Complete
      </h2>
      <div className="w-full max-w-2xl aspect-video rounded-lg overflow-hidden bg-black shadow-lg border border-jarvis-blue/30">
        <video
          src={videoUrl}
          controls
          autoPlay
          loop
          className="w-full h-full object-contain"
        />
      </div>

      <div className="flex flex-wrap justify-center gap-4">
        <button
          onClick={onRetry}
          className="flex items-center gap-2 px-6 py-3 bg-jarvis-gray hover:bg-jarvis-gray-light text-white font-semibold rounded-lg transition-colors border border-jarvis-blue/50">
          <ArrowPathIcon className="w-5 h-5" />
          Retry Synthesis
        </button>
        {canExtend && (
          <button
            onClick={onExtend}
            className="flex items-center gap-2 px-6 py-3 bg-jarvis-blue/80 hover:bg-jarvis-blue text-white font-semibold rounded-lg transition-colors border border-jarvis-blue-light/50">
            <SparklesIcon className="w-5 h-5" />
            Extend Sequence
          </button>
        )}
        <button
          onClick={onNewVideo}
          className="flex items-center gap-2 px-6 py-3 bg-jarvis-blue/80 hover:bg-jarvis-blue text-white font-semibold rounded-lg transition-colors border border-jarvis-blue-light/50">
          <PlusIcon className="w-5 h-5" />
          New Directive
        </button>
      </div>
    </div>
  );
};

export default VideoResult;