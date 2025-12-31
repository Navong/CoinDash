import { useAuth } from '@clerk/clerk-react';

/**
 * Utility hook to get Clerk session tokens for backend API authentication
 * 
 * Per Clerk docs: https://clerk.com/docs/guides/sessions/session-tokens
 * Session tokens are short-lived JWTs that refresh automatically every 60 seconds.
 * Use this hook to get tokens for authenticating requests to your backend APIs.
 * 
 * @example
 * ```tsx
 * const { getToken, isSignedIn } = useClerkToken();
 * 
 * const fetchUserData = async () => {
 *   if (!isSignedIn) return;
 *   const token = await getToken();
 *   const response = await fetch('/api/user-data', {
 *     headers: {
 *       'Authorization': `Bearer ${token}`
 *     }
 *   });
 * };
 * ```
 */
export const useClerkToken = () => {
  const { getToken, isSignedIn, isLoaded } = useAuth();

  /**
   * Gets the current session token
   * @param skipCache - If true, forces a fresh token (useful after metadata updates)
   * @returns The session token JWT string, or null if not signed in
   */
  const getSessionToken = async (skipCache: boolean = false): Promise<string | null> => {
    if (!isSignedIn || !isLoaded) {
      return null;
    }

    try {
      // Per Clerk docs: use skipCache: true to force refresh after metadata updates
      return await getToken({ skipCache });
    } catch (error) {
      console.error('Failed to get session token:', error);
      return null;
    }
  };

  /**
   * Creates an Authorization header value for API requests
   * @param skipCache - If true, forces a fresh token
   * @returns Authorization header value (e.g., "Bearer <token>"), or null if not signed in
   */
  const getAuthHeader = async (skipCache: boolean = false): Promise<string | null> => {
    const token = await getSessionToken(skipCache);
    return token ? `Bearer ${token}` : null;
  };

  return {
    getSessionToken,
    getAuthHeader,
    isSignedIn,
    isLoaded,
  };
};

/**
 * Helper function to create authenticated fetch options
 * Useful for making authenticated API calls to your backend
 * 
 * @example
 * ```tsx
 * const { createAuthHeaders } = useClerkToken();
 * const headers = await createAuthHeaders();
 * const response = await fetch('/api/data', { headers });
 * ```
 */
export const useAuthenticatedFetch = () => {
  const { getSessionToken, isSignedIn, isLoaded } = useClerkToken();

  /**
   * Creates headers object with Authorization header for authenticated requests
   * @param skipCache - If true, forces a fresh token
   * @param additionalHeaders - Any additional headers to include
   * @returns Headers object with Authorization header, or null if not signed in
   */
  const createAuthHeaders = async (
    skipCache: boolean = false,
    additionalHeaders: Record<string, string> = {}
  ): Promise<Record<string, string> | null> => {
    if (!isSignedIn || !isLoaded) {
      return null;
    }

    const token = await getSessionToken(skipCache);
    if (!token) {
      return null;
    }

    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...additionalHeaders,
    };
  };

  /**
   * Performs an authenticated fetch request
   * @param url - The URL to fetch
   * @param options - Fetch options (headers will be merged with auth headers)
   * @param skipCache - If true, forces a fresh token
   * @returns The fetch response
   */
  const authenticatedFetch = async (
    url: string,
    options: RequestInit = {},
    skipCache: boolean = false
  ): Promise<Response | null> => {
    if (!isSignedIn || !isLoaded) {
      return null;
    }

    const authHeaders = await createAuthHeaders(skipCache);
    if (!authHeaders) {
      return null;
    }

    return fetch(url, {
      ...options,
      headers: {
        ...authHeaders,
        ...(options.headers || {}),
      },
    });
  };

  return {
    createAuthHeaders,
    authenticatedFetch,
    isSignedIn,
    isLoaded,
  };
};

