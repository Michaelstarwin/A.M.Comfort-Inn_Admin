import React from 'react';

export const AdminFormInput = ({ label, name, type, register, error, parseAs, required, ...props }) => (
  <div className="w-full">
    <label htmlFor={name} className="block text-sm font-semibold text-slate-700 mb-2">
      {label}
      {required && <span className="text-red-500 ml-1">*</span>}
    </label>
    <div className="relative">
      <input
        id={name}
        type={type}
        {...register(name, { valueAsNumber: parseAs === 'number' })}
        {...props}
        className={`block w-full px-4 py-2.5 sm:py-3 border ${
          error 
            ? 'border-red-500 focus:ring-red-500 focus:border-red-500' 
            : 'border-slate-300 focus:ring-blue-500 focus:border-blue-500'
        } rounded-lg shadow-sm focus:outline-none focus:ring-2 transition-all duration-200 text-sm sm:text-base placeholder-slate-400 disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed`}
      />
      {error && (
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
          <svg className="h-5 w-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
      )}
    </div>
    {error && (
      <div className="flex items-start gap-1 mt-2">
        <svg className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <p className="text-xs sm:text-sm text-red-600 font-medium">{error.message}</p>
      </div>
    )}
  </div>
);

export const AdminFormSelect = ({ label, name, register, error, required, children }) => (
  <div className="w-full">
    <label htmlFor={name} className="block text-sm font-semibold text-slate-700 mb-2">
      {label}
      {required && <span className="text-red-500 ml-1">*</span>}
    </label>
    <div className="relative">
      <select
        id={name}
        {...register(name)}
        className={`block w-full px-4 py-2.5 sm:py-3 border ${
          error 
            ? 'border-red-500 focus:ring-red-500 focus:border-red-500' 
            : 'border-slate-300 focus:ring-blue-500 focus:border-blue-500'
        } rounded-lg shadow-sm focus:outline-none focus:ring-2 transition-all duration-200 text-sm sm:text-base bg-white appearance-none cursor-pointer disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed pr-10`}
      >
        {children}
      </select>
      {/* Custom Dropdown Arrow */}
      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
        {error ? (
          <svg className="h-5 w-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        ) : (
          <svg className="h-5 w-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        )}
      </div>
    </div>
    {error && (
      <div className="flex items-start gap-1 mt-2">
        <svg className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <p className="text-xs sm:text-sm text-red-600 font-medium">{error.message}</p>
      </div>
    )}
  </div>
);

export default { AdminFormInput, AdminFormSelect };