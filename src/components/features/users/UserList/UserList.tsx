import React from 'react';
import { UserListProps } from './UserList.types';
import { userListStyles } from './UserList.styles';
import { Spinner } from '@/components/ui/Spinner';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { PencilIcon, TrashIcon } from '@heroicons/react/24/outline';

const UserList: React.FC<UserListProps> = ({
  users,
  onEdit,
  onDelete,
  onStatusChange,
  isLoading,
  error
}) => {
  if (isLoading) {
    return (
      <div className={userListStyles.loading}>
        <Spinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className={userListStyles.error}>
        <Alert variant="error" message={error} />
      </div>
    );
  }

  if (!users.length) {
    return (
      <div className={userListStyles.empty}>
        <p>No users found</p>
      </div>
    );
  }

  return (
    <div className={userListStyles.container}>
      <div className={userListStyles.header}>
        <h2 className={userListStyles.title}>Users</h2>
      </div>
      <div className="overflow-x-auto">
        <table className={userListStyles.table}>
          <thead className={userListStyles.tableHeader}>
            <tr>
              <th className={userListStyles.tableHeaderCell}>Name</th>
              <th className={userListStyles.tableHeaderCell}>Email</th>
              <th className={userListStyles.tableHeaderCell}>Role</th>
              <th className={userListStyles.tableHeaderCell}>Status</th>
              <th className={userListStyles.tableHeaderCell}>Actions</th>
            </tr>
          </thead>
          <tbody className={userListStyles.tableBody}>
            {users.map((user) => (
              <tr key={user.id} className={userListStyles.tableRow}>
                <td className={userListStyles.tableCell}>{user.name}</td>
                <td className={userListStyles.tableCell}>{user.email}</td>
                <td className={userListStyles.tableCell}>{user.role}</td>
                <td className={userListStyles.tableCell}>
                  <span
                    className={
                      user.isActive
                        ? userListStyles.status.active
                        : userListStyles.status.inactive
                    }
                  >
                    {user.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className={userListStyles.tableCell}>
                  <div className={userListStyles.actions}>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEdit(user)}
                      className={userListStyles.actionButton}
                    >
                      <PencilIcon className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDelete(user.id)}
                      className={userListStyles.actionButton}
                    >
                      <TrashIcon className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onStatusChange(user.id, !user.isActive)}
                      className={userListStyles.actionButton}
                    >
                      {user.isActive ? 'Deactivate' : 'Activate'}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserList; 