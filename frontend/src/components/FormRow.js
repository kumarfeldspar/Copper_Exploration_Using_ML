import React from 'react'

const FormRow = ({ name, type, value, handleChange, labelText, acceptFormat }) => {
  return (
    <div className="form-row">
      <label htmlFor={name} className='form-label'>{labelText || name}</label>
      <input type={type} name={name} value={value} accept={acceptFormat} onChange={handleChange} className='form-input' />
    </div>
  )
}

export default FormRow