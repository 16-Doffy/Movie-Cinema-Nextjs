import { useState, useCallback, useEffect, useRef } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";

export interface URLStateConfig {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: string;
  [key: string]: any;
}

export function useURLState<T extends URLStateConfig>(
  initialState: T,
  config?: {
    persistKeys?: (keyof T)[];
    defaultValues?: Partial<T>;
  }
) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const isInitialized = useRef(false);
  const lastStateRef = useRef<T | undefined>(undefined);

  // Parse URL parameters into state
  const parseURLParams = useCallback(() => {
    const urlState: Record<string, any> = {};
    
    // Parse URL parameters
    for (const [key, value] of searchParams.entries()) {
      if (key in initialState) {
        // Handle different data types
        if (typeof initialState[key] === "number") {
          const parsed = parseInt(value);
          if (!isNaN(parsed)) {
            urlState[key] = parsed;
          }
        } else if (typeof initialState[key] === "boolean") {
          urlState[key] = value === "true";
        } else {
          urlState[key] = value;
        }
      }
    }

    return {
      ...initialState,
      ...urlState,
    } as T;
  }, [searchParams, initialState]);

  // Initialize state from URL parameters
  const [state, setState] = useState<T>(parseURLParams);

  // Update state when URL parameters change (e.g., browser back/forward)
  useEffect(() => {
    if (isInitialized.current) {
      const newState = parseURLParams();
      setState(newState);
    } else {
      isInitialized.current = true;
    }
  }, [searchParams]);

  // Update URL when state changes
  const updateURL = useCallback((newState: T) => {
    // Prevent infinite loop by checking if state actually changed
    if (JSON.stringify(lastStateRef.current) === JSON.stringify(newState)) {
      return;
    }
    
    lastStateRef.current = newState;
    const params = new URLSearchParams();
    const persistKeys = config?.persistKeys || Object.keys(initialState) as (keyof T)[];
    
    for (const key of persistKeys) {
      const value = newState[key];
      if (value !== undefined && value !== null && value !== "") {
        // Only add to URL if it's different from default
        const defaultValue = config?.defaultValues?.[key] ?? initialState[key];
        if (value !== defaultValue) {
          params.set(key as string, String(value));
        }
      }
    }

    const newURL = params.toString() ? `${pathname}?${params.toString()}` : pathname;
    router.replace(newURL, { scroll: false });
  }, [pathname, router, initialState, config]);

  // Update URL whenever state changes (but not during initialization)
  useEffect(() => {
    if (isInitialized.current) {
      updateURL(state);
    }
  }, [state]);

  // State setter that updates both local state and URL
  const setStateWithURL = useCallback((newState: Partial<T> | ((prev: T) => T)) => {
    setState((prev) => {
      const updated = typeof newState === "function" ? newState(prev) : { ...prev, ...newState };
      return updated;
    });
  }, []);

  return {
    state,
    setState: setStateWithURL,
    updateURL,
  };
}
