import React, { useState } from 'react';
import { UserFormProps } from './UserForm.types';
import { userFormStyles } from './UserForm.styles';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Checkbox } from '@/components/ui/Checkbox';
import { Alert } from '@/components/ui/Alert';

const UserForm: React.FC<UserFormProps> = ({
  user,
  onSubmit,
  onCancel,
  isLoading,
  error
}) => {
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    role: user?.role || 'user',
    isActive: user?.isActive ?? true
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className={userFormStyles.container}>
      <div className={userFormStyles.header}>
        <h2 className={userFormStyles.title}>
          {user ? 'Edit User' : 'Add New User'}
        </h2>
      </div>

      {error && (
        <Alert variant="error" message={error} className="mb-4" />
      )}

      <form onSubmit={handleSubmit} className={userFormStyles.form}>
        <div className={userFormStyles.formGroup}>
          <div>
            <label htmlFor="name" className={userFormStyles.label}>
              Name
            </label>
            <Input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className={userFormStyles.input}
            />
          </div>

          <div>
            <label htmlFor="email" className={userFormStyles.label}>
              Email
            </label>
            <Input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className={userFormStyles.input}
            />
          </div>
        </div>

        <div className={userFormStyles.formGroup}>
          <div>
            <label htmlFor="role" className={userFormStyles.label}>
              Role
            </label>
            <Select
              id="role"
              name="role"
              value={formData.role}
              onChange={handleChange}
              className={userFormStyles.select}
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </Select>
          </div>

          <div className={userFormStyles.checkboxGroup}>
            <Checkbox
              id="isActive"
              name="isActive"
              checked={formData.isActive}
              onChange={handleChange}
              className={userFormStyles.checkbox}
            />
            <label htmlFor="isActive" className={userFormStyles.checkboxLabel}>
              Active
            </label>
          </div>
        </div>

        <div className={userFormStyles.actions}>
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            className={userFormStyles.cancelButton}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isLoading}
            className={userFormStyles.submitButton}
          >
            {user ? 'Update' : 'Create'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default UserForm; 