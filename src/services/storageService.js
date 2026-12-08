const STORAGE_KEY_PREFIX = 'apexlab_v1_';

const DEFAULTS = {
  introCompleted: false,
  skipIntroAlways: false,
  soundEnabled: true,
  reducedMotion: false,
  userProfile: {
    nickname: 'ApexDriver_01',
    bio: 'Formula 1 Aerodynamics & Strategy Enthusiast',
    level: 1,
    avatarTheme: 'redbull'
  },
  savedCars: [
    {
      id: 'car_rb_preset_01',
      name: 'Red Bull RB26 Aero-Spec',
      presetId: 'redbull',
      bodyColor: '#10223d',
      noseColor: '#10223d',
      frontWingColor: '#ea1d2d',
      rearWingColor: '#ea1d2d',
      sidepodsColor: '#0a172a',
      engineCoverColor: '#10223d',
      haloColor: '#ea1d2d',
      floorColor: '#0d0d0f',
      wheelRimColor: '#fcd800',
      brakeColor: '#ea1d2d',
      accentColor: '#fcd800',
      paintFinish: 'matte',
      stripeStyle: 'bull-horns',
      driverNumber: 1,
      customName: 'APX-RB26',
      aeroConfig: {
        wingAngle: 'high',
        sidepodStyle: 'undercut',
        wheelStyle: 'aero-covers',
        floorVenturi: 'ground-effect-max'
      },
      createdAt: '2026-03-01T10:00:00Z',
      isFavorite: true
    },
  ],
  favouriteDrivers: ['verstappen', 'norris', 'leclerc'],
  favouriteCircuits: ['silverstone', 'spa', 'monza'],
  predictions: {
    'round-1-sakhir': {
      roundId: 'round-1-sakhir',
      winnerId: 'verstappen',
      secondId: 'norris',
      thirdId: 'leclerc',
      poleSitterId: 'verstappen',
      fastestLapId: 'norris',
      submittedAt: '2026-02-28T18:00:00Z'
    },
    'round-2-jeddah': {
      roundId: 'round-2-jeddah',
      winnerId: 'norris',
      secondId: 'piastri',
      thirdId: 'verstappen',
      poleSitterId: 'norris',
      fastestLapId: 'piastri',
      submittedAt: '2026-03-07T14:30:00Z'
    }
  },
  unlockedAchievements: ['first_custom_car', 'first_prediction', 'first_correct_winner'],
  quizScores: {
    'sakhir': 100,
    'jeddah': 100
  },
  exploredCircuits: ['sakhir', 'jeddah', 'melbourne', 'monaco', 'silverstone', 'spa', 'monza']
};

export const storageService = {
  get(key, fallback = null) {
    try {
      const fullKey = STORAGE_KEY_PREFIX + key;
      const item = localStorage.getItem(fullKey);
      if (item === null) {
        return fallback !== null ? fallback : DEFAULTS[key] ?? null;
      }
      return JSON.parse(item);
    } catch (err) {
      console.warn(`[ApexLab Storage] Error reading ${key}:`, err);
      return fallback !== null ? fallback : DEFAULTS[key] ?? null;
    }
  },

  set(key, value) {
    try {
      const fullKey = STORAGE_KEY_PREFIX + key;
      localStorage.setItem(fullKey, JSON.stringify(value));
      return true;
    } catch (err) {
      console.error(`[ApexLab Storage] Error writing ${key}:`, err);
      return false;
    }
  },

  // Cars
  getSavedCars() {
    return this.get('savedCars', DEFAULTS.savedCars);
  },
  saveCar(carData) {
    const cars = this.getSavedCars();
    const existingIndex = cars.findIndex(c => c.id === carData.id);
    let updated;
    if (existingIndex >= 0) {
      updated = [...cars];
      updated[existingIndex] = { ...carData, updatedAt: new Date().toISOString() };
    } else {
      updated = [
        {
          ...carData,
          id: carData.id || `car_${Date.now()}`,
          createdAt: new Date().toISOString()
        },
        ...cars
      ];
    }
    this.set('savedCars', updated);
    return updated;
  },
  deleteCar(carId) {
    const cars = this.getSavedCars();
    const filtered = cars.filter(c => c.id !== carId);
    this.set('savedCars', filtered);
    return filtered;
  },
  duplicateCar(carId) {
    const cars = this.getSavedCars();
    const target = cars.find(c => c.id === carId);
    if (!target) return cars;
    const duplicated = {
      ...target,
      id: `car_${Date.now()}`,
      name: `${target.name} (Copy)`,
      createdAt: new Date().toISOString()
    };
    const updated = [duplicated, ...cars];
    this.set('savedCars', updated);
    return updated;
  },

  // Favourites
  toggleFavouriteDriver(driverId) {
    const favs = this.get('favouriteDrivers', DEFAULTS.favouriteDrivers);
    const updated = favs.includes(driverId) ? favs.filter(id => id !== driverId) : [...favs, driverId];
    this.set('favouriteDrivers', updated);
    return updated;
  },
  toggleFavouriteCircuit(circuitId) {
    const favs = this.get('favouriteCircuits', DEFAULTS.favouriteCircuits);
    const updated = favs.includes(circuitId) ? favs.filter(id => id !== circuitId) : [...favs, circuitId];
    this.set('favouriteCircuits', updated);
    return updated;
  },

  // Predictions
  getPredictions() {
    return this.get('predictions', DEFAULTS.predictions);
  },
  savePrediction(roundId, predictionData) {
    const all = this.getPredictions();
    all[roundId] = {
      ...predictionData,
      roundId,
      submittedAt: new Date().toISOString()
    };
    this.set('predictions', all);
    return all;
  },

  // Achievements
  getUnlockedAchievements() {
    const list = this.get('unlockedAchievements', DEFAULTS.unlockedAchievements);
    if (!Array.isArray(list)) return DEFAULTS.unlockedAchievements;
    return list.filter(id => id !== 'first_helmet');
  },
  unlockAchievement(achievementId) {
    if (achievementId === 'first_helmet') {
      return { newlyUnlocked: false, list: this.getUnlockedAchievements() };
    }
    const list = this.getUnlockedAchievements();
    if (!list.includes(achievementId)) {
      const updated = [...list, achievementId];
      this.set('unlockedAchievements', updated);
      return { newlyUnlocked: true, list: updated };
    }
    return { newlyUnlocked: false, list };
  },

  // Quizzes & exploration
  saveQuizScore(circuitId, score) {
    const scores = this.get('quizScores', DEFAULTS.quizScores);
    scores[circuitId] = Math.max(score, scores[circuitId] || 0);
    this.set('quizScores', scores);
    return scores;
  },
  markCircuitExplored(circuitId) {
    const explored = this.get('exploredCircuits', DEFAULTS.exploredCircuits);
    if (!explored.includes(circuitId)) {
      const updated = [...explored, circuitId];
      this.set('exploredCircuits', updated);
      return updated;
    }
    return explored;
  },

  // Safe migration for removed Helmet Lab keys without touching preserved user data
  migrateLegacyData() {
    try {
      if (typeof localStorage === 'undefined') return;
      localStorage.removeItem(STORAGE_KEY_PREFIX + 'savedHelmets');
      const rawAchievements = localStorage.getItem(STORAGE_KEY_PREFIX + 'unlockedAchievements');
      if (rawAchievements !== null) {
        const parsed = JSON.parse(rawAchievements);
        if (Array.isArray(parsed) && parsed.includes('first_helmet')) {
          this.set('unlockedAchievements', parsed.filter(id => id !== 'first_helmet'));
        }
      }
    } catch (err) {
      console.warn('[ApexLab Storage] Legacy migration warning:', err);
    }
  },

  // Backup & Restore
  exportAllData() {
    const data = {};
    for (const key of Object.keys(DEFAULTS)) {
      data[key] = key === 'unlockedAchievements'
        ? this.getUnlockedAchievements()
        : this.get(key);
    }
    data.exportedAt = new Date().toISOString();
    data.version = '1.0';
    return JSON.stringify(data, null, 2);
  },
  importAllData(jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      if (typeof parsed !== 'object' || !parsed) throw new Error('Invalid JSON');
      for (const key of Object.keys(DEFAULTS)) {
        if (parsed[key] !== undefined) {
          const val = key === 'unlockedAchievements' && Array.isArray(parsed[key])
            ? parsed[key].filter(id => id !== 'first_helmet')
            : parsed[key];
          this.set(key, val);
        }
      }
      this.migrateLegacyData();
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },
  resetToDefaults() {
    this.migrateLegacyData();
    for (const key of Object.keys(DEFAULTS)) {
      this.set(key, DEFAULTS[key]);
    }
  }
};

storageService.migrateLegacyData();
