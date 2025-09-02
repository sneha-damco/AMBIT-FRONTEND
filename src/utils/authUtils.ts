/**
 * Simple token validation without jwt-decode
 * You can enhance this later by installing jwt-decode for proper JWT parsing
 */

/**
 * Safely parse JWT token payload
 */
export const safelyParseJWT = (token: string): any => {
  try {
    if (!token) return null;

    // Check if token has the expected JWT structure (3 parts separated by dots)
    const tokenParts = token.split('.');
    if (tokenParts.length !== 3) {
      return null;
    }

    // Decode the payload part (second part)
    const payload = tokenParts[1];

    // Add padding if needed for base64 decoding
    const paddedPayload = payload + '='.repeat((4 - (payload.length % 4)) % 4);

    return JSON.parse(atob(paddedPayload));
  } catch (error) {
    return null;
  }
};

/**
 * Check if a token exists and has basic structure
 */
export const isTokenValid = (token: string): boolean => {
  try {
    if (!token) return false;

    // Basic check - token should exist and not be empty
    return token.length > 0;

    // TODO: Add proper JWT validation when jwt-decode is installed
    // const decoded = jwtDecode<TokenPayload>(token);
    // const currentTime = Date.now() / 1000;
    // return decoded.exp > currentTime;
  } catch (error) {
    return false;
  }
};

/**
 * Extract roles from JWT token (same logic as SidebarNavigation)
 */
export const getRolesFromToken = (token: string): number[] => {
  try {
    if (!token) return [];

    const decoded = safelyParseJWT(token);
    if (!decoded) return [];

    if (decoded?.roles) {
      if (Array.isArray(decoded.roles)) {
        return decoded.roles.map((id: any) => Number(id));
      } else if (typeof decoded.roles === 'string') {
        return decoded.roles.split(',').map((id: string) => Number(id.trim()));
      }
    }

    return [];
  } catch (error) {
    return [];
  }
};

/**
 * Check if user has required role
 */
export const hasRequiredRole = (userRoles: number[], allowedRoles: number[]): boolean => {
  return userRoles.some(role => allowedRoles.includes(role));
};

/**
 * Get authentication status from localStorage and Redux state
 */
export const getAuthStatus = (reduxUser: any) => {
  const token = localStorage.getItem('token') || reduxUser?.token;
  const isAuthenticated = token && isTokenValid(token);

  // Extract roles from token (primary method)
  const tokenRoles = getRolesFromToken(token || '');

  // Use role from Redux state as fallback
  const reduxRole = reduxUser?.role ? parseInt(reduxUser.role, 10) : null;

  // Combine roles from both sources
  const allRoles = [...tokenRoles];
  if (reduxRole && !allRoles.includes(reduxRole)) {
    allRoles.push(reduxRole);
  }

  return {
    isAuthenticated,
    token,
    userRoles: allRoles,
    userRole: allRoles.length > 0 ? allRoles[0] : null, // For backward compatibility
  };
};

/**
 * Clear authentication data
 */
export const clearAuthData = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('userId');
  localStorage.removeItem('role');
  localStorage.removeItem('username');
  // You can add other cleanup here if needed
};

/**
 * Set authentication data
 */
export const setAuthData = (token: string) => {
  localStorage.setItem('token', token);
};
