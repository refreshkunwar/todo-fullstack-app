// context/NoticeContext.jsx - the notification bar that any component can use
import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const NoticeContext = createContext(null);
export const useNotice = () => useContext(NoticeContext);

const SUCCESS_MS = 4000; // errors stay until they are dismissed or replaced

export function NoticeProvider({ children }) {
  const [notice, setNotice] = useState(null);
  const notify = useCallback((type, text) => setNotice({ type, text, id: Date.now() }), []);

  useEffect(() => {
    if (notice?.type !== 'success') return undefined;
    const timer = setTimeout(() => setNotice(null), SUCCESS_MS);
    return () => clearTimeout(timer);
  }, [notice]);

  return (
    <NoticeContext.Provider value={notify}>
      <div className="notice-area" aria-live="polite">
        {notice && (
          <div key={notice.id} className={`notice notice-${notice.type}`} role={notice.type === 'error' ? 'alert' : undefined}>
            <span>{notice.text}</span>
            <button type="button" onClick={() => setNotice(null)}>Dismiss</button>
          </div>
        )}
      </div>
      {children}
    </NoticeContext.Provider>
  );
}
