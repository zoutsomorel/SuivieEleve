// react
import {useState,useEffect} from 'react'

// component
	import Form from '../form'
	import {use_context} from '../provider'
	import Loader from '../loader'
	import Popup from '../popup'
	import {exportToExcel,readExcel} from '../print'
	import Save_excel_note from './save-excel-note'

// icon
	import { FaRegUser } from "react-icons/fa"
	import { BsGenderMale,BsCalendarDate,BsTelephone } from "react-icons/bs"
	import { RiParentFill } from "react-icons/ri"
	import { SiGoogleclassroom } from "react-icons/si"
	import { PiNumberCircleNineLight } from "react-icons/pi"
	import { GiPositionMarker } from "react-icons/gi"

// api
	import Classe_api from '../../api/classe-api';
	import Matiere_api from '../../api/matiere-api';
	import Eleve_api from '../../api/eleve-api'
	import Dossier_eleve_api from '../../api/dossier-eleve-api'
	import Evaluation_api from '../../api/evaluation-api'
	import Enseignement_api from '../../api/enseignement-api'

export default function Form_note({
	idMatiere,idClasse,idEvaluation,list_classes,list_matiere,list_evaluation
}){
	
	let [data,setDatas]=useState({
		idMatiere,idClasse,idEvaluation,loader:true
	});
	const [open,setOpen]=useState(false);
	let {
		dataEleve,setDataEleve,
	}=use_context();
	const setData=(att,value)=>setDatas(prev=>({...prev,[att]:value}));

	// recuperer les donnee
	useEffect(()=>{
		(async ()=>{
			if(!dataEleve['list_eleve'].length) 
				setDataEleve('list_eleve',await Dossier_eleve_api.get_dossier_eleve_by_annee())
			setData('loader',false)
		})()
	},[]);


	// avoir la liste des matieres et classe en fonction de la selection
	const [list_matiere_classe,setList_matiere_classe]=useState([]);

	useEffect(()=>{
		if(!data['idClasse']) return;
		const matiere=list_matiere.filter(e=>e.idClasse==data['idClasse']).map(e=>({...e,id:e.idMatiere,value:e.nomMatiere}))
		setList_matiere_classe(matiere);
		if(!matiere.some(e=>e.id==data['idMatiere'])){ 
			setData('idMatiere',(matiere[0] || {id:''}).id)
		}
	},[data['idClasse']])
	

	// avoir la liste des eleves d'une salle de classe
	const [list_classe,setList_classe]=useState([]);
	useEffect(()=>{
		setList_classe(dataEleve['list_eleve'].filter(e=>e.idClasse==data['idClasse']))
	},[data['idClasse'],dataEleve['list_eleve']]);

	// gestion des erreurs
	const [error,setErrors]=useState('');
	const setError=(message)=>{
		setErrors(message);
		setData('loader',false);
		setTimeout(()=>setErrors(''),5000)
	}

	// telecharger l'excel
	const titres=['Matricule','Nom et prenoms','Classe','Matiere','Evaluation','Note']
	const handleSubmit=async (e)=>{
		e.preventDefault();
			const nomMatiere=(list_matiere_classe.find(e=>e.id==data['idMatiere']) || {value:''}).value;
			const nomClasse=(list_classes.find(e=>e.id==data['idClasse']) || {value:''}).value;
			const nomEvaluation=list_evaluation.find(e=>e._id==data['idEvaluation']).nomEvaluation || '';
		let nomExcel='Liste de note de '+nomMatiere+' en '+nomClasse+' de l\'evaluation '+nomEvaluation
		const list_tele=[...list_classe.map(e=>([
				e.matricule,e.nomEleve+' '+e.prenomEleve,nomClasse,nomMatiere,nomEvaluation,'',e.idDossierEleve
			]))
		]
		console.log(list_tele,titres,nomExcel);
		exportToExcel(list_tele,titres,nomExcel)
	}

	const [action,setAction]=useState({});
	const onExcel=async (event,reNewFile)=>{
		const data=await readExcel(event);
		setAction({
			open:true,
			data,
			reNewFile,
			name:event.target.value.split('\\').at(-1)
		})
	}
	const event={onExcel}
	// console.log(event)
	return <>
		<Form
			{...event}
			className={`
				${data['click']?'pb-[100px]':''}
			`}
			label_submit={'Telecharger'}
			error={error}
			handleSubmit={handleSubmit}
			col_element={1}
			title={'Telecharger ou ajouter une note'}
			title_submit={'Telecharger'}
			champs={[
				{
					node:'select',
					options:list_classes,
					label:'Classe',
					value:data['idClasse'],
					icon:<FaRegUser className='text-xl'/>,
					setValue:(v)=>setData('idClasse',v)
				},
				{
					node:'select',
					options:list_matiere_classe,
					label:'Matiere',
					value:data['idMatiere'],
					icon:<FaRegUser className='text-xl'/>,
					setValue:(v)=>setData('idMatiere',v)
				},
				{
					node:'select',
					options:list_evaluation,
					label:'Evaluation',
					value:data['idEvaluation'],
					icon:<FaRegUser className='text-xl'/>,
					setValue:(v)=>setData('idEvaluation',v)
				},
			]}
		/>
		
		<Popup titre={action.name} open={action.open} onClose={()=>{action.reNewFile();setAction({open:false})}}>
			<div className='lg:w-[800px] w-[90vw] p-2'>
				{action.open && <Save_excel_note close={()=>{setOpen(false);action.reNewFile();setAction({open:false})}} data={action.data} titres={titres}/>}
			</div>
		</Popup>
		{data['loader'] && <Loader/>}
	</>
}