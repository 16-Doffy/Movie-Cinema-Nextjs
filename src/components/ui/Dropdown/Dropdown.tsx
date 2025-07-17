

import React, { useState } from "react";
import {
  dropdownWrapperClass,
  toggleButtonClass,
  menuClass,
  menuItemClass,
} from "./Dropdown.styles";
import { FilterDropdownProps } from "./Dropdown.types";

const FilterDropdown: React.FC<FilterDropdownProps> = ({
  filterStatus,
  setFilterStatus,
}) => {
  const [open, setOpen] = useState(false);

  const handleSelect = (status: string) => {
    setFilterStatus(status);
    setOpen(false);
  };

  return (
    <div className={dropdownWrapperClass}>
      <button onClick={() => setOpen(!open)} className={toggleButtonClass}>
        Status: {filterStatus}
      </button>
      {open && (
        <ul className={menuClass}>
          {["All", "pending", "success"].map((status) => (
            <li
              key={status}
              onClick={() => handleSelect(status)}
              className={menuItemClass}
            >
              {status}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default FilterDropdown;
