import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { LoginFormProps, LoginFormData } from './LoginForm.types';
import { formStyles } from './LoginForm.styles';
import Input from '@/components/common/Input';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional()
});

const LoginForm: React.FC<LoginFormProps> = ({
  onSubmit,
  isLoading = false,
  initialData,
  error
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: initialData
  });

  return (
    <div className={formStyles.container}>
      <form onSubmit={handleSubmit(onSubmit)} className={formStyles.form}>
        <div className={formStyles.field}>
          <Input
            label="Email"
            type="email"
            {...register('email')}
            error={errors.email?.message}
            disabled={isLoading}
          />
        </div>

        <div className={formStyles.field}>
          <Input
            label="Password"
            type="password"
            {...register('password')}
            error={errors.password?.message}
            disabled={isLoading}
          />
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            {...register('rememberMe')}
            className={formStyles.checkbox}
            disabled={isLoading}
          />
          <label className={formStyles.checkboxLabel}>Remember me</label>
        </div>

        {error && <p className={formStyles.error}>{error}</p>}

        <button
          type="submit"
          className={`${formStyles.button} ${isLoading ? formStyles.loading : ''}`}
          disabled={isLoading}
        >
          {isLoading ? 'Signing in...' : 'Sign in'}
        </button>

        <div className={formStyles.links}>
          <Link href="/forgot-password" className={formStyles.link}>
            Forgot password?
          </Link>
          <Link href="/register" className={formStyles.link}>
            Create account
          </Link>
        </div>
      </form>
    </div>
  );
};

export default LoginForm; 