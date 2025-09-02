import React from 'react';

interface ILoginInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
  errorText?: string;
}

const InputField: React.FC<ILoginInputProps> = React.memo(({
  type = 'text',
  id,
  name,
  value,
  onChange,
  placeholder,
  error,
  errorText,
  onKeyDown,
  className = '',
  ...rest
}) => {
  return (
    <div className='input-wrapper'>
      <input
        type={type}
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        onKeyDown={onKeyDown}
        {...rest}
        className={`w-full h-[41px] bg-white text-[14px] border border-[#A39B9B] outline-none focus:outline-none hover:outline-none rounded-6 !pr-4 !pl-10 ${className} ${
          error ? 'border-red-500' : ''
        }`}
      />
      {error && <p className='text-red-500 text-xs mt-1'>{errorText}</p>}
    </div>
  );
});

export default InputField;
