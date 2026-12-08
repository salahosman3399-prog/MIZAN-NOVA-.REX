
/* MIZAN NOVA - Application State */

const initialState = {
  currentRoom: "home",
  currentProblem: null,
  savedProblemsCount: 0,
  isDatabaseReady: false,
  isOnline: navigator.onLine,
  isLoading: true
};

let state = { ...initialState };

const listeners = new Set();

export function getState() {
  return { ...state };
}

export function updateState(updates) {
  if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
    throw new TypeError("State updates must be an object.");
  }

  state = {
    ...state,
    ...updates
  };

  notifyListeners();

  return getState();
}

export function setStateValue(key, value) {
  return updateState({ [key]: value });
}

export function subscribeToState(listener) {
  if (typeof listener !== "function") {
    throw new TypeError("State listener must be a function.");
  }

  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

function notifyListeners() {
  const currentState = getState();

  listeners.forEach((listener) => {
    try {
      listener(currentState);
    } catch (error) {
      console.error("State listener error:", error);
    }
  });
}

export function resetState() {
  state = { ...initialState };
  notifyListeners();
  return getState();
}

window.addEventListener("online", () => {
  setStateValue("isOnline", true);
});

window.addEventListener("offline", () => {
  setStateValue("isOnline", false);
});
