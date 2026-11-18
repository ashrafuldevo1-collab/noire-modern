"use client";

// NOIRÉ — Hash-based SPA router.
// The app is served from a single route (/) and all "pages" are views
// switched via the URL hash, e.g. #/menu, #/food/abc123, #/admin/orders.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type MouseEvent,
} from "react";

export interface RouteInfo {
  /** Full path without leading '#', e.g. "/food/abc123" */
  path: string;
  /** Path segments, e.g. ["food", "abc123"] */
  segments: string[];
  /** Query params from the hash, e.g. #/menu?category=sushi */
  query: URLSearchParams;
}

function parseHash(): RouteInfo {
  if (typeof window === "undefined") {
    return { path: "/", segments: [], query: new URLSearchParams() };
  }
  const raw = window.location.hash.replace(/^#/, "") || "/";
  const [pathPart, queryPart] = raw.split("?");
  const path = pathPart.startsWith("/") ? pathPart : `/${pathPart}`;
  return {
    path,
    segments: path.split("/").filter(Boolean),
    query: new URLSearchParams(queryPart || ""),
  };
}

interface RouterContextValue {
  route: RouteInfo;
  navigate: (to: string, opts?: { replace?: boolean }) => void;
}

const RouterContext = createContext<RouterContextValue>({
  route: { path: "/", segments: [], query: new URLSearchParams() },
  navigate: () => {},
});

export function RouterProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<RouteInfo>(() => parseHash());

  useEffect(() => {
    const onChange = () => setRoute(parseHash());
    window.addEventListener("hashchange", onChange);
    // normalize initial hash
    if (!window.location.hash) {
      window.history.replaceState(null, "", "#/");
    }
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  const navigate = useCallback((to: string, opts?: { replace?: boolean }) => {
    const target = to.startsWith("/") ? to : `/${to}`;
    const newHash = `#${target}`;
    if (window.location.hash === newHash) return;
    if (opts?.replace) {
      window.history.replaceState(null, "", newHash);
      setRoute(parseHash());
    } else {
      window.location.hash = newHash;
    }
  }, []);

  const value = useMemo(() => ({ route, navigate }), [route, navigate]);
  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter() {
  return useContext(RouterContext);
}

interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
  children: ReactNode;
}

/** Hash link that plays nicely with keyboard navigation and middle-click. */
export function Link({ to, children, onClick, ...rest }: LinkProps) {
  const { navigate } = useRouter();
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(to);
  };
  return (
    <a href={`#${to}`} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}

/** Scroll to top whenever the route path changes. */
export function useScrollTopOnNavigate() {
  const { route } = useRouter();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [route.path]);
}

const emptySubscribe = () => () => {};

/** True after hydration on the client, false during SSR (never triggers re-render loops). */
export function useMounted(): boolean {
  return useSyncExternalStore(emptySubscribe, () => true, () => false);
}
