// Offline storage utility for mood entries
const STORAGE_KEY = 'mood_tracker_offline_entries';
const SYNC_KEY = 'mood_tracker_sync_queue';

export const saveMoodOffline = (moodEntry) => {
  try {
    const offlineEntries = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    offlineEntries.push({
      ...moodEntry,
      offline: true,
      offline_id: `offline_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(offlineEntries));
    return true;
  } catch (error) {
    console.error('Error saving mood offline:', error);
    return false;
  }
};

export const getOfflineMoods = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch (error) {
    console.error('Error getting offline moods:', error);
    return [];
  }
};

export const addToSyncQueue = (moodEntry) => {
  try {
    const syncQueue = JSON.parse(localStorage.getItem(SYNC_KEY) || '[]');
    syncQueue.push(moodEntry);
    localStorage.setItem(SYNC_KEY, JSON.stringify(syncQueue));
  } catch (error) {
    console.error('Error adding to sync queue:', error);
  }
};

export const getSyncQueue = () => {
  try {
    return JSON.parse(localStorage.getItem(SYNC_KEY) || '[]');
  } catch (error) {
    console.error('Error getting sync queue:', error);
    return [];
  }
};

export const clearSyncQueue = () => {
  try {
    localStorage.removeItem(SYNC_KEY);
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Error clearing sync queue:', error);
  }
};

export const removeOfflineMood = (offlineId) => {
  try {
    const offlineEntries = getOfflineMoods();
    const filtered = offlineEntries.filter(entry => entry.offline_id !== offlineId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error removing offline mood:', error);
  }
};

export const isOnline = () => {
  return navigator.onLine;
};

export const syncOfflineMoods = async (apiCall) => {
  if (!isOnline()) {
    return { synced: 0, failed: 0 };
  }

  const syncQueue = getSyncQueue();
  let synced = 0;
  let failed = 0;

  for (const entry of syncQueue) {
    try {
      await apiCall(entry);
      removeOfflineMood(entry.offline_id);
      synced++;
    } catch (error) {
      console.error('Error syncing entry:', error);
      failed++;
    }
  }

  if (synced > 0) {
    const remaining = getSyncQueue();
    localStorage.setItem(SYNC_KEY, JSON.stringify(remaining));
  }

  return { synced, failed };
};

