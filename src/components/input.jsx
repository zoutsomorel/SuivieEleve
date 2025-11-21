import React from "react";


function Input({ label, value, icon, setValue,type='text',required=false }){
  // générer un id unique basé sur le label
  const id = label.replace(/\s+/g, "-").toLowerCase();

  return (
    <div className="relative w-full">
      {/* Icône à gauche si présente */}
      {icon && (
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
          {icon}
        </span>
      )}

      <input
        id={id} // <-- important
        required={required}
        type={type}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className={`
          peer w-full rounded-full border border-gray-300 bg-white px-3 pt-5 pb-2
          text-gray-900 placeholder-transparent shadow-sm 
          focus:border-blue-100 focus:ring-2 focus:ring-blue-500 focus:outline-none
          ${icon ? "pl-10" : ""}
        `}
        placeholder={label}
      />

      {/* Label flottant relié à l’input */}
      <label
        htmlFor={id} // <-- important
        className={`
          absolute left-3 text-sm transition-all duration-200 cursor-text
          peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2
          peer-placeholder-shown:text-gray-400 peer-placeholder-shown:text-base
          peer-focus:top-2 peer-focus:text-xs peer-focus:text-blue-500
          text-black
          ${icon ? "left-10" : ""}
        `}
      >
        {label}
      </label>
    </div>
  );
};

export default Input;
