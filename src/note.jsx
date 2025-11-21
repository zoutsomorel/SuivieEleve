// react
import {useState,useEffect} from 'react'

// composant
import Menu_page from './components/menu-page'
import {use_context} from './components/provider'
import Filter from './components/filter'
import Table,{TableSkeleton} from './components/table'
import Add_print from './components/add-print'
import Loader from './components/loader'
import List_notes from './components/note/list-notes'
import Popup from './components/popup'
import Entete from './components/entete'
import Form_note from './components/note/form-note'
import Migrer_note from './components/note/migrer-note'

// api
import Note_api from './api/note-api'
import Dossier_eleve_api from './api/dossier-eleve-api'
import Classe_api from './api/classe-api'
import Evaluation_api from './api/evaluation-api'
import Matiere_api from './api/matiere-api'
import Enseignement_api from './api/enseignement-api'

// icon
import { FaCut } from "react-icons/fa"

// util
import {indexOf,use_list_option} from './utils'

const per=JSON.parse(sessionStorage.getItem('personnel') || '{}');
const nivAccess=per.nivAccess || [];
const isAccess=indexOf(nivAccess,['1','0','5'])
export default function Note(){
	if(!nivAccess.length) return '';
	const [ready,setReady]=useState(false);
	const {
		dataEleve,setDataEleve,
		dataNote,setDataNote,
		dataMatiere,setDataMatiere,
		dataEvaluation,setDataEvaluation,
		dataClasse,setDataClasse,
		dataEnseignement,setDataEnseignement
	}=use_context();

	// filtre
	useEffect(()=>{
		
		(async ()=>{
			// elevation
			if(!dataEvaluation['list_evaluation'].length)
				setDataEvaluation('list_evaluation',(await Evaluation_api.read_all_evaluation()).sort((a,b)=>(a.nomEvaluation || '').toString().localeCompare((b.nomEvaluation || '').toString())));
			if(!dataEleve['list_eleve'].length)
				setDataEleve('list_eleve',(await Dossier_eleve_api.get_dossier_eleve_by_annee()).sort((a,b)=>a.nomEleve.localeCompare(b.nomEleve)));
			if(!dataEnseignement['list_enseignement'].length)
				setDataEnseignement('list_enseignement',await Enseignement_api.read_all_enseignement(true))
			setReady(true);
		})()
	},[]);

	// avoir les liste
	const [list_enseignement,setList_enseignement]=useState([]);
	useEffect(()=>{
		setList_enseignement(dataEnseignement['list_enseignement'].filter(e=>!e.desactive && (indexOf(nivAccess,'5')?e.idPersonnel==per._id:true)))
	},[dataEnseignement['list_enseignement']]);

	const [list_evaluation_actif]=use_list_option(
		dataEvaluation['list_evaluation'],'nomEvaluation',dataNote['idEvaluation'],
		(v)=>setDataNote('idEvaluation',v),true
	);


	const [list_classe_actif]=use_list_option(
		list_enseignement,['idClasse','nomClasse'],dataNote['idClasse'],
		(v)=>setDataNote('idClasse',v),true
	);


	const [list_matiere_classe,setList_matiere_classe]=useState([]);
	useEffect(()=>{
		if(!list_enseignement.length || !dataNote['idClasse']) return;
		const list=list_enseignement.filter(e=>e.idClasse==dataNote['idClasse']).map(e=>({...e,id:e.idMatiere,value:e.nomMatiere}));
		console.log(list,list_classe_actif);
		setList_matiere_classe(list);
		if(!list.some(e=>e.idMatiere==dataNote['idMatiere'])) setDataNote('idMatiere',(list[0] || {id:''}).id)
	},[list_enseignement,dataNote['idClasse']])

	// determiner l'enseignement
	useEffect(()=>{
		if(!dataNote['idClasse'] || !dataNote['idMatiere']) return;
		let idEnseignement=(list_enseignement.find(e=>e.idClasse==dataNote['idClasse'] && e.idMatiere==dataNote['idMatiere']) || {})._id
		console.log(idEnseignement,list_enseignement,dataNote['idClasse'],dataNote['idMatiere'])
		setDataNote('idEnseignement',idEnseignement)
	},[dataNote['idClasse'],dataNote['idMatiere'],list_enseignement])
	
	// liste des notes avec replisement
	const [list_eleve,setList_eleve]=useState([]);
	useEffect(()=>{
		if(!dataNote['idClasse'] || !dataEleve['list_eleve'].length) return;
		setList_eleve(dataEleve['list_eleve'].filter(e=>e.idClasse==dataNote['idClasse']));
	},[dataNote['idClasse'],ready,dataEleve['list_eleve']]);

	// sauver la note
	const is_en_eval=(e,idEn,idEv)=>{
		return e.idEnseignement==(idEn||dataNote['idEnseignement']) && e.idEvaluation==(idEv||dataNote['idEvaluation'])
	}

	const [saving,setSaving]=useState(false);
	const save_note=async ()=>{
		if(saving) return;
		setSaving(true);

		const update=[];
		for(let i=0;i<note_mod.length;i++) update.push(await Note_api.create_note(note_mod[i]));
		update.reverse();
		setDataEleve('list_eleve',dataEleve['list_eleve'].map(e=>{
			const res=update.find(a=>a._id==e._id);
			return res?{...res,change:Math.random()}:e
		}));

		setNote_mod([]);
		setSaving(false);
	}

	// liste des notes en fonction des evaluations, des segements et du filtre
	const [list_note,setList_note]=useState([]);
	const [note_mod,setNote_mod]=useState([]);

	useEffect(()=>{
		if(dataNote['idEnseignement'] && dataNote['idEvaluation']){
			setList_note(list_eleve
				.filter(e=>(e.nomEleve+''+e.prenomEleve).toLowerCase().indexOf((dataNote['search'] || '').toLowerCase())!=-1)
				.map(item=>{
					const not=((item.Note || []).filter(e=>is_en_eval(e))[0] || {note:''}).note;
					return [
						item.matricule,item.nomEleve+' '+item.prenomEleve,
						<input 
							// key={item._id+''+dataNote['idClasse']+''+dataNote['idMatiere']+''+dataNote['idEvaluation']}
							className='text-gray-500 outline-none'
							placeholder={'...'}
							value={not}
							onChange={(e)=>{
								if(!isAccess) return;
								let note=e.currentTarget.value;
								if(note>20 || isNaN(note)) return;
								const d={
									mod:Date.now(),
									idDossierEleve:item._id,
									idEvaluation:dataNote['idEvaluation'],
									idEnseignement:dataNote['idEnseignement'],
									note
								}

								// stocker les notes modifier
								const {mod}=(note_mod || []).find(e=>e.idDossierEleve==item._id && e.idEvaluation==d.idEvaluation && e.idEnseignement==d.idEnseignement) || {}
								if(mod){
									setNote_mod(note_mod.map(e=>e.mod==mod?{...e,note}:e))
								}else setNote_mod([...note_mod,d]);

								// mettre a jour dans la liste
								if((item.Note || []).some(a=>is_en_eval(a))) 
									item.Note=item.Note.map(a=>is_en_eval(a)?{...a,note}:a)
								else{
									item.Note=[
										...(item.Note||[]),
										d
									]
								}
								setList_eleve(list_eleve.map(a=>a._id==item._id?item:a));
							}}
						/>
					]
				})
			)
		}
	},[dataNote['idEnseignement'],dataNote['idEvaluation'],list_eleve,dataNote['search']])
	
	// print
	const [open,setOpen]=useState(false);
	const [label,setLabel]=useState('');
	useEffect(()=>{
		if(!dataNote['idMatiere'] || !dataNote['idClasse'] || !dataNote['idEvaluation']) return;
		setLabel(`Liste de notes de 
			${list_matiere_classe.find(e=>e.id==dataNote['idMatiere'])?.value || ''} en 
			${list_classe_actif.find(e=>e.id==dataNote['idClasse'])?.value || ''}
			de l'évaluation ${list_evaluation_actif.find(e=>e.id==dataNote['idEvaluation'])?.value || ''}
		`)
	},[dataNote['idMatiere'],dataNote['idClasse'],dataNote['idEvaluation'],list_evaluation_actif])
	const data_result=[];

	// action sur le popup
	const [action,setActions]=useState('print');
	const setAction=(label='Imprimer les notes')=>{
		setActions(label);
		setOpen(true);
	}



	// composant save
	function Save_note({className='hidden lg:flex mx-1'}){
		return <div
			onClick={()=>{
				if(!note_mod.length) return;
				save_note()
			}} 
			className={`
				${className} cursor-pointer px-5 ${note_mod.length?'bg-blue-500':'bg-blue-500/30'}
				text-white py-2 rounded-[20px]
			`}
		>
			<div className='flex items-center'>
				{/*<FaPlus className='lg:text-xl lg:pr-2'/>*/}
				S
			</div>
			<div className='items-center flex'>
				Save
			</div>
		</div>
	}

	const on_print={
		...(isAccess?{onAdd:()=>setAction('Telecharger la liste des notes')}:{})
	}


	return <>
		{/*menu de la page*/}
		<Menu_page
			handleSearch={dataNote['handleSearch']}
			search={dataNote['search']}
			title='Note'
			className=''
			data_result={data_result}
			onClick_result_search={
				(res)=>console.log(res)
			}
			icon='M'
			show_search={dataNote['show_search']}
			setShow_search={(v)=>setDataNote('show_search',v)}
			setOpen={dataNote['setOpen']}
			title_search='Rechercher une note'
		>
			{isAccess && <Save_note/>}
			<div 
				onClick={()=>setAction('Migrer les notes')}
				className='cursor-pointer flex bg-[#800080] rounded-full text-white mx-1 px-5 py-2 items-center'
			>
				<div className='px-1'><FaCut className=''/></div>
				<div className='lg:block hidden'>Migrer</div>
			</div>
			<Add_print
				{...on_print}
				onPrint={()=>setAction('Imprimer la liste des notes')}
			/>
		</Menu_page>
		{/*filtre*/}
		<Filter
			options={[
				{
					label:'Classe',
					value:dataNote['idClasse'],
					options:list_classe_actif,
					setValue:(v)=>setDataNote('idClasse',v)
				},
				{
					label:'Matiere',
					value:dataNote['idMatiere'],
					options:list_matiere_classe,
					setValue:(v)=>setDataNote('idMatiere',v)
				},
				{
					label:'Evaluation',
					value:dataNote['idEvaluation'],
					options:list_evaluation_actif,
					setValue:(v)=>setDataNote('idEvaluation',v)
				}
			]}
			setOpen={dataNote['setOpen']}
			open={dataNote['open']}
			titre="Filtrer les notes"
		/>
		{/*save*/}
		{isAccess && <Save_note className='fixed flex lg:hidden bottom-[10px] right-[10px]'/>}
		{/*liste des notes*/}
		<center>
			<div className='text-left lg:w-[900px] px-2 my-[50px]'>
				{ready?<div className='overflow-x-auto'>
					<div className='font-bold text-xl text-center pb-5'>
						{label}
					</div>
					<Table
						titres={['Matricule','Nom et prenom','Note']}
						values={list_note}
						begin={dataNote['segment'] * dataNote['pageSize']}
					/>
				</div>:<TableSkeleton numLine={5} numCol={3}/>}
			</div>
		</center>
		{saving && <Loader/>}
		<Popup titre={action} open={open} onClose={()=>{setOpen(false)}}>
			<div className={`w-[90vw] ${action.indexOf('Imprimer')!=-1?'lg:w-[800px]':'md:w-[500px]'}`}>
				{action.indexOf('Imprimer')!=-1 && <List_notes
					label={<>
						<Entete/>
						<br/>
						<div className='text-center font-bold text-xl pb-2'>{label}</div>
					</>}
					label_excel={label}
					data={list_eleve.map(item=>([
						item.matricule,
						item.nomEleve+' '+item.prenomEleve,
						((item.Note || []).filter(e=>is_en_eval(e))[0] || {note:''}).note
					]))}
				/>}
				{action.indexOf('Telecharger')!=-1 && <Form_note 
					{...dataNote}
					list_classes={list_classe_actif}
					list_evaluation={list_evaluation_actif}
					list_matiere={list_enseignement}
					setOpen={setOpen}
				/>}

				{action.indexOf('Migrer')!=-1 && <Migrer_note 
					{...dataNote}
					list_classe={list_classe_actif}
					list_evaluation={list_evaluation_actif}
					list_matiere={list_enseignement}
					setOpen={setOpen}
				/>}
			</div>
		</Popup>
	</>
}