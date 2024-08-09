import React, { useState } from 'react';

const MultiSelectDropdown = ({name, options,targetList ,onChange }) => {
  const [selectedOptions, setSelectedOptions] = useState([]);

  const handleOptionToggle = (option) => {
    const selectedIndex = selectedOptions.indexOf(option);
    let newSelectedOptions = [...selectedOptions];

    if (selectedIndex === -1) {
      newSelectedOptions.push(option);
    } else {
      newSelectedOptions.splice(selectedIndex, 1);
    }

    setSelectedOptions(newSelectedOptions);
    // Notify parent component of changes
    onChange(targetList ,newSelectedOptions);
  };

  return (
    <div className="form-row">
      <label htmlFor={name} className='form-label'>
        {name}
      </label>
      {options.map((option) => (
        <div key={option}>
          <input
            type="checkbox"
            id={option}
            value={option}
            checked={selectedOptions.includes(option)}
            onChange={() => handleOptionToggle(option)}
          />
          <label htmlFor={option}>{option}</label>
        </div>
      ))}
    </div>
  );
};

export default MultiSelectDropdown;
