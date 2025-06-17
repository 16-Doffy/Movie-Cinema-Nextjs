export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'user' | 'admin';
}

export interface HeaderProps {
  /**
   * Current user data
   */
  user?: User;
  
  /**
   * Whether the user is authenticated
   */
  isAuthenticated: boolean;
  
  /**
   * Callback when user clicks logout
   */
  onLogout?: () => void;
  
  /**
   * Callback when user clicks profile
   */
  onProfileClick?: () => void;
  
  /**
   * Callback when user clicks login
   */
  onLoginClick?: () => void;
  
  /**
   * Callback when user clicks register
   */
  onRegisterClick?: () => void;
} 