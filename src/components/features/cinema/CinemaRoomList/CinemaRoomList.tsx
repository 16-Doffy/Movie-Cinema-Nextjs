import React from 'react';
import { CinemaRoomListProps, CinemaRoom } from './CinemaRoomList.types';
import { cinemaRoomListStyles } from './CinemaRoomList.styles';
import { Button } from '@/components/ui';
import Spinner from '@/components/ui/Spinner';
import Alert from '@/components/ui/Alert';

const CinemaRoomList: React.FC<CinemaRoomListProps> = ({
  rooms,
  onEdit,
  onDelete,
  isLoading,
  error
}) => {
  if (isLoading) {
    return (
      <div className={cinemaRoomListStyles.loading}>
        <Spinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className={cinemaRoomListStyles.error}>
        <Alert variant="error" message={error} />
      </div>
    );
  }

  if (!rooms.length) {
    return (
      <div className={cinemaRoomListStyles.empty}>
        <p>No cinema rooms found</p>
      </div>
    );
  }

  return (
    <div className={cinemaRoomListStyles.container}>
      {rooms.map((room) => (
        <div key={room.id} className={cinemaRoomListStyles.room}>
          <div className={cinemaRoomListStyles.header}>
            <h3 className={cinemaRoomListStyles.title}>{room.name}</h3>
          </div>
          <div className={cinemaRoomListStyles.content}>
            <div className={cinemaRoomListStyles.info}>
              <div className={cinemaRoomListStyles.infoItem}>
                <span className={cinemaRoomListStyles.label}>Capacity</span>
                <span className={cinemaRoomListStyles.value}>{room.capacity} seats</span>
              </div>
              <div className={cinemaRoomListStyles.infoItem}>
                <span className={cinemaRoomListStyles.label}>Layout</span>
                <span className={cinemaRoomListStyles.value}>{room.rows} rows × {room.columns} columns</span>
              </div>
            </div>
            <div className={cinemaRoomListStyles.features}>
              <div className={cinemaRoomListStyles.featureList}>
                {room.features.map((feature, index) => (
                  <span key={index} className={cinemaRoomListStyles.feature}>
                    {feature}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className={cinemaRoomListStyles.footer}>
            <span className={cinemaRoomListStyles.status[room.status]}>
              {room.status.charAt(0).toUpperCase() + room.status.slice(1)}
            </span>
            <div className={cinemaRoomListStyles.actions}>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(room)}
              >
                Edit
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => onDelete(room.id)}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default CinemaRoomList; 