import React, { useState, useEffect, useRef,useLayoutEffect} from "react";


function SelectSearchMultiple({
  label,
  value,
  options,
  icon,
  setValue,
  onClick,
}){
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Gestion clic extérieur
  useLayoutEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
        onClick(false);
      }
    }
    document.addEventListener("click", handleClickOutside);
    return () =>{
      document.removeEventListener("click", handleClickOutside)
    }
  }, []);

  // Filtrer les options
  const filtered = options.filter((opt) =>
    opt.value.toLowerCase().includes(search.toLowerCase())
  );

  // Toggle sélection
  const toggleOption = (id) => {
    if (value.includes(id)) {
      setValue(value.filter((v) => v !== id));
    } else {
      setValue([...value, id]);
    }
  };

  // Labels sélectionnés
  const selectedLabels = options
    .filter((opt) => value.includes(opt.id))
    .map((opt) => opt.value)
    .join(", ");

  return (
    <div className="relative w-full" ref={ref}>
      {icon && (
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
          {icon}
        </span>
      )}

      <textarea
        value={selectedLabels}
        onClick={() => {
          setOpen(!open);
          onClick(!open);
        }}
        readOnly
        className={`field-sizing-content peer w-full resize-none rounded-[50px] border border-gray-300 bg-white px-3 pt-5 pb-2
          text-gray-900 placeholder-transparent shadow-sm cursor-pointer
          focus:border-blue-100 focus:ring-2 focus:ring-blue-500 focus:outline-none
          ${icon ? "pl-10" : ""}`}
        placeholder={label}
      ></textarea>

      <label
        className={`absolute left-3 text-sm transition-all duration-200
          peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2
          peer-placeholder-shown:text-gray-400 peer-placeholder-shown:text-base
          peer-focus:top-2 peer-focus:text-xs peer-focus:text-blue-500
          text-black
          ${icon ? "left-10" : ""}`}
      >
        {label}
      </label>

      {open && (
        <div className="absolute border-gray-300 z-10 mt-1 w-full rounded-lg border bg-white shadow-lg max-h-60 overflow-y-auto">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sticky top-0 bg-white border-gray-300 border-b px-3 py-2 text-sm outline-none"
            placeholder="Rechercher..."
          />

          {filtered.length > 0 ? (
            filtered.map((opt) => (
              <div
                key={opt.id}
                onClick={() => toggleOption(opt.id)}
                className={`text-start px-3 py-2 text-sm border-gray-300 border-b cursor-pointer hover:bg-blue-100 ${
                  value.includes(opt.id) ? "bg-blue-500 text-white" : ""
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

export default SelectSearchMultiple;
