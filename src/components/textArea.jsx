import React from "react";
import { FiEdit3 } from "react-icons/fi";

function TextArea({ label, value, setValue, rows = 4, icon = <FiEdit3 /> , required}) {
    // générer un id unique basé sur le label
    const id = label.replace(/\s+/g, "-").toLowerCase();
    return (
        <div className="relative w-full">
            {/* Icône positionnée à gauche du champ */}
            <div className="absolute left-3 top-4 text-gray-400 peer-focus:text-blue-500 transition-colors duration-200">
                {icon}
            </div>
            <textarea
                id={id}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                rows={rows}
                className={`
                    peer w-full rounded-xl border border-gray-300 bg-white
                    pl-10 pt-5 pb-2 pr-3 resize-none
                    text-gray-900 placeholder-transparent shadow-sm
                    focus:border-blue-100 focus:ring-2 focus:ring-blue-500 focus:outline-none
                `}
                placeholder={label}
                required={required}
            />

            {/* Label flottant relié au textarea */}
            <label
                htmlFor={id}
                className={`
                    absolute left-10 text-sm transition-all duration-200 cursor-text
                    peer-placeholder-shown:top-4 peer-placeholder-shown:text-gray-400 
                    peer-placeholder-shown:text-base
                    peer-focus:top-2 peer-focus:text-xs peer-focus:text-blue-500
                    text-black
                `}
            >
                {label}
            </label>
        </div>
    );
}

export default TextArea;
