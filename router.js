
/* MIZAN NOVA - Navigation Router */

const VALID_ROUTES = [
  "home",
  "accounting-cycle",
  "knowledge",
  "saved-problems",
  "application-guide",
  "special-room"
];

let currentRoute = "home";

const routeListeners = new Set();

export function getCurrentRoute() {
  return currentRoute;
}

export function navigateTo(route) {
  if (!VALID_ROUTES.includes(route)) {
    console.warn("Unknown application route:", route);
    return false;
  }

  if (currentRoute === route) return true;

  const previousRoute = currentRoute;
  currentRoute = route;

  window.dispatchEvent(
    new CustomEvent("mizan:route-change", {
      detail: {
        previousRoute,
        currentRoute
      }
    })
  );

  routeListeners.forEach((listener) => {
    listener(currentRoute, previousRoute);
  });

  return true;
}

export function goHome() {
  return navigateTo("home");
}

export function onRouteChange(listener) {
  if (typeof listener !== "function") {
    throw new TypeError("Route listener must be a function.");
  }

  routeListeners.add(listener);

  return () => {
    routeListeners.delete(listener);
  };
}

export function getAvailableRoutes() {
  return [...VALID_ROUTES];
}
