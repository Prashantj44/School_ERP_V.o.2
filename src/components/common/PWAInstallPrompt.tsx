import React, { useState, useEffect } from 'react';
import { Download, X, Smartphone, WifiOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const PWAInstallPrompt: React.FC = () => {
  const { addToast } = useAuth();
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showBanner, setShowBanner] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      // Only show if user hasn't dismissed before
      if (!localStorage.getItem('erp_pwa_dismissed')) {
        setShowBanner(true);
      }
    };

    const handleOnline = () => {
      setIsOffline(false);
      addToast('Connection Restored', 'Back online. Syncing changes with database.', 'success');
    };

    const handleOffline = () => {
      setIsOffline(true);
      addToast('Offline Mode Active', 'Operating from local cache. Changes will sync when reconnected.', 'warning');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [addToast]);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        addToast('ERP Installed', 'Application installed to home screen', 'success');
      }
      setDeferredPrompt(null);
      setShowBanner(false);
    } else {
      addToast('App Ready', 'To install on iOS: Tap Share -> Add to Home Screen', 'info');
      setShowBanner(false);
    }
  };

  const handleDismiss = () => {
    setShowBanner(false);
    localStorage.setItem('erp_pwa_dismissed', 'true');
  };

  return (
    <>
      {/* Offline Status Pill if offline */}
      {isOffline && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-1.5 rounded-full bg-amber-500 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg animate-bounce">
          <WifiOff className="w-3.5 h-3.5" />
          <span>Offline Mode: Local Shell Active</span>
        </div>
      )}

      {/* PWA Install Banner */}
      {showBanner && (
        <div className="fixed bottom-20 lg:bottom-4 right-4 left-4 sm:left-auto sm:w-96 z-40 bg-slate-900 text-white rounded-2xl p-4 shadow-2xl border border-slate-800 animate-in slide-in-from-bottom-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center font-black text-sm shrink-0">
              ERP
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-bold uppercase tracking-wider text-blue-400">
                Install ERP App
              </h4>
              <p className="text-xs text-slate-300 mt-0.5">
                Fast mobile access, full offline capabilities, and instant push alerts.
              </p>
              <div className="flex items-center gap-2 mt-3">
                <button
                  onClick={handleInstall}
                  className="min-h-[44px] px-3.5 py-1.5 rounded-lg bg-blue-600 active:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs"
                >
                  <Download className="w-4 h-4" />
                  <span>Install App</span>
                </button>
                <button
                  onClick={handleDismiss}
                  className="min-h-[44px] px-3 py-1.5 rounded-lg text-slate-400 active:text-white text-xs font-semibold"
                >
                  Not now
                </button>
              </div>
            </div>
            <button
              onClick={handleDismiss}
              className="text-slate-400 hover:text-white p-1"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};
