export interface LoginFormData {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface LoginFormProps {
  /**
   * Callback when form is submitted
   */
  onSubmit: (data: LoginFormData) => void;
  
  /**
   * Whether the form is in loading state
   */
  isLoading?: boolean;
  
  /**
   * Initial form data
   */
  initialData?: Partial<LoginFormData>;
  
  /**
   * Error message to display
   */
  error?: string;
} 