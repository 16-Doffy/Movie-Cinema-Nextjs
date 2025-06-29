import React, { useState } from 'react';
import { UserProfileProps } from './UserProfile.types';
import { userProfileStyles } from './UserProfile.styles';


import Alert from '@/components/ui/Alert';
import Avatar from '@/components/ui/Avatar';
import { Button, Input } from '@/components/ui';
import Checkbox from '@/components/ui/Checkbox';
import { Select } from '@/components/ui/Select';


const UserProfile: React.FC<UserProfileProps> = ({
  user,
  onUpdate,
  isLoading,
  error
}) => {
  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive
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
    onUpdate(formData);
  };

  return (
    <div className={userProfileStyles.container}>
      <div className={userProfileStyles.header}>
        <h2 className={userProfileStyles.title}>Profile</h2>
      </div>

      <div className={userProfileStyles.content}>
        <div className={userProfileStyles.avatar.container}>
          <Avatar
            src={user.avatar}
            alt={user.name}
            className={userProfileStyles.avatar.image}
          />
          <div className={userProfileStyles.avatar.info}>
            <h3 className={userProfileStyles.avatar.name}>{user.name}</h3>
            <p className={userProfileStyles.avatar.email}>{user.email}</p>
          </div>
        </div>

        {error && (
          <Alert variant="error" message={error} className="mt-4" />
        )}

        <form onSubmit={handleSubmit} className={userProfileStyles.form}>
          <div className={userProfileStyles.formGroup}>
            <div>
              <label htmlFor="name" className={userProfileStyles.label}>
                Name
              </label>
              <Input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className={userProfileStyles.input}
              />
            </div>

            <div>
              <label htmlFor="email" className={userProfileStyles.label}>
                Email
              </label>
              <Input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className={userProfileStyles.input}
              />
            </div>
          </div>

          <div className={userProfileStyles.formGroup}>
            <div>
              <label htmlFor="role" className={userProfileStyles.label}>
                Role
              </label>
              <Select
                id="role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                className={userProfileStyles.select}
                options={[
                  { value: 'user', label: 'User' },
                  { value: 'admin', label: 'Admin' }
                ]}
              />
            </div>

            <div className={userProfileStyles.checkboxGroup}>
              <Checkbox
                id="isActive"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
                className={userProfileStyles.checkbox}
              />
              <label htmlFor="isActive" className={userProfileStyles.checkboxLabel}>
                Active
              </label>
            </div>
          </div>

          <div className={userProfileStyles.actions}>
            <Button
              type="submit"
              variant="default"
              className={userProfileStyles.submitButton}
            >
              Update Profile
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserProfile; 