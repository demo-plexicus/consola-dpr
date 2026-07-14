import { useEffect, useState } from "react";

function readPathname() {
  return window.location.pathname || "/";
}

export function navigate(pathname: string, options?: { replace?: boolean }) {
  const currentPathname = readPathname();

  if (currentPathname === pathname) {
    return;
  }

  if (options?.replace) {
    window.history.replaceState({}, "", pathname);
  } else {
    window.history.pushState({}, "", pathname);
  }

  window.dispatchEvent(new PopStateEvent("popstate"));
}

export function usePathname() {
  const [pathname, setPathname] = useState(readPathname);

  useEffect(() => {
    const handlePopState = () => setPathname(readPathname());
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  return pathname;
}
