function extractPathnameSegments(path) {
  const splitUrl = path.split("/");
  return {
    resource: splitUrl[1] || null,
    id: splitUrl[2] || null,
    verb: splitUrl[3] || null,
  };
}

function constructRouteFromSegments(pathSegments) {
  let pattern = "";
  if (pathSegments.resource) {
    pattern += `/${pathSegments.resource}`;
  }
  if (pathSegments.id) {
    pattern += "/:id";
  }
  if (pathSegments.verb) {
    pattern += `/${pathSegments.verb}`;
  }
  return pattern || "/";
}

export function getActivePathname() {
  const hash = location.hash.replace(/^#/, "");
  return hash.startsWith("/") ? hash : `/${hash}` || "/";
}

export function getActiveRoute() {
  const pathname = getActivePathname();
  const urlSegments = extractPathnameSegments(pathname);
  return constructRouteFromSegments(urlSegments);
}

export function parseActiveUrlParams() {
  const pathname = getActivePathname();
  return extractPathnameSegments(pathname);
}
