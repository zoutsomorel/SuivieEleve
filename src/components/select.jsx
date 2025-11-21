import React, { useState, useEffect, useRef } from "react";

function SelectSearch({
  label,
  value,
  options,
  icon,
  setValue,
  onClick,
}){
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  const wrapperRef = useRef(null);

  // Fermer au clic extérieur
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false);
        if(onClick) onClick(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("click", handleClickOutside);
    return () =>{
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("click", handleClickOutside);
    }
  }, []);

  // Trouver l'option sélectionnée
  const selectedOption = options.find((opt) => opt.id === value);

  // Filtrer
  const filtered = options.filter((opt) =>
    opt.value.toString().toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="relative w-full" ref={wrapperRef}>
      {/* Icône à gauche si présente */}
      {icon && (
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
          {icon}
        </span>
      )}

      {/* Input readonly (affiche le label de l'option choisie) */}
      <input
        type="text"
        value={selectedOption ? selectedOption.value : ""}
        onClick={() => {
          setOpen(!open);
          if(onClick) onClick(!open);
        }}
        readOnly
        className={`
          peer w-full rounded-full border border-gray-300 bg-white px-3 pt-5 pb-2
          text-gray-900 placeholder-transparent shadow-sm cursor-pointer
          focus:border-blue-100 focus:ring-2 focus:ring-blue-500 focus:outline-none
          ${icon ? "pl-10" : ""}
        `}
        placeholder={label}
      />

      {/* Label flottant */}
      <label
        className={`
          absolute left-3 text-sm transition-all duration-200
          peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2
          peer-placeholder-shown:text-gray-400 peer-placeholder-shown:text-base
          peer-focus:top-2 peer-focus:text-xs peer-focus:text-blue-500
          text-black
          ${icon ? "left-10" : ""}
        `}
      >
        {label}
      </label>

      {/* Dropdown */}
      {open && (
        <div className="absolute border-gray-300 z-10 mt-1 w-full rounded-lg border bg-white shadow-lg max-h-60 overflow-y-auto">
          {/* Recherche */}
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sticky top-0 bg-white border-gray-300 border-b px-3 py-2 text-sm outline-none"
            placeholder="Rechercher..."
          />

          {/* Options */}
          {filtered.length > 0 ? (
            filtered.map((opt) => (
              <div
                key={opt.id}
                onClick={() => {
                  setValue(opt.id);
                  setSearch("");
                  setOpen(false);
                  if(onClick) onClick(false);
                }}
                className={`px-3 text-start border-gray-300 border-b py-2 text-sm cursor-pointer hover:bg-blue-100 ${
                  value === opt.id ? "bg-blue-500 text-white" : ""
                }`}
              >
                {opt.value}
              </div>
            ))
          ) : (
            <div className="px-3 py-2 text-sm text-gray-400">Aucune option</div>
          )}
        </div>
      )}
    </div>
  );
};

export default SelectSearch;
