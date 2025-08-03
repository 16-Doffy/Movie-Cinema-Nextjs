import { css } from "@emotion/css";

const styles = {
  overlay: css`
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    backdrop-filter: blur(10px);
  `,

  ticketCard: css`
    background: linear-gradient(135deg, #2c1810, #1a0f08);
    border-radius: 20px;
    padding: 24px;
    width: 90%;
    max-width: 500px;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 25px 50px rgba(0, 0, 0, 0.5);
    color: white;
    position: relative;
  `,

  closeButton: css`
    position: absolute;
    top: 16px;
    right: 16px;
    background: none;
    border: none;
    color: white;
    font-size: 24px;
    cursor: pointer;
    padding: 0;
    width: 30px;
    height: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    transition: background-color 0.2s;
    z-index: 10;

    &:hover {
      background-color: rgba(255, 255, 255, 0.1);
    }
  `,

  movieSection: css`
    display: flex;
    gap: 16px;
    margin-bottom: 16px;
  `,

  posterContainer: css`
    flex-shrink: 0;
  `,

  moviePoster: css`
    width: 80px;
    height: 120px;
    border-radius: 12px;
    object-fit: cover;
    border: 2px solid rgba(255, 255, 255, 0.1);
  `,

  movieInfo: css`
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
  `,

  movieTitle: css`
    font-size: 20px;
    font-weight: 700;
    margin: 0 0 8px 0;
    color: white;
    line-height: 1.2;
  `,

  movieDetails: css`
    display: flex;
    flex-direction: column;
    gap: 4px;
  `,

  duration: css`
    font-size: 14px;
    color: rgba(255, 255, 255, 0.8);
    font-weight: 500;
  `,

  genre: css`
    font-size: 14px;
    color: rgba(255, 255, 255, 0.8);
    font-weight: 500;
  `,

  cinemaInfo: css`
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 20px;
    padding: 12px 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  `,

  locationIcon: css`
    font-size: 16px;
  `,

  cinemaName: css`
    font-size: 14px;
    color: rgba(255, 255, 255, 0.9);
    font-weight: 500;
  `,

  selectionSection: css`
    margin-bottom: 20px;
  `,

  dateSection: css`
    margin-bottom: 16px;
  `,

  timeSection: css`
    margin-bottom: 16px;
  `,

  sectionHeader: css`
    margin-bottom: 8px;
  `,

  sectionLabel: css`
    font-size: 12px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.8);
    letter-spacing: 1px;
    text-transform: uppercase;
  `,

  dateGrid: css`
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  `,

  dateButton: css`
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 8px;
    padding: 8px 12px;
    color: white;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
    text-align: center;
    min-width: 60px;

    &:hover {
      background: rgba(255, 255, 255, 0.15);
      border-color: rgba(255, 255, 255, 0.3);
    }
  `,

  timeGrid: css`
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  `,

  timeButton: css`
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 8px;
    padding: 8px 12px;
    color: white;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
    text-align: center;
    min-width: 60px;

    &:hover {
      background: rgba(255, 255, 255, 0.15);
      border-color: rgba(255, 255, 255, 0.3);
    }
  `,

  active: css`
    background: rgba(255, 255, 255, 0.2) !important;
    border-color: rgba(255, 255, 255, 0.4) !important;
    box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.1) !important;
  `,

  loading: css`
    text-align: center;
    color: rgba(255, 255, 255, 0.7);
    padding: 20px;
    font-size: 14px;
  `,

  noData: css`
    text-align: center;
    color: rgba(255, 255, 255, 0.6);
    padding: 20px;
    font-size: 14px;
    font-style: italic;
  `,

  ticketDetails: css`
    margin-bottom: 20px;
  `,

  detailRow: css`
    display: flex;
    justify-content: space-between;
    margin-bottom: 12px;
  `,

  detailItem: css`
    display: flex;
    flex-direction: column;
    align-items: center;
    flex: 1;
  `,

  detailLabel: css`
    font-size: 10px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.6);
    letter-spacing: 1px;
    text-transform: uppercase;
    margin-bottom: 4px;
  `,

  detailValue: css`
    font-size: 14px;
    font-weight: 600;
    color: white;
  `,

  dottedLine: css`
    height: 1px;
    background: repeating-linear-gradient(
      to right,
      rgba(255, 255, 255, 0.3) 0px,
      rgba(255, 255, 255, 0.3) 4px,
      transparent 4px,
      transparent 8px
    );
    margin: 20px 0;
  `,

  bookingButton: css`
    width: 100%;
    background: linear-gradient(135deg, #4CAF50, #45a049);
    border: none;
    border-radius: 12px;
    padding: 16px;
    color: white;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    box-shadow: 0 4px 15px rgba(76, 175, 80, 0.3);

    &:hover:not(:disabled) {
      background: linear-gradient(135deg, #45a049, #4CAF50);
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(76, 175, 80, 0.4);
    }

    &:disabled {
      background: rgba(255, 255, 255, 0.1);
      color: rgba(255, 255, 255, 0.5);
      cursor: not-allowed;
      box-shadow: none;
    }
  `
};

export default styles;