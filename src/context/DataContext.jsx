import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import defaultData from '../data/portfolioData';

const DataContext = createContext();

// Stored (MongoDB) content wins, but default entries that don't exist in the store yet
// are appended, and newly introduced fields (e.g. `current`, `device`) are back-filled.
// This lets new defaults reach production without clobbering anything edited in /admin.
const normalize = (value = '') => String(value).trim().toLowerCase();

function mergeCollection(stored, defaults, keyOf) {
  if (!Array.isArray(stored)) return defaults;
  const defaultsByKey = new Map(defaults.map((item) => [keyOf(item), item]));
  const seen = new Set();
  const merged = stored.map((item) => {
    const key = keyOf(item);
    seen.add(key);
    const fallback = defaultsByKey.get(key);
    return fallback ? { ...fallback, ...item } : item;
  });
  const maxId = merged.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0);
  const missing = defaults
    .filter((item) => !seen.has(keyOf(item)))
    .map((item, index) => ({ ...item, id: maxId + index + 1 }));
  return [...merged, ...missing];
}

function backfillFields(stored, defaults, keyOf, fields) {
  if (!Array.isArray(stored)) return defaults;
  const defaultsByKey = new Map(defaults.map((item) => [keyOf(item), item]));
  return stored.map((item) => {
    const fallback = defaultsByKey.get(keyOf(item));
    if (!fallback) return item;
    const patch = {};
    fields.forEach((field) => {
      if (item[field] === undefined && fallback[field] !== undefined) patch[field] = fallback[field];
    });
    return { ...item, ...patch };
  });
}

const experienceKey = (item) => `${normalize(item.role)}|${normalize(item.company)}`;
const educationKey = (item) => `${normalize(item.degree)}|${normalize(item.institution)}`;
const projectKey = (item) => normalize(item.github || item.title);

export function DataProvider({ children }) {
  const [data, setData] = useState(defaultData);
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    if (typeof window !== 'undefined') {
      return !!localStorage.getItem('admin_token');
    }
    return false;
  });
  const [authToken, setAuthToken] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('admin_token');
    }
    return null;
  });
  const [loading, setLoading] = useState(true);
  const dataRef = useRef(data);

  // Keep ref in sync
  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  // Fetch data from MongoDB on mount
  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/data');
        const json = await res.json();
        if (json.data) {
          const storedPersonal = json.data.personal || {};
          const isLegacyAvatar = !storedPersonal.avatar || storedPersonal.avatar.includes('avatars.githubusercontent.com/u/140542566');
          setData({
            ...defaultData,
            ...json.data,
            personal: {
              ...defaultData.personal,
              ...storedPersonal,
              avatar: isLegacyAvatar ? defaultData.personal.avatar : storedPersonal.avatar,
            },
            experience: mergeCollection(json.data.experience, defaultData.experience, experienceKey),
            education: backfillFields(json.data.education, defaultData.education, educationKey, ['current']),
            projects: backfillFields(json.data.projects, defaultData.projects, projectKey, ['device']),
          });
        }
      } catch (err) {
        console.error('Failed to fetch portfolio data:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // Save full data to MongoDB - returns { ok, error }
  const saveToDb = useCallback(async (dataToSave) => {
    if (!authToken) return { ok: false, error: 'Not authenticated' };
    try {
      const res = await fetch('/api/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`,
        },
        body: JSON.stringify({ data: dataToSave || dataRef.current }),
      });
      const json = await res.json();
      if (!res.ok) {
        console.error('Save failed:', json.error);
        return { ok: false, error: json.error || 'Save failed' };
      }
      return { ok: true };
    } catch (err) {
      console.error('Failed to save data:', err);
      return { ok: false, error: err.message };
    }
  }, [authToken]);

  // Update a top-level section (local state only - call saveToDb separately)
  const updateData = useCallback((section, newValue) => {
    setData(prev => {
      const updated = { ...prev, [section]: newValue };
      dataRef.current = updated;
      return updated;
    });
  }, []);

  // Update a nested key within a section (local state only)
  const updateNestedData = useCallback((section, key, newValue) => {
    setData(prev => {
      const updated = {
        ...prev,
        [section]: { ...prev[section], [key]: newValue },
      };
      dataRef.current = updated;
      return updated;
    });
  }, []);

  // Batch update multiple sections at once, then save
  const updateAndSave = useCallback(async (updates) => {
    // updates is an object like { education: [...], personal: { ... } }
    let updated;
    setData(prev => {
      updated = { ...prev, ...updates };
      dataRef.current = updated;
      return updated;
    });
    // Wait a tick for state to settle, then save the ref
    await new Promise(r => setTimeout(r, 0));
    return saveToDb(dataRef.current);
  }, [saveToDb]);

  const login = async (password) => {
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const json = await res.json();
      if (json.success) {
        setIsAuthenticated(true);
        setAuthToken(json.token);
        localStorage.setItem('admin_token', json.token);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
    setAuthToken(null);
    localStorage.removeItem('admin_token');
  };

  const resetData = async () => {
    setData(defaultData);
    dataRef.current = defaultData;
    return saveToDb(defaultData);
  };

  return (
    <DataContext.Provider value={{
      data,
      setData,
      updateData,
      updateNestedData,
      updateAndSave,
      isAuthenticated,
      login,
      logout,
      resetData,
      loading,
      saveToDb,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function usePortfolioData() {
  const ctx = useContext(DataContext);
  if (!ctx) {
    throw new Error('usePortfolioData must be used within DataProvider');
  }
  return ctx;
}
