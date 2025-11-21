// react
import {useState,useEffect} from 'react';
// components
import Menu_page from './components/menu-page'
import {use_context} from './components/provider'
import Add_print from './components/add-print'
import Filter from './components/filter'
import Table,{TableSkeleton} from './components/table'
import Pagination from './components/pagination'
import Mod_supp from './components/mod-supp'
import Entete from './components/entete'
import Form_enseignement from './components/enseignement/form-enseignement'
import Popup from './components/popup'
import List_enseignements from './components/enseignement/list-enseignements'

// api
import Enseignement_api from './api/enseignement-api'
import Niveau_api from './api/niveau-api'

// icon
import {FaUserTie,FaChalkboardTeacher} from 'react-icons/fa'
import { FiBook } from "react-icons/fi"
import {GiLevelEndFlag} from 'react-icons/gi'
import {MdMenuBook} from 'react-icons/md'
import { AiFillCheckCircle } from "react-icons/ai";


// utils
import {use_list_option,indexOf} from './utils'

export default function Enseignement(){
	// provider
	const {
		dataEnseignement,setDataEnseignement,dataNiveau,setDataNiveau
	}=use_context();
	// useState
	const [ready,setReady]=useState(false);
	// recuperer la liste des classe
	useEffect(()=>{
		(async()=>{
			setDataEnseignement('list_enseignement',
				(await Enseignement_api.read_all_enseignement()).sort((a,b)=>(a.nomClasse || '').localeCompare(b.nomClasse || ''))
			);
			if(!dataEnseignement['filter_statut']) setDataEnseignement('filter_statut','');
			if(!dataEnseignement['filter_niveau']) setDataEnseignement('filter_niveau','')
			setReady(true);
		})()
	},[]);

	// resultat de la recherche
	useEffect(()=>{
		setDataEnseignement('data_result',(dataEnseignement['list_enseignement'] || [])
			.filter(e=>((e.nomMatiere || '').toLowerCase()+' '+(e.nomClasse || '').toLowerCase()).indexOf(dataEnseignement['search'] || '')!=-1)
			.map(e=>({value:e.nomMatiere+' en '+e.nomClasse,...e}))
		)
	},[dataEnseignement['search']]);

	// liste des Enseignements a affiche
	const titre=['Classe','Matiere','Groupe','Enseignant','Coefficient','Statut','Action'];
	// avoir la liste des enseignement en fonction du filtre
	const [list_enseignements,setList_enseignements]=useState([]);
	useEffect(()=>{
		if(!dataEnseignement['list_enseignement'].length) return;
		setList_enseignements((dataEnseignement['list_enseignement'] || [])
			.filter(e=>(
				(dataEnseignement['filter_statut']==(e.desactive?'2':'1') || dataEnseignement['filter_statut']=='') && 
				e.idNiveau.indexOf(dataEnseignement['filter_niveau'])!=-1 && 
				e.idGroupe.indexOf(dataEnseignement['filter_groupe'])!=-1 &&
				e.idMatiere.indexOf(dataEnseignement['filter_matiere'])!=-1 &&
				e.idPersonnel.indexOf(dataEnseignement['filter_personnel'])!=-1
			))
		);
		setDataEnseignement('segment',0);
	},[
		dataEnseignement['list_enseignement'],dataEnseignement['filter_niveau'],
		dataEnseignement['filter_statut'],dataEnseignement['filter_groupe'],
		dataEnseignement['filter_matiere'],dataEnseignement['filter_personnel']
	]);

	// liste des enseignements par des enseignement par segment
	const [list_enseignement,setList_enseignement]=useState([]);
	useEffect(()=>{
		setList_enseignement(list_enseignements
			.filter((item,i)=>(
				i>=(dataEnseignement['segment'] || 0)*dataEnseignement['pageSize'] && 
				i<((dataEnseignement['segment'] || 0)*dataEnseignement['pageSize'] + dataEnseignement['pageSize'])
			)).map((item)=>([
				item.nomClasse,item.nomMatiere,item.nomGroupe,item.nomPersonnel,item.coefficient,
				<div className={`${(item.desactive || false)?'text-red-500':'text-green-500'} inline-block`}>
					{!(item.desactive || false)?'Actif':'desactif'}
				</div>
				,
				<Mod_supp 
					active={{
						isActive:!item.desactive,
						onAct:async()=>{
							setReady(false);
							const res=await Enseignement_api.update_enseignement({...item,idEnseignement:item._id,desactive:!item.desactive});
							setDataEnseignement('list_enseignement',dataEnseignement['list_enseignement'].map(e=>e._id==item._id?res:e));
							setReady(true);
						}
					}}
					onMod={()=>setAction('ajouter','Modifier un enseignement',item)}
				/>
			]))
		)
	},[list_enseignements,dataEnseignement['segment']])

	// action sur le popup
	const setAction=(action='ajouter',title,enseignement={})=>{
		setDataEnseignement('action',action);
		setDataEnseignement('enseignement',{...enseignement})
		setDataEnseignement('open_page',true);
		setDataEnseignement('title_page',title || '');
	}

	useEffect(()=>{
		setDataEnseignement('segment',0);
	},[dataEnseignement['filter_niveau'],dataEnseignement['filter_statut']])

	// liste des filtre 
	const [list_niveau]=use_list_option(
		dataEnseignement['list_enseignement'],['idNiveau','nomNiveau'],dataEnseignement['filter_niveau'],
		(v)=>setDataEnseignement('filter_niveau',v),'filter'
	);

	const [list_enseignant_filter]=use_list_option(
		dataEnseignement['list_enseignement'],['idPersonnel','nomPersonnel'],dataEnseignement['filter_personnel'],
		(v)=>setDataEnseignement('filter_personnel',v),'filter'
	)

	const [list_groupe_filter]=use_list_option(
		dataEnseignement['list_enseignement'],['idGroupe','nomGroupe'],dataEnseignement['filter_groupe'],
		(v)=>setDataEnseignement('filter_groupe',v),'filter'
	)

	const [list_matiere_filter]=use_list_option(
		dataEnseignement['list_enseignement'],['idMatiere','nomMatiere'],dataEnseignement['filter_matiere'],
		(v)=>setDataEnseignement('filter_matiere',v),'filter'
	)

	return <>
		<Menu_page 
			className=''
			title='Enseignement'
			setOpen={dataEnseignement['setOpen']}
			handleSearch={dataEnseignement['handleSearch']}
			data_result={dataEnseignement['data_result'] || []}
			search={dataEnseignement['search'] || ''}
			onClick_result_search={(r)=>alert(r)}
			icon={<FaChalkboardTeacher/>}
			show_search={dataEnseignement['show_search'] || false}
			setShow_search={(v)=>setDataEnseignement('show_search',v)}
		>
			<Add_print
				onAdd={()=>setAction('ajouter','Ajouter un enseignement')}
				onPrint={()=>setAction('imprimer','imprimer la liste des Enseignements')}
			/>
		</Menu_page>

		{/*afficher les filtres*/}
		<Filter
			titre="Filtre des enseignements"
			open={dataEnseignement['open']}
			setOpen={dataEnseignement['setOpen']}
			options={[
				{
					value:dataEnseignement['filter_niveau'],
					options:list_niveau,
					label:'Niveau',
					icon:<GiLevelEndFlag className='text-xl'/>,
					setValue:(e)=>setDataEnseignement('filter_niveau',e)
				},
				{
					value:dataEnseignement['filter_groupe'],
					options:list_groupe_filter,
					label:'Groupe',
					icon:<MdMenuBook className='text-xl'/>,
					setValue:(e)=>setDataEnseignement('filter_groupe',e)
				},
				{
					value:dataEnseignement['filter_matiere'],
					options:list_matiere_filter,
					label:'Matiere',
					icon:<FiBook className='text-xl'/>,
					setValue:(e)=>setDataEnseignement('filter_matiere',e)
				},
				{
					value:dataEnseignement['filter_personnel'],
					options:list_enseignant_filter,
					label:'Enseignant',
					icon:<FaUserTie className='text-xl'/>,
					setValue:(e)=>setDataEnseignement('filter_personnel',e)
				},
				{
					value:dataEnseignement['filter_statut'] || '',
					icon:<AiFillCheckCircle className='text-xl'/>,
					options:[
						{id:'',value:'Tout'},
						{id:'1',value:'Actif'},
						{id:'2',value:'Desactif'},
					],
					label:'statut',
					setValue:(e)=>setDataEnseignement('filter_statut',e)
				},
			]
		}
		/>
		{/*afficher la liste des Enseignements*/}
		<center>
			<div className='text-left lg:w-[900px] px-2 my-[50px]'>
				{ready?<>
					<div className='overflow-x-auto'><Table
						titres={titre}
						values={list_enseignement}
						begin={(dataEnseignement['segment'] || 0)*dataEnseignement['pageSize']}
					/></div><br/>
					<div className='overflow-x-auto'>
						<Pagination 
							data={list_enseignements}
							pageSize={dataEnseignement['pageSize']}
							segment={dataEnseignement['segment'] || 0} 
							setSegment={(v)=>setDataEnseignement('segment',v)}
						/>
					</div>
				</>:<TableSkeleton numLine={list_enseignement.length || 10} numCol={6}/>}
			</div>
		</center>
		<Popup titre={dataEnseignement['title_page'] || ''} open={dataEnseignement['open_page']} onClose={()=>setDataEnseignement('open_page',false)}>
			<div className={`w-[90vw] ${dataEnseignement['action']=='ajouter'?'md:w-[500px]':'lg:w-[900px]'} rounded`}>
				
				{dataEnseignement['action']=='ajouter' && <Form_enseignement 
					{...(dataEnseignement['enseignement'] || {})}
					setOpen={(v)=>setDataEnseignement('open_page',v)}
				/>}

				{dataEnseignement['action']=='imprimer' && <List_enseignements 
					data={list_enseignements}
					label={<>
						<Entete/>
						<br/>
						<div className='text-xl font-bold text-center py-2'>
							Liste des enseignements
						</div>
					</>}
					label_excel={'List des enseignements'}
				/>}	
			</div>
		</Popup>
	</>
}