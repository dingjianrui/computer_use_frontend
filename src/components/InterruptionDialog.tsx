import React from 'react';
import { InterruptionDialogProps } from '../types';
import { AlertTriangle, Play, X } from 'lucide-react';

const InterruptionDialog: React.FC<InterruptionDialogProps> = ({
  isOpen,
  onConfirm,
  onResume,
  message,
}) => {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black bg-opacity-50 z-40" />
      
      {/* Dialog */}
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 animate-in fade-in duration-200">
          {/* Header */}
          <div className="flex items-center gap-3 p-6 border-b">
            <div className="flex-shrink-0 w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                Task Interrupted
              </h3>
              <p className="text-sm text-gray-500">
                The current task has been paused
              </p>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            <div className="mb-4">
              <p className="text-gray-700 leading-relaxed">
                {message || 'The task execution has been interrupted and is waiting for your decision.'}
              </p>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-yellow-800">
                  <p className="font-medium mb-1">What would you like to do?</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li><strong>Resume:</strong> Continue with the current task execution</li>
                    <li><strong>Stop:</strong> Terminate the current task and return to chat</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 p-6 pt-0">
            <button
              onClick={onResume}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 active:bg-green-700 transition-colors duration-200 font-medium"
            >
              <Play className="w-4 h-4" />
              Resume Task
            </button>
            
            <button
              onClick={onConfirm}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 active:bg-gray-700 transition-colors duration-200 font-medium"
            >
              <X className="w-4 h-4" />
              Stop Task
            </button>
          </div>

          {/* Footer note */}
          <div className="px-6 pb-6">
            <p className="text-xs text-gray-500 text-center">
              This dialog will remain open until you make a decision
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default InterruptionDialog;