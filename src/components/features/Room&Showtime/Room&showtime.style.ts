import { css } from '@emotion/css';

export const container = css`
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
`;

export const movieInfo = css`
  display: flex;
  gap: 2rem;
  margin-bottom: 2rem;
  padding: 2rem;
  background: #1a1a1c;
  border-radius: 12px;
  color: white;
`;

export const moviePoster = css`
  flex-shrink: 0;
  width: 300px;
  height: 450px;
  overflow: hidden;
  border-radius: 8px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

export const movieDetails = css`
  flex: 1;
`;

export const movieTitle = css`
  font-size: 2rem;
  font-weight: bold;
  margin-bottom: 1rem;
  color: #e53955;
`;

export const movieDescription = css`
  font-size: 1rem;
  line-height: 1.6;
  margin-bottom: 2rem;
  color: #e0e0e0;
`;

export const movieMeta = css`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
  font-size: 0.95rem;
  
  strong {
    color: #e0e0e0;
    margin-right: 0.5rem;
  }
`;

export const rating = css`
  background: #e53955;
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
  margin-right: 0.5rem;
  font-weight: bold;
`;

export const format = css`
  background: #2a2a2c;
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
  margin-right: 0.5rem;
`;

export const calendarContainer = css`
  display: flex;
  gap: 2rem;
  margin: 2rem 0;
`;

export const calendar = css`
  flex: 0 0 400px;
  .react-calendar {
    width: 100%;
    max-width: 400px;
    background: #e53955;
    border: 1px solid #2a2a2c;
    border-radius: 12px;
    padding: 1rem;
    color: white;
    
    &__navigation {
      button {
        color: white;
        font-size: 1.2rem;
        
        &:hover {
          background: #2a2a2c;
        }
        
        &:disabled {
          color: #666;
        }
      }
    }
    
    &__month-view__weekdays {
      color: #e0e0e0;
      font-weight: bold;
      text-transform: uppercase;
      font-size: 0.8rem;
    }
    
    &__tile {
      padding: 0.75rem;
      border-radius: 4px;
      color: white;
      
      &--now {
        background: #2a2a2c;
      }
      
      &--active {
        background: #e53955;
        color: white;
        
        &:hover {
          background: #ec7063;
        }
      }
      
      &:hover {
        background: #2a2a2c;
      }
      
      &:disabled {
        color: #666;
      }
    }
  }
`;

export const amenityTag = css`
  padding: 0.5rem 1rem;
  background: #3a3a3c;
  border-radius: 20px;
  color: #e0e0e0;
  font-size: 0.9rem;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.2s ease;
  cursor: pointer;

  svg {
    color: #e53955;
  }

  &:hover {
    background: #4a4a4c;
    transform: translateY(-1px);
  }
`;

export const showtimeSection = css`
  flex: 1;
  background: #1a1a1c;
  border-radius: 12px;
  padding: 1.5rem;
  color: white;

  h2 {
    font-size: 1.5rem;
    margin-bottom: 1.5rem;
    color: #e53955;
  }
`;

export const theaterInfo = css`
  margin-bottom: 1.5rem;
  padding: 1.5rem;
  background: #2a2a2c;
  border-radius: 8px;
  border-left: 4px solid #e53955;

  h3 {
    font-size: 1.3rem;
    color: #e0e0e0;
    margin-bottom: 0.75rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;

    &:before {
      content: '';
      display: inline-block;
      width: 8px;
      height: 8px;
      background: #e53955;
      border-radius: 50%;
    }
  }

  p {
    color: #999;
    font-size: 0.95rem;
    line-height: 1.5;
    padding-left: 1rem;
    border-left: 2px solid #3a3a3c;
  }
`;

export const theaterAmenities = css`
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #3a3a3c;

  span {
    padding: 0.5rem 1rem;
    background: #3a3a3c;
    border-radius: 20px;
    color: #e0e0e0;
    font-size: 0.9rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;

    &:before {
      content: '✓';
      color: #e53955;
      font-weight: bold;
    }

    &:hover {
      background: #4a4a4c;
    }
  }
`;

export const showtimeGrid = css`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 1rem;
`;

export const showtimeCard = css`
  padding: 1rem;
  border: 1px solid #2a2a2c;
  border-radius: 8px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
  background: #2a2a2c;
  
  &:hover {
    background: #3a3a3c;
    transform: translateY(-2px);
  }
  
  &.selected {
    background: #e53955;
    border-color: #ec7063;
  }
`;

export const time = css`
  margin-bottom: 0.5rem;
  color: #e0e0e0;

  > div:first-of-type {
    font-size: 1.1rem;
    font-weight: bold;
    margin-bottom: 0.25rem;
  }
`;

export const duration = css`
  font-size: 0.9rem;
  color: #999;
`;

export const room = css`
  color: #999;
  margin-bottom: 0.5rem;
`;

export const seatInfo = css`
  font-size: 0.9rem;
  color: #e53955;
  font-weight: bold;
  padding: 0.25rem 0.5rem;
  background: rgba(229, 57, 85, 0.1);
  border-radius: 4px;
  display: inline-block;
`;

export const version = css`
  font-size: 0.85rem;
  color: #e53955;
  background: rgba(229, 57, 85, 0.1);
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  margin-top: 0.5rem;
  display: inline-block;
`;