import { appRoutes, notFoundRoute, type AppRoute, type RouteParams } from "@/routes/route-config";
import { usePathname } from "@/hooks/use-pathname";

function normalize(pathname: string) {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.slice(0, -1);
  }

  return pathname || "/";
}

function matchPath(pattern: string, pathname: string) {
  const normalizedPattern = normalize(pattern);
  const normalizedPathname = normalize(pathname);

  if (normalizedPattern === normalizedPathname) {
    return { matched: true, params: {} as RouteParams };
  }

  const patternSegments = normalizedPattern.split("/").filter(Boolean);
  const pathnameSegments = normalizedPathname.split("/").filter(Boolean);

  if (patternSegments.length !== pathnameSegments.length) {
    return { matched: false, params: {} as RouteParams };
  }

  const params: RouteParams = {};

  for (let index = 0; index < patternSegments.length; index += 1) {
    const patternSegment = patternSegments[index];
    const pathnameSegment = pathnameSegments[index];

    if (patternSegment.startsWith(":")) {
      params[patternSegment.slice(1)] = pathnameSegment;
      continue;
    }

    if (patternSegment !== pathnameSegment) {
      return { matched: false, params: {} as RouteParams };
    }
  }

  return { matched: true, params };
}

export type MatchedRoute = AppRoute & {
  params: RouteParams;
};

export function getMatchedRoute(pathname: string): MatchedRoute {
  const normalizedPathname = normalize(pathname);

  for (const route of appRoutes) {
    const result = matchPath(route.path, normalizedPathname);

    if (result.matched) {
      return { ...route, params: result.params };
    }
  }

  return { ...notFoundRoute, params: {} };
}

export function useCurrentRoute() {
  return getMatchedRoute(usePathname());
}

export function AppRouter() {
  const currentRoute = useCurrentRoute();
  const RouteComponent = currentRoute.element;

  return <RouteComponent params={currentRoute.params} />;
}
