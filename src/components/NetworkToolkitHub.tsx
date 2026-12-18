import React from 'react';
import { X, Wrench } from 'lucide-react';
import { AllToolsDashboard } from './AllToolsDashboard';

interface NetworkToolkitHubProps {
  onClose: () => void;
}

export const NetworkToolkitHub: React.FC<NetworkToolkitHubProps> = ({ onClose }) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border border-slate-800 rounded-3xl max-w-6xl w-full h-[92vh] flex flex-col overflow-hidden shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-800 bg-slate-950/80 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-500 to-purple-500 p-0.5 shadow-lg shadow-cyan-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Wrench className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white">
                جعبه ابزار جامع شبکه و داده (۲۴ ابزار فعال و مستقل)
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-400">
                تمام ۲۴ ابزار در موبایل و دسکتاپ به‌صورت جداگانه در دسترس هستند
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            aria-label="بستن"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 sm:px-6 pb-6 bg-slate-950/40">
          <AllToolsDashboard />
        </div>
      </div>
    </div>
  );
};
