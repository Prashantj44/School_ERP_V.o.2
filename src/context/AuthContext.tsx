import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole } from '../types';
import { DEMO_USERS } from '../services/mockData';

const ROLE_USER_MAP: Record<string, string> = {
  super_admin: 'usr-sup-01',
  admin: 'usr-admin-01',
  principal: 'usr-prin-01',
  teacher: 'usr-teach-01',
  student: 'usr-stud-01',
  parent: 'usr-parent-01',
  finance: 'usr-fin-01',
  librarian: 'usr-lib-01',
  transport: 'usr-trans-01',
  staff: 'usr-staff-01',
};

function persistAuthSession(role: UserRole) {
  try {
    const userId = ROLE_USER_MAP[role] || 'usr-admin-01';
    const token = `erp-tok-${userId}-${Date.now()}`;
    localStorage.setItem('erp_current_role', role);
    localStorage.setItem('erp_user_id', userId);
    localStorage.setItem('erp_token', token);
  } catch {
    // ignore
  }
}

interface ToastMessage {
  id: string;
  title: string;
  message?: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

interface AuthContextType {
  currentUser: UserProfile;
  currentRole: UserRole;
  academicYear: string;
  setAcademicYear: (year: string) => void;
  campus: string;
  setCampus: (campus: string) => void;
  activeView: string;
  setActiveView: (view: string, param?: string) => void;
  activeStudentId: string | null;
  setActiveStudentId: (id: string | null) => void;
  selectedChildId: string | null;
  setSelectedChildId: (id: string) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
  switchRole: (role: UserRole) => void;
  login: (role?: UserRole, options?: { email?: string; campus?: string; academicYear?: string }) => void;
  logout: () => void;
  toasts: ToastMessage[];
  addToast: (title: string, message?: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
  removeToast: (id: string) => void;
  isAuthenticated: boolean;
  setIsAuthenticated: (val: boolean) => void;
  aiModalOpen: boolean;
  setAiModalOpen: (open: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentRole, setCurrentRole] = useState<UserRole>('admin');
  const [currentUser, setCurrentUser] = useState<UserProfile>(DEMO_USERS.admin);
  const [academicYear, setAcademicYear] = useState<string>('2025-2026');
  const [campus, setCampus] = useState<string>('Central Campus - Main Wing');
  const [activeView, setActiveViewInternal] = useState<string>('dashboard');
  const [activeStudentId, setActiveStudentId] = useState<string | null>(null);
  const [selectedChildId, setSelectedChildId] = useState<string | null>('stu-001');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const storedTheme = localStorage.getItem('erp_theme');
      if (storedTheme === 'light' || storedTheme === 'dark') {
        return storedTheme;
      }
      if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }
    } catch {
      // ignore localStorage errors
    }
    return 'light';
  });
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState<boolean>(false);
  const [aiModalOpen, setAiModalOpen] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem('erp_authenticated');
      // If explicit value in storage, use it; otherwise default to false to showcase Login Page
      return stored === 'true';
    } catch {
      return false;
    }
  });

  // Sync dark class with document element and persist
  useEffect(() => {
    try {
      localStorage.setItem('erp_theme', theme);
    } catch {
      // ignore
    }
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.setAttribute('data-theme', 'dark');
      document.body.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.setAttribute('data-theme', 'light');
      document.body.classList.remove('dark');
    }
  }, [theme]);

  // Global Ctrl+K / Cmd+K shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    persistAuthSession(currentRole);
  }, [currentRole]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const switchRole = (role: UserRole) => {
    setCurrentRole(role);
    persistAuthSession(role);
    const user = DEMO_USERS[role] || DEMO_USERS.admin;
    setCurrentUser(user);
    if (role === 'parent' && user.children && user.children.length > 0) {
      setSelectedChildId(user.children[0].id);
    }
    setActiveViewInternal('dashboard');
    setActiveStudentId(null);
    addToast('Role Switched', `Now viewing ERP as ${user.roleTitle} (${user.name})`, 'info');
  };

  const login = (
    role: UserRole = 'admin',
    options?: { email?: string; campus?: string; academicYear?: string }
  ) => {
    const selectedUser = DEMO_USERS[role] || DEMO_USERS.admin;
    setCurrentRole(role);
    persistAuthSession(role);
    setCurrentUser({
      ...selectedUser,
      email: options?.email || selectedUser.email,
    });
    if (options?.campus) setCampus(options.campus);
    if (options?.academicYear) setAcademicYear(options.academicYear);
    if (role === 'parent' && selectedUser.children && selectedUser.children.length > 0) {
      setSelectedChildId(selectedUser.children[0].id);
    }
    setIsAuthenticated(true);
    try {
      localStorage.setItem('erp_authenticated', 'true');
    } catch {
      // ignore
    }
    setActiveViewInternal('dashboard');
    addToast(
      'Authentication Successful',
      `Welcome back, ${selectedUser.name} (${selectedUser.roleTitle})`,
      'success'
    );
  };

  const logout = () => {
    setIsAuthenticated(false);
    try {
      localStorage.removeItem('erp_authenticated');
      localStorage.removeItem('erp_token');
      localStorage.removeItem('erp_user_id');
      localStorage.removeItem('erp_current_role');
    } catch {
      // ignore
    }
    addToast('Session Closed', 'You have been safely signed out.', 'info');
  };

  const setActiveView = (view: string, param?: string) => {
    setActiveViewInternal(view);
    if (param) {
      setActiveStudentId(param);
    } else if (view !== 'students') {
      setActiveStudentId(null);
    }
  };

  const addToast = (title: string, message?: string, type: 'success' | 'error' | 'info' | 'warning' = 'success') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        currentRole,
        academicYear,
        setAcademicYear,
        campus,
        setCampus,
        activeView,
        setActiveView,
        activeStudentId,
        setActiveStudentId,
        selectedChildId,
        setSelectedChildId,
        theme,
        toggleTheme,
        sidebarCollapsed,
        setSidebarCollapsed,
        commandPaletteOpen,
        setCommandPaletteOpen,
        switchRole,
        login,
        logout,
        toasts,
        addToast,
        removeToast,
        isAuthenticated,
        setIsAuthenticated,
        aiModalOpen,
        setAiModalOpen,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
