import React, { useState } from 'react';
import { UserFormProps } from './UserForm.types';
import { userFormStyles } from './UserForm.styles';
import Alert from '@/components/common/Alert';
import { Button, Input } from '@/components/ui';

import Checkbox from '@/components/ui/Checkbox';
import Select from '@/components/ui/Select';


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
          <label htmlFor="name" className={userFormStyles.label}>
            Name
          </label>
          <Input
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className={userFormStyles.input}
          />
        </div>

        <div className={userFormStyles.formGroup}>
          <label htmlFor="email" className={userFormStyles.label}>
            Email
          </label>
          <Input
            id="email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            required
            className={userFormStyles.input}
          />
        </div>

        <div className={userFormStyles.formGroup}>
          <label htmlFor="role" className={userFormStyles.label}>
            Role
          </label>
          <Select
            options={[
              { value: 'user', label: 'User' },
              { value: 'admin', label: 'Admin' }
            ]}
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

        <div className={userFormStyles.buttonGroup}>
          <Button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className={userFormStyles.cancelButton}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isLoading}
            className={userFormStyles.submitButton}
          >
            {isLoading ? 'Saving...' : user ? 'Update' : 'Create'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default UserForm;