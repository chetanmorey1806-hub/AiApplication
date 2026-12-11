import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { ThemeProvider as MuiThemeProvider, createTheme } from '@mui/material/styles';
import { useAuth } from './AuthContext.jsx';
import { storage } from '../services/storage.js';

// Dark / light mode, remembered per role (students default to dark, staff to light).
const defaults = { student: 'dark', trainer: 'light', admin: 'light', guest: 'dark' };
const ThemeCtx = createContext(null);

export function ThemeProvider({ children }) {
  const { user } = useAuth();
  const role = user?.role ?? 'guest';
  const [modes, setModes] = useState(() => storage.get('theme_v1', {}));
  const mode = modes[role] ?? defaults[role];

  useEffect(() => { storage.set('theme_v1', modes); }, [modes]);
  useEffect(() => {
    document.documentElement.dataset.theme = mode;
    document.documentElement.style.colorScheme = mode;
  }, [mode]);

  const muiTheme = useMemo(() => createTheme({
    palette: {
      mode,
      primary: { main: role === 'admin' ? '#1463ff' : role === 'trainer' ? '#5a4ff3' : '#8b5cf6' },
      secondary: { main: '#22d3ee' },
      background: mode === 'dark' ? { default: '#0b0d16', paper: '#151827' } : { default: '#f5f6fb', paper: '#ffffff' },
    },
    shape: { borderRadius: 12 },
    typography: { fontFamily: "'Inter', -apple-system, 'Segoe UI', Roboto, sans-serif", button: { textTransform: 'none', fontWeight: 600 } },
    components: { MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } } },
  }), [mode, role]);

  const value = useMemo(() => ({
    mode,
    isDark: mode === 'dark',
    setMode: (m) => setModes((s) => ({ ...s, [role]: m })),
    toggle: () => setModes((s) => ({ ...s, [role]: mode === 'dark' ? 'light' : 'dark' })),
  }), [mode, role]);

  return (
    <ThemeCtx.Provider value={value}>
      <MuiThemeProvider theme={muiTheme}>{children}</MuiThemeProvider>
    </ThemeCtx.Provider>
  );
}

export const useTheme = () => useContext(ThemeCtx);
