// react
import { useReactToPrint } from "react-to-print";
import React,{useRef} from 'react';
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

// icon
import { PiFilePdfFill } from "react-icons/pi"
import { RiFileExcel2Fill } from "react-icons/ri"
import { FaFilePdf } from "react-icons/fa6"

// composant
import Table from "./table"



function Print({onClick,children,className}){

	return <div onClick={onClick} className={`cursor-pointer ${className} py-2 px-5 rounded-full`}>
		{children}
	</div>

}

export function Pdf({data,titres,label,linePrint=20}){

	const ref=useRef(null);
	const handleClick=useReactToPrint({
		contentRef:ref,
		documentTitle: typeof(label)=='string'? label.split(' ').join('_'):
		label.props.children[1].props.children,
	})

	return <>
		<Print onClick={handleClick} className='text-white pl-2 pr-[30px] md:px-5  flex items-center bg-red-500 '>
			<FaFilePdf className='text-xl'/> <div className='px-2 px-2 hidden md:block'>Pdf</div>
		</Print>
		<div 
			ref={ref}
			className='p-5 w-[765px] fixed print:absolute left-[300%] print:left-0 top-0'
		>
			{/*{typeof(label)!='string'?<>{label}</>:<h1 className='font-bold text-2xl text-center p-2'>{label.split('.')[0]}</h1>}*/}
			<Table 
				label={label}
				className='w-full'
				titres={titres}
				values={data}
				linePrint={linePrint}
			/>
		</div>
	</>

}

export const readExcel = (event) => {
    const file = event.target.files[0];
    // console.log(file.name.toLowerCase());
    if(!['.xls','.xlsx','xlsm'].some(ext=>file.name.toLowerCase().endsWith(ext)))
    	return 'Selectionner un fichier excel valide';
    if (!file) return [];
    const reader = new FileReader();
    return new Promise(success=>{
        reader.onload = (e) => {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: "array" });

            // Lire la première feuille du classeur
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            
            // Convertir en JSON
            const jsonData = XLSX.utils.sheet_to_json(worksheet,{header:1});
            success(jsonData);
        };
        reader.readAsArrayBuffer(file);
    })
}
export const exportToExcel = (data,titres,label='') => {
	// 1. Créer une feuille de calcul à partir des données
	const worksheet = XLSX.utils.aoa_to_sheet([[label], titres, ...data]);
	worksheet['!merges'] = [
		{ s: { r: 0, c: 0 }, e: { r: 0, c: titres.length - 1 } }
	];
	// trouver la taille maximal d'un ligne
	if(data[0]){
		const colWidths = data[0].map((_, colIndex) => {
			const maxLength = data.reduce((max, row) => {
				const cell = row[colIndex];
				const length = cell ? cell.toString().length : 10;
				return Math.max(max, length);
			}, 10);
			return { wch: maxLength + 2 }; // +2 pour un petit padding
		});
		worksheet['!cols'] = colWidths;
	}

	 // 2. Appliquer un style à la première ligne (ligne 1)
	const range = XLSX.utils.decode_range(worksheet['!ref']);
	for (let R = 0; R <= 1; R++) { // lignes 0 et 1
		for (let C = range.s.c; C <= range.e.c; ++C) {
			const cell_address = { c: C, r: R };
			const cell_ref = XLSX.utils.encode_cell(cell_address);

			if (!worksheet[cell_ref]) continue;

			worksheet[cell_ref].s = {
				fill: { fgColor: { rgb: R === 0 ? "D9D9D9" : "F2F2F2" } }, // ligne 0 gris foncé, ligne 1 gris clair
				font: { bold: true, color: { rgb: "000000" } },
				alignment: { horizontal: "center", vertical: "center" }
			};
		}
	}

	// 2. Créer un classeur (workbook) et y ajouter la feuille
	const workbook = XLSX.utils.book_new();
	XLSX.utils.book_append_sheet(workbook, worksheet, "Feuille1");

	// 3. Générer un fichier Excel binaire
	const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });

	// 4. Créer un Blob et déclencher le téléchargement
	const blob = new Blob([excelBuffer], { type: "application/octet-stream" });
	saveAs(blob, label+".xlsx");
};

export function Excel({data,titres,label}){
	return <Print onClick={()=>exportToExcel(data,titres,label)} className='text-white pl-2 pr-[30px] md:px-5 flex items-center bg-green-500 cursor-pointer'>
		<RiFileExcel2Fill className='text-xl'/> <div className='px-2 hidden md:block'>Excel</div>
	</Print>
}