// hook
import {mention} from './Bulletin'
import React,{memo} from 'react';


export default function BulletinEval(
	{eleve,className=''}
){
	
	const effort=eleve.noteF.filter((e)=>e?parseInt(e.note)<10:false).map((e)=>e.nomMatiere);
	return <div className={`text-sm ${className}`}>
		<table className='w-full table'>
			<tbody>
				{/*<tr style={{display:'hidden'}}>
					{Array(11).map(()=><td></td>)}
				</tr>*/}
				<tr>
					{['Matiere','Note','COEF','NxC','Rang','Mention','NOTE CLASSE','ENSEIGNANT'].map((e,i)=>(<th className='border border-gray-300 px-2' key={i} rowSpan={i!=6?2:1} colSpan={i!=6?1:3}>
						{e}
					</th>))}
				</tr>
				<tr>
					{['Min','Moy','Max'].map((e,i)=><th key={i} className='border border-gray-300 px-2'>{e}</th>)}
				</tr>
				{eleve.bilan_groupe.map((g,i)=>{
					// if(!g.idGroupe) return '';
					console.log(g);
					const ng=(eleve.noteG || []).find((e)=>(e || {}).idGroupe==g._id) || {};
					return <React.Fragment key={i}>
						{eleve.bilan_enseignement.filter((e)=>e.idGroupe==g._id).map((en,i)=>{
							console.log('cool');
							const note=eleve.noteF.find((e)=>(e || {}).idEnseignement==en._id) || {};
							return <tr key={i}>
								{[en.nomMatiere,note.note || '-',en.coefficient || '-',note.note?Math.floor(note.coefficient*note.note*100)/100:'-',note.note?(note.rang || '-'):'-',note.note?mention(note.note):'',en.minNote || '-',en.moyNote || '-',en.maxNote || '-',en.nomPersonnel].map((a,l)=><td key={l} className={`border border-gray-300 px-2`}>{a}</td>)}
							</tr>
						})}

						<tr key={g._id}>
							{[g.nomGroupe,ng.note || '-',ng.totalCoef || '-',ng.totalNote,ng.note?(ng.rang || '-'):'-',ng.note?mention(ng.note):'',g.minNote || '-',g.moyNote || '-',g.maxNote || '-',''].map((a,l)=><td key={l} className={`border font-bold border-gray-300 px-1 bg-[#f2f2f2]`}>{a}</td>)}
						</tr>
					</React.Fragment>
				})}
			</tbody>
			
		</table>
		<table className='w-full'>
			<tbody>
				<tr style={{display:'hidden'}}>
				{Array(6).map(()=><td></td>)}
				</tr>
				<tr>
					{['TRAVAIL','CONDUITE','CONSEIL DE CLASSE'].map((e,i)=>(<th key={i} className='border border-gray-300 px-2 border-t-0' colSpan={2}>{e}</th>))}
				</tr>
				{[
					[['TOTAL POINT',eleve.total],['ABS. TOTALES','10'],['NOTE CONDUITE /20',]],
					[['TOTAL COEF',eleve.noteF.reduce((s,e)=>s+parseFloat((e || {}).coefficient || 0),0)],['ABS.NON JUST','3'],['BLAME CONDUITE','NON']],
					[['MOYENNE',eleve.moyenne],['CONSIGNE (Jrs)',0],['TABLEAU D\'HONNEUR',eleve.moyenne>=12?'OUI':'NON']],
					[['RANG',eleve.rang],['CONSIGNE (Hrs)',0],['ENCOURAGEMENT',eleve.moyenne>=10?'OUI':'NON']],
					[['NBR. MATIERE',eleve.noteF.reduce((s,e)=>s+((e || {}).note?1:0),0)+'/'+eleve.bilan_enseignement.length],['EXCLUSION (Jrs)',0],['FELLICITATION',eleve.moyenne>=14?'OUI':'NON']],
					[['',''],['EXCLUSION (Hrs)',0],['BLAME TRAVAIL',eleve.moyenne<=10?'OUI':'NON']]
				].map((e,i)=>(<tr key={i}>
					{e.map((a,k)=>(<React.Fragment key={k}>
						<td className='border border-gray-300 px-2'>{a[0]}</td>
						<td className='border border-gray-300 px-2'>{a[1]}</td>
					</React.Fragment>))}
				</tr>))}
				<tr>
					{['OBSERVATION DU CONSEIL DE CLASSE','VISA DU CHEF D\'ETABLISSEMENT'].map((e,i)=>(<th key={i} className='border border-gray-300 px-2 border-t-0' colSpan={3}>{e}</th>))}
				</tr>
				<tr>
					<td className='border border-gray-300 px-2 h-[100px] align-top text-center text-md' colSpan={3}>
						{mention(eleve.moyenne)}<br/>
						Un effort s'impose en {effort.length>4?' tout':<b>{effort.join(', ')}</b>}
					</td>
					<td className='border border-gray-300 px-2 h-[100px]' colSpan={3}></td>
				</tr>
			</tbody>
		</table>
	</div>

}

// export default memo(BulletinEval)
