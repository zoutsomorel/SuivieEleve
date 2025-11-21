// hook
import {mention} from './Bulletin'
import {Fragment} from 'react'


export default function BulletinTrim(
	{eleve,className=''}
){
	let effort=eleve.noteF.filter((e)=>e?parseInt(e.note)<10:false).map((e)=>e.nomMatiere);
	let n=parseInt(eleve.nomEval.split('').at(-1));
	n=n==2?(n+1):n==3?(n+2):n;
	return <div className={`text-[12px] ${className}`}>
		<table className='w-full table text-start'>
			<thead><tr>
				{['Matiere','Note'+(n),'Note'+(n+1),'N.Trim'+Math.round(n/2),'COEF','NxC','Rang','Mention','NOTE CLASSE','ENSEIGNANT'].map((e,i)=>(<th className='border border-gray-300 px-1' key={i} rowSpan={i!=8?2:1} colSpan={i!=8?1:3}>
					{e}
				</th>))}
			</tr>
			<tr>
				{['Min','Moy','Max'].map((e,i)=><th key={i} className='border border-gray-300 px-1'>{e}</th>)}
			</tr></thead>
			<tbody>
			{eleve.bilan_groupe.map((g,i)=>{
				const ng=eleve.noteG.find((e)=>(e ||{}).idGroupe==g._id) || {};
				const ng1=eleve.eval[0].noteG.find(e=>(e ||{}).idGroupe==g._id) || {}
				const ng2=eleve.eval[1].noteG.find(e=>(e ||{}).idGroupe==g._id) || {}
				return <Fragment key={i}>
					{eleve.bilan_enseignement.filter((e)=>(e || {}).idGroupe==g._id).map((en,i)=>{
						const note=eleve.noteF.filter((e)=>(e || {}).idEnseignement==en._id)[0] || {};
						const note1=eleve.eval[0].noteF.filter((e)=>(e || {}).idEnseignement==en._id)[0] || {};
						const note2=eleve.eval[1].noteF.filter((e)=>(e || {}).idEnseignement==en._id)[0] || {};
						return <tr key={i}>
							<td className='border border-gray-300 px-1'>{en.nomMatiere}</td>
							{[note1?.note || '-', note2?.note || '-',note?.note || '-',en.coefficient || '-',note.note?Math.floor(note.coefficient*note.note*100)/100:'-',note.note?(note.rang || '-'):'-',note.note?mention(note.note):'',en.minNote || '-',en.moyNote || '-',en.maxNote || '-'].map((a,l)=><td key={l} className={`border border-gray-300 px-1 text-center`}>{a}</td>)}
							<td className='border border-gray-300 px-1'>{en.nomPersonnel}</td>
						</tr>
					})}
					<tr key={g._id}>
						{[g.nomGroupe,ng1.note || '-',ng2.note || '-',ng.note,ng.totalCoef || '-',ng.totalNote,ng.note?(ng.rang || '-'):'-',ng.note?mention(ng.note):'',g.minNote || '-',g.moyNote || '-',g.maxNote || '-',''].map((a,l)=><td key={l} className={`border font-bold border-gray-300 ${l>0?'text-center':''} px-1 bg-[#f2f2f2]`}>{a}</td>)}
					</tr>
				</Fragment>

			})}
			</tbody>
		</table>
		<table className='w-full text-start'>
			<thead><tr>
				{['RAPPELLE EVALUATIONS','TRAVAIL '+eleve.nomEval.toUpperCase(),'CONDUITE','CONSEIL DE CLASSE'].map((e,i)=>(<th key={i} className='border border-gray-300 px-1 border-t-0' colSpan={2}>{e}</th>))}
			</tr></thead>
			<tbody>
			{[
				[['MOY '+eleve.eval[0].nomEval,eleve.eval[0].moyenne],['TOTAL POINTS',eleve.total],['ABS. TOTALES','10'],['NOTE CONDUITE /20',]],
				[['MOY '+eleve.eval[1].nomEval,eleve.eval[1].moyenne],['TOTAL COEF',eleve.noteF.reduce((s,e)=>s+parseFloat((e || {}).coefficient || 0),0)],['ABS.NON JUST','3'],['BLAME CONDUITE','NON']],
				[['RANG '+eleve.eval[0].nomEval,eleve.eval[0].rang],['MOYENNE',eleve.moyenne],['CONSIGNE (Jrs)',0],['TABLEAU D\'HONNEUR',eleve.moyenne>=12?'OUI':'NON']],
				[['RANG '+eleve.eval[1].nomEval,eleve.eval[1].rang],['RANG',eleve.rang],['CONSIGNE (Hrs)',0],['ENCOURAGEMENT',eleve.moyenne>=10?'OUI':'NON']],
				[['',''],['NBR. MATIERE',eleve.noteF.reduce((s,e)=>s+(e || {}).note?1:0,0)+'/'+eleve.bilan_enseignement.length],['EXCLUSION (Jrs)',0],['FELLICITATION',eleve.moyenne>=14?'OUI':'NON']],
				[['MOY. CLASSE',eleve.moyenne_classe],['EXCLUSION (Hrs)',0],['BLAME TRAVAIL',eleve.moyenne<=10?'OUI':'NON']]
			].map((e,i)=>(<tr key={i}>
				{e.map((a,j)=>(<Fragment key={j}>
					{!(i==4 && j==0) && (<Fragment key={i+j}>
						<td className='border border-gray-300 px-1'>{a[0]}</td>
						<td className='border border-gray-300 px-1'>{a[1]}</td>
					</Fragment>)}
					{(i==4 && j==0) && (<td className='border border-gray-300 px-1' colSpan={2} rowSpan={2}>
						Un effort s'impose en {effort.length>4?' tout':<b>{effort.join(', ')}</b>}
					</td>)}
				</Fragment>))}
			</tr>))}
			<tr>
				{['OBSERVATION DU CONSEIL DE CLASSE','VISA DU CHEF D\'ETABLISSEMENT'].map((e,i)=>(<th key={i} className='border border-gray-300 px-1 border-t-0' colSpan={4}>{e}</th>))}
			</tr>
			<tr>
				<td className='border border-gray-300 px-1 h-[100px]' colSpan={4}></td>
				<td className='border border-gray-300 px-1 h-[100px]' colSpan={4}></td>
			</tr>
			</tbody>
		</table>
	</div>

}
