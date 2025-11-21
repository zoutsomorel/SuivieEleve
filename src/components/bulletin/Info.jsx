
import React, { useEffect, useState } from "react";
import Annee_api from "../../api/annee-api";

export default function Info({eleve,className=''}){
	const zero=(a)=>{
		return (a<10?'0':'')+a
	}
	const getDate=(d)=>{
		d=new Date(d);
		return zero(d.getDate())+'/'+zero(d.getMonth() + 1)+'/'+d.getFullYear();
	}

	return (
		<table className={`w-full  text-start table text-[12px] ${className}`}>
			<tbody>
				{[
					[['Nom et Prenom',eleve.nomEleve+' '+eleve.prenomEleve],['Sexe',eleve.genre=='masculin'?'M':'F']],
					[['Date Nais',getDate(eleve.dateNais)],['Lieu Nais',eleve.lieuxNais],['annee',eleve.annee]],
					[['Classe',eleve.nomClasse],['Matricule',eleve.matricule],['Status Mat','N']],
					[['Prof Titul',eleve.principal.nomPersonnel || 'pas de principal'],['Redoublant','N']]
				].map((e,i)=>(
					<tr key={i}>
					{i==0?<td rowSpan={4} className='border border-gray-300 p-1 w-[150px]'></td>:''}
					{e.map((a,l)=>(<React.Fragment key={l}>
						<td className='border border-gray-300 px-1'>{a[0]}</td><td className={`${(i==0 && l==0)?'font-bold':''} px-1 border border-gray-300`} colSpan={((i==0 && l==0) || (i==3 && l==0))?3:1}>{a[1]}</td>
					</React.Fragment>))}
				</tr>
				))}
			</tbody>
	</table>
	)
}