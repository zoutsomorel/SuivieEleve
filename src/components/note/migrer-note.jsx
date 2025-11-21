// react
import {useState,useEffect} from 'react'

// component
import Form from '../form'
import Loader from '../loader'
import {use_context} from '../provider'

// api
import Note_api from '../../api/note-api';
import Dossier_eleve_api from '../../api/dossier-eleve-api'
import Enseignement_api from '../../api/enseignement-api'

export default function Migrer_note({
	idEvaluation,idClasse,idMatiere,list_classe,list_evaluation,list_matiere,setOpen
}){
	// alert(idEvaluation);
	// state general
	const [data,setDatas]=useState({idEvaluation,idClasse,idMatiere,matiere_classe:[]});
	const setData=(att,value)=>setDatas(prev=>({...prev,[att]:value}))

	// initiere les contexts valides
	const {dataEleve,setDataEleve,dataEnseignement,setDataEnseignement}=use_context();
	useEffect(()=>{
		(async ()=>{
			if(!dataEleve['list_eleve'].length)
				setDataEleve('list_eleve',await Dossier_eleve_api.get_dossier_eleve_by_annee())
			if(!dataEnseignement['list_enseignement'].length)
				setDataEnseignement('list_enseignement',await Enseignement_api.read_all_enseignement())
			setData('loader',true);
		})();
	},[]);

	// detereminer les matieres d'une classe
	const [list_matiere_classe,setList_matiere_classe]=useState([]);
	useEffect(()=>{
		const matiere=list_matiere.filter(e=>e.idClasse==data['idClasse']).map(e=>({...e,id:e.idMatiere,value:e.nomMatiere}));
		setList_matiere_classe(matiere);
		if(!matiere.some(e=>e.id==data['idMatiere'])) setData('idMatiere',(matiere[0] || {id:''}).id)
	},[data['idClasse']]);

	// evaluation d'arriver
	const [list_evaluation_a,setList_evaluation_a]=useState([]);
	useEffect(()=>{
		const list=list_evaluation.filter((e,i)=>e.id>data['idEvaluation']);
		setList_evaluation_a(list)
		if(data['idEvaluation'] || (data['idEvaluation_d']==data['idEvaluation'])) setData('idEvaluation_d',(list[0] || {id:''}).id)
	},[data['idEvaluation'],list_evaluation])

	// evaluation de depart
	useEffect(()=>{
		if(data['idEvaluation_d']==data['idEvaluation']) setData('idEvaluation',(list_evaluation.find(e=>e.id!=data['idEvaluation_d']) || {id:''}).id)
	},[data['idEvaluation_d']])

	// enseignement
	useEffect(()=>{
		if(!data['idClasse'] || !data['idMatiere']) return;
		setData('idEnseignement',(dataEnseignement['list_enseignement'].find(e=>e.idClasse==data['idClasse'] && e.idMatiere==data['idMatiere']) || {_id:''})._id)
	},[data['idClasse'],data['idMatiere'],dataEnseignement['list_enseignement']])

	// soumetre le formulaire
	const handleSubmit=async(e)=>{
		setData('loader',false);
		e.preventDefault();

		// verifier
		let t=false;
		['idEvaluation_d','idEvaluation','idClasse','idMatiere'].forEach(e=>{
			if(!data[e]) t=e;
		});
		if(t){
			setData('loader',true);
			setData('error',t+' manque');
			setTimeout(()=>setData('error',''),5000);
			return;
		}
		// extraitre les note de depart
		const note=dataEleve['list_eleve']
			.filter(e=>e.idClasse==data['idClasse'] && e.Note.some(a=>a.idEnseignement==data['idEnseignement'] && a.idEvaluation==data['idEvaluation']))
			.map(e=>({idDossierEleve:e._id,...e.Note.find(a=>a.idEnseignement==data['idEnseignement'] && a.idEvaluation==data['idEvaluation']),idEvaluation:data['idEvaluation_d']}));

		// lancer la migration
		const update=[];
		for(let i=0;i<note.length;i++) update.push(await Note_api.create_note(note[i]));
		update.reverse();
		setDataEleve('list_eleve',dataEleve['list_eleve'].map(e=>{
			const res=update.find(a=>a._id==e._id);
			return res?{...res,change:Math.random()}:e
		}));
		
		setData('loader',true);
		if(setOpen) setOpen(false);
	}
	return <>
		<Form
			handleSubmit={handleSubmit}
			col_element={2}
			champs={[
				{
					node:'select',
					label:'Classe',
					options:list_classe,
					value:data['idClasse'],
					setValue:(v)=>setData('idClasse',v),
					onClick:(v)=>setData('click1',v)
				},
				{
					node:'select',
					label:'Matiere',
					options:list_matiere_classe,
					value:data['idMatiere'],
					setValue:(v)=>setData('idMatiere',v),
					onClick:(v)=>setData('click2',v)
				},
				{
					node:'select',
					label:'Evaluation de depart',
					value:data['idEvaluation'],
					options:list_evaluation,
					setValue:(v)=>setData('idEvaluation',v),
					onClick:(v)=>setData('click3',v)
				},
				{
					node:'select',
					label:'Evaluation d\'arrivé',
					value:data['idEvaluation_d'],
					options:list_evaluation_a,
					setValue:(v)=>setData('idEvaluation_d',v),
					onClick:(v)=>setData('click4',v)
				}
			]}
			// title='Migrer les notes'
			label_submit='Migrer'
			className={`
				${data['click1']?'pb-[100px]':''}
				${data['click2']?'pb-[100px]':''}
				${data['click3']?'pb-[180px]':''}
				${data['click4']?'pb-[180px]':''}
			`}
			error={data['error'] || ''}
		/>
		{!data['loader'] && <Loader/>}
	</>
}