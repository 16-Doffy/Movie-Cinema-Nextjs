import React, { useState } from 'react';
import { CinemaRoomFormProps, CinemaRoomFormData } from './CinemaRoomForm.types';
import { cinemaRoomFormStyles } from './CinemaRoomForm.styles';
import { Button, Input } from '@/components/ui';
import Select from '@/components/ui/Select';
import Checkbox from '@/components/ui/Checkbox';
import Alert from '@/components/ui/Alert';
import Spinner from '@/components/ui/Spinner';

const defaultFeatures = [
  '3D',
  'Dolby Atmos',
  'IMAX',
  'Wheelchair Accessible',
  'VIP Seats'
];

const CinemaRoomForm: React.FC<CinemaRoomFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isLoading,
  error
}) => {
  const [formData, setFormData] = useState<CinemaRoomFormData>(
    initialData || {
      name: '',
      capacity: 0,
      rows: 0,
      columns: 0,
      status: 'active',
      features: []
    }
  );

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value
    }));
  };

  const handleFeatureToggle = (feature: string) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter((f) => f !== feature)
        : [...prev.features, feature]
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (isLoading) {
    return (
      <div className={cinemaRoomFormStyles.loading}>
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className={cinemaRoomFormStyles.container}>
      <form onSubmit={handleSubmit} className={cinemaRoomFormStyles.form}>
        {error && (
          <Alert variant="error" message={error} className="mb-4" />
        )}

        <div className={cinemaRoomFormStyles.formGroup}>
          <label htmlFor="name" className={cinemaRoomFormStyles.label}>
            Room Name
          </label>
          <Input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className={cinemaRoomFormStyles.input}
          />
        </div>

        <div className={cinemaRoomFormStyles.formGroup}>
          <label htmlFor="capacity" className={cinemaRoomFormStyles.label}>
            Capacity
          </label>
          <Input
            type="number"
            id="capacity"
            name="capacity"
            value={formData.capacity}
            onChange={handleChange}
            required
            min="0"
            className={cinemaRoomFormStyles.input}
          />
        </div>

        <div className={cinemaRoomFormStyles.formGroup}>
          <label htmlFor="rows" className={cinemaRoomFormStyles.label}>
            Number of Rows
          </label>
          <Input
            type="number"
            id="rows"
            name="rows"
            value={formData.rows}
            onChange={handleChange}
            required
            min="0"
            className={cinemaRoomFormStyles.input}
          />
        </div>

        <div className={cinemaRoomFormStyles.formGroup}>
          <label htmlFor="columns" className={cinemaRoomFormStyles.label}>
            Number of Columns
          </label>
          <Input
            type="number"
            id="columns"
            name="columns"
            value={formData.columns}
            onChange={handleChange}
            required
            min="0"
            className={cinemaRoomFormStyles.input}
          />
        </div>

        <div className={cinemaRoomFormStyles.formGroup}>
          <label htmlFor="status" className={cinemaRoomFormStyles.label}>
            Status
          </label>
          <Select
            id="status"
            name="status"
            value={formData.status}
            onChange={handleChange}
            className={cinemaRoomFormStyles.select}
            options={[
              { value: 'active', label: 'Active' },
              { value: 'maintenance', label: 'Maintenance' },
              { value: 'inactive', label: 'Inactive' }
            ]}
          />
        </div>

        <div className={cinemaRoomFormStyles.formGroup}>
          <label className={cinemaRoomFormStyles.label}>Features</label>
          <div className="space-y-2">
            {defaultFeatures.map((feature) => (
              <div key={feature} className={cinemaRoomFormStyles.checkboxGroup}>
                <Checkbox
                  id={feature}
                  checked={formData.features.includes(feature)}
                  onChange={() => handleFeatureToggle(feature)}
                  className={cinemaRoomFormStyles.checkbox}
                />
                <label htmlFor={feature} className={cinemaRoomFormStyles.checkboxLabel}>
                  {feature}
                </label>
              </div>
            ))}
          </div>
        </div>

        <div className={cinemaRoomFormStyles.actions}>
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className={cinemaRoomFormStyles.cancelButton}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="default"
            className={cinemaRoomFormStyles.submitButton}
          >
            Save
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CinemaRoomForm; 