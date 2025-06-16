export interface RegisterFormData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  agreeToTerms: boolean;
}

export interface RegisterFormProps {
  /**
   * Callback when form is submitted
   */
  onSubmit: (data: RegisterFormData) => void;
  
  /**
   * Whether the form is in loading state
   */
  isLoading?: boolean;
  
  /**
   * Initial form data
   */
  initialData?: Partial<RegisterFormData>;
  
  /**
   * Error message to display
   */
  error?: string;
} 