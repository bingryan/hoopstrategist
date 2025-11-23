import React, { useEffect } from 'react';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'info';
  duration?: number;
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({
  message,
  type = 'success',
  duration = 3000,
  onClose,
}) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const icons = {
    success: <CheckCircle size={20} className="text-green-400" />,
    error: <AlertCircle size={20} className="text-red-400" />,
    info: <Info size={20} className="text-blue-400" />,
  };

  const colors = {
    success: 'from-green-600/20 to-emerald-600/20 border-green-500/30',
    error: 'from-red-600/20 to-rose-600/20 border-red-500/30',
    info: 'from-blue-600/20 to-cyan-600/20 border-blue-500/30',
  };

  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-top-5 fade-in duration-300">
      <div
        className={`flex items-center gap-3 px-5 py-3 bg-gradient-to-r ${colors[type]} backdrop-blur-xl border rounded-2xl shadow-2xl max-w-md`}
      >
        {icons[type]}
        <p className="text-sm text-white flex-1 whitespace-pre-line">{message}</p>
        <button
          onClick={onClose}
          className="p-1 hover:bg-white/10 rounded-lg transition text-white/60 hover:text-white"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
};
