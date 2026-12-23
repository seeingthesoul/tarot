(function (global) {
  'use strict';

  const AT = (global.AstralTarot = global.AstralTarot || {});

  const HISTORY_KEY = 'astral_tarot_history_v1';
  const SETTINGS_KEY = 'astral_tarot_settings_v1';

  const DEFAULT_SETTINGS = {
    theme: 'parchment',
    includeReversed: true,
    soundEnabled: true,
    aiProvider: 'gemini',
    aiApiKey: '',
    aiEndpoint: 'https://api.openai.com/v1/chat/completions',
    aiModel: 'gemini-2.5-flash'
  };

  function safeParse(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  AT.Storage = {
    getSettings: function () {
      const saved = safeParse(localStorage.getItem(SETTINGS_KEY), {});
      return Object.assign({}, DEFAULT_SETTINGS, saved);
    },

    saveSettings: function (partial) {
      const next = Object.assign({}, this.getSettings(), partial);
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      } catch (e) {
        // Ignore storage quota errors
      }
      return next;
    },

    getHistory: function () {
      const list = safeParse(localStorage.getItem(HISTORY_KEY), []);
      return Array.isArray(list) ? list : [];
    },

    saveReading: function (reading) {
      const list = this.getHistory();
      const idx = list.findIndex(function (item) {
        return item.id === reading.id;
      });
      if (idx >= 0) {
        list[idx] = reading;
      } else {
        list.unshift(reading);
      }
      const trimmed = list.slice(0, 40);
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed));
      } catch (e) {
        // Ignore storage errors
      }
      return trimmed;
    },

    updateNote: function (readingId, noteText) {
      const list = this.getHistory();
      const target = list.find(function (item) {
        return item.id === readingId;
      });
      if (target) {
        target.userNote = noteText;
        target.noteUpdatedAt = Date.now();
        try {
          localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
        } catch (e) {
          // Ignore
        }
      }
      return target;
    },

    deleteReading: function (readingId) {
      const list = this.getHistory().filter(function (item) {
        return item.id !== readingId;
      });
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
      } catch (e) {
        // Ignore
      }
      return list;
    },

    clearHistory: function () {
      try {
        localStorage.removeItem(HISTORY_KEY);
      } catch (e) {
        // Ignore
      }
      return [];
    }
  };
})(window);
