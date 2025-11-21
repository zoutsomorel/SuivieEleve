// hook
import React from 'react';
import {mention} from './Bulletin'



export default function BulletinAnn({eleve,className=''}){
	
	return <div className={`text-[12px] ${className}`}>
		<table className='w-full table text-start'>
			<thead><tr>
				{['Matiere',...[1,2,3,4,5,6].map((i)=>('Note'+(i))),'Annuelle','NOTE CLASSE','ENSEIGNANT'].map((e,i)=>(<th className='border border-gray-300 border px-1' key={i} rowSpan={(i==8 || i==7)?1:2} colSpan={i==8?3:(i==7?5:1)}>
					{e}
				</th>))}
			</tr>
			<tr>
				{['N.An','COEF','NxC','Rang','Mention','Min','Moy','Max'].map((e,i)=><th key={i} className='border border-gray-300 px-1'>{e}</th>)}
			</tr></thead>
			<tbody>{eleve.bilan_groupe.map((g,i)=>{
				const ng=eleve.noteG.filter((e)=>(e || {}).idGroupe==g._id)[0] || {};
				const g1=eleve.trim[0].eval[0].noteG.filter((e)=>(e || {}).idGroupe==g._id)[0] || {}
				const g2=eleve.trim[0].eval[1].noteG.filter((e)=>(e || {}).idGroupe==g._id)[0] || {}
				const g3=eleve.trim[1].eval[0].noteG.filter((e)=>(e || {}).idGroupe==g._id)[0] || {}
				const g4=eleve.trim[1].eval[1].noteG.filter((e)=>(e || {}).idGroupe==g._id)[0] || {}
				const g5=eleve.trim[2].eval[0].noteG.filter((e)=>(e || {}).idGroupe==g._id)[0] || {}
				const g6=eleve.trim[2].eval[1].noteG.filter((e)=>(e || {}).idGroupe==g._id)[0] || {}

				return <React.Fragment key={i}>
					{eleve.bilan_enseignement.filter((e)=>(e || {}).idGroupe==g._id).map((en,i)=>{
						const note=eleve.noteF.filter((e)=>(e || {}).idEnseignement==en._id)[0] || {};
						const note1=eleve.trim[0].eval[0].noteF.filter((e)=>(e || {}).idEnseignement==en._id)[0] || {};
						const note2=eleve.trim[0].eval[1].noteF.filter((e)=>(e || {}).idEnseignement==en._id)[0] || {};
						const note3=eleve.trim[1].eval[0].noteF.filter((e)=>(e || {}).idEnseignement==en._id)[0] || {};
						const note4=eleve.trim[1].eval[1].noteF.filter((e)=>(e || {}).idEnseignement==en._id)[0] || {};
						const note5=eleve.trim[2].eval[0].noteF.filter((e)=>(e || {}).idEnseignement==en._id)[0] || {};
						const note6=eleve.trim[2].eval[1].noteF.filter((e)=>(e || {}).idEnseignement==en._id)[0] || {};

						return <tr key={i}>
							{[en.nomMatiere,note1?.note || '-', note2?.note || '-', note3?.note || '-', note4?.note || '-', note5?.note || '-', note6?.note || '-',note?.note || '-',en.coefficient || '-',note.note?Math.floor(note.coefficient*note.note*100)/100:'-',note.note?(note.rang || '-'):'-',note.note?mention(note.note):'',en.minNote || '-',en.moyNote || '-',en.maxNote || '-'].map((a,l)=><td key={l} className={`${l==0?'text-start':'text-center'} border border-gray-300 px-1 text-center`}>{a}</td>)}
							<td className='border border-gray-300 px-1'>{en.nomPersonnel}</td>
						</tr>
					})}
					<tr key={g.idGroupe}>
						{[g.nomGroupe,g1?.note || '-',g2?.note || '-',g3?.note || '-',g4?.note || '-',g5?.note || '-',g6?.note || '-',ng?.note || '-',g.coefficient || '-','',ng.note?(ng.rang || '-'):'-',ng.note?mention(ng.note):'',g.minNote || '-',g.moyNote || '-',g.maxNote || '-',''].map((a,l)=><td key={l} className={`${l==0?'text-start':'text-center'} font-bold border border-gray-300 px-1 bg-[#f2f2f2]`}>{a}</td>)}
					</tr>
				</React.Fragment>
			})}</tbody>
		</table>
		<table className='w-full text-start'>
			<thead><tr style={{display:'hidden'}}>
				{Array(10).map(()=><td></td>)}
			</tr>
			<tr>
				{['RAPPELLE EVALUATIONS','TRAVAIL '+eleve.nomEval.toUpperCase(),'CONDUITE','CONSEIL DE CLASSE'].map((e,i)=>(<th key={i} className='border border-gray-300 px-1 border-t-0' colSpan={i==0?4:2}>{e}</th>))}
			</tr></thead>
			<tbody>{[
				[['MOY '+eleve.trim[0].eval[0].nomEval,eleve.trim[0].eval[0].moyenne],['RANG',eleve.trim[0].eval[0].rang],['TOTAL POINTS',eleve.total],['ABS. TOTALES','10'],['NOTE CONDUITE /20',]],
				[['MOY '+eleve.trim[0].eval[1].nomEval,eleve.trim[0].eval[1].moyenne],['RANG',eleve.trim[0].eval[1].rang],['TOTAL COEF',eleve.noteF.reduce((s,e)=>s+parseFloat((e || {}).coefficient),0)],['ABS.NON JUST','3'],['BLAME CONDUITE','NON']],
				[['MOY '+eleve.trim[1].eval[0].nomEval,eleve.trim[1].eval[0].moyenne],['RANG',eleve.trim[1].eval[0].rang],['MOYENNE',eleve.moyenne],['CONSIGNE (Jrs)',0],['TABLEAU D\'HONNEUR',eleve.moyenne>=12?'OUI':'NON']],
				[['MOY '+eleve.trim[1].eval[1].nomEval,eleve.trim[1].eval[1].moyenne],['RANG',eleve.trim[1].eval[1].rang],['RANG',eleve.rang],['CONSIGNE (Hrs)',0],['ENCOURAGEMENT',eleve.moyenne>=10?'OUI':'NON']],
				[['MOY '+eleve.trim[2].eval[0].nomEval,eleve.trim[2].eval[0].moyenne],['RANG',eleve.trim[2].eval[0].rang],['NBR. MATIERE',eleve.noteF.reduce((s,e)=>s+(e || {}).note?1:0,0)+'/'+eleve.bilan_enseignement.length],['EXCLUSION (Jrs)',0],['FELLICITATION',eleve.moyenne>=14?'OUI':'NON']],
				[['MOY '+eleve.trim[2].eval[1].nomEval,eleve.trim[2].eval[1].moyenne],['RANG',eleve.trim[2].eval[1].rang],['MOY. Classe',eleve.moyenne_classe],['EXCLUSION (Hrs)',0],['BLAME TRAVAIL',eleve.moyenne<=10?'OUI':'NON']]
			].map((e,i)=>(<tr key={i}>
				{e.map((a,i)=>(<React.Fragment key={i}>
					<td className='border border-gray-300 px-1'>{a[0]}</td><td className='border border-gray-300 px-1'>{a[1]}</td>
				</React.Fragment>))}
			</tr>))}
			<tr>
				{['RAPPELLE TRIMESTRE','OBSERVATION DU CONSEIL DE CLASSE','VISA DU CHEF D\'ETABLISSEMENT'].map((e,i)=>(<th key={i} className='border border-gray-300 px-1 border-t-0' colSpan={i==0?4:3}>{e}</th>))}
			</tr>
			<tr>
				{[['MOY '+eleve.trim[0].nomEval,eleve.trim[0].moyenne],['RANG',eleve.trim[0].rang]].map((e,i)=>(<React.Fragment key={i}>
					<td className='border border-gray-300 px-1'>
						{e[0]}
					</td>
					<td className='border border-gray-300 px-1'>
						{e[1]}
					</td>
				</React.Fragment>))}
				<td className='border border-gray-300 px-1 align-top text-center' rowSpan={4} colSpan={3}>{mention(eleve.moyenne)}</td>
				<td className='border border-gray-300 px-1 align-top text-center' rowSpan={4} colSpan={3}></td>
			</tr>
			{[
				[['MOY '+eleve.trim[1].nomEval,eleve.trim[1].moyenne],['RANG',eleve.trim[2].rang]],
				[['MOY '+eleve.trim[2].nomEval,eleve.trim[2].moyenne],['RANG',eleve.trim[1].rang]],
			].map((trim,i)=><tr key={i}>
				{trim.map((e,j)=>(<React.Fragment>
					<td key={i*j+1} className='border border-gray-300 px-1'>
						{e[0]}
					</td>
					<td key={i*j+2} className='border border-gray-300 px-1'>
						{e[1]}
					</td>
				</React.Fragment>))}
			</tr>)}
			<tr><td className='border border-gray-300 p-2 h-[100px]' colSpan={4}></td></tr></tbody>
		</table>
	</div>

}
