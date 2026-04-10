/**
 * MEDIFLOW LOCAL STORAGE KEYS:
 * ----------------------------
 * mediflow_auth_token      : Current session JWT
 * mediflow_user            : Current logged-in user profile
 * mediflow_medicines       : Legacy inventory (replaced by SQLite API)
 * mediflow_activity        : Legacy activity (replaced by SQLite API)
 * mediflow_compliance_acks : Compliance rule acknowledgments { [ruleId+medId]: { ackedBy, note, resolved } }
 * mediflow_dismissed_anomalies: Array of unique anomaly IDs dismissed by user
 * mediflow_lead_days_{id}  : Custom supplier lead days per medicine
 * mediflow_dispensing_log  : Local cache of recent dispensing events
 */

export const getStorageItem = (key, defaultValue) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error reading from localStorage key "${key}":`, error);
    return defaultValue;
  }
};

export const setStorageItem = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error writing to localStorage key "${key}":`, error);
  }
};

export const removeStorageItem = (key) => {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error(`Error removing localStorage key "${key}":`, error);
  }
};
