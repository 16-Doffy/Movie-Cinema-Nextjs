interface ChairIconProps {
  className?: string;
  fill?: string;
}

export const ChairIcon = ({ className, fill }: ChairIconProps) => (
  <svg
    viewBox="0 0 32 32"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Seat Base */}
    <path
      d="M5 18H27C28.1046 18 29 18.8954 29 20V22C29 23.1046 28.1046 24 27 24H26V27C26 27.5523 25.5523 28 25 28C24.4477 28 24 27.5523 24 27V24H8V27C8 27.5523 7.55228 28 7 28C6.44772 28 6 27.5523 6 27V24H5C3.89543 24 3 23.1046 3 22V20C3 18.8954 3.89543 18 5 18Z"
      fill={fill || "currentColor"}
      stroke="currentColor"
      strokeWidth="0.8"
    />

    {/* Backrest */}
    <path
      d="M7 18V8C7 5.79086 8.79086 4 11 4H21C23.2091 4 25 5.79086 25 8V18"
      fill={fill || "currentColor"}
      stroke="currentColor"
      strokeWidth="0.8"
      strokeLinecap="round"
    />

    {/* Armrests */}
    <ellipse
      cx="6"
      cy="20"
      rx="2"
      ry="3"
      fill={fill || "currentColor"}
      stroke="currentColor"
      strokeWidth="0.5"
    />
    <ellipse
      cx="26"
      cy="20"
      rx="2"
      ry="3"
      fill={fill || "currentColor"}
      stroke="currentColor"
      strokeWidth="0.5"
    />

    {/* Seat Cushion Detail */}
    <path
      d="M8 19C8 19 10 20.5 16 20.5S24 19 24 19"
      stroke="currentColor"
      strokeWidth="0.6"
      strokeLinecap="round"
      fill="none"
      opacity="0.7"
    />

    {/* Backrest Detail */}
    <path
      d="M9 12C9 12 12 13 16 13S23 12 23 12"
      stroke="currentColor"
      strokeWidth="0.6"
      strokeLinecap="round"
      fill="none"
      opacity="0.6"
    />
  </svg>
); 