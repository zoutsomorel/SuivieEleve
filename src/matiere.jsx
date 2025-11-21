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
import Form_matiere from './components/matiere/form-matiere'
import Popup from './components/popup'
import List_matieres from './components/matiere/list-matieres'

// api
import Matiere_api from './api/matiere-api'
import Section_api from './api/section-api'

// icon
import { FiBook } from "react-icons/fi"

export default function Matiere(){
	// provider
	const {
		dataMatiere,setDataMatiere,dataSection,setDataSection
	}=use_context();

	// useState
	const [ready,setReady]=useState(false);

	// recuperer la liste des classe
	useEffect(()=>{
		(async()=>{
			if(!dataSection['list_section'].length) 
				setDataSection('list_section',await Section_api.read_all_section(true))
			setDataMatiere('list_matiere',
				(await Matiere_api.read_all_matiere()).sort((a,b)=>a.nomMatiere.localeCompare(b.nomMatiere))
			);
			setDataMatiere('filter_statut','');
			setDataMatiere('filter_section','')
			setReady(true);
		})()
	},[]);

	// resultat de la recherche
	useEffect(()=>{
		setDataMatiere('data_result',(dataMatiere['list_matiere'] || [])
			.filter(e=>(e.nomMatiere || '').toLowerCase().indexOf((dataMatiere['search'] || '').toLowerCase())!=-1)
			.map(e=>({...e,value:e.nomMatiere}))
		)
	},[dataMatiere['search'],dataMatiere['list_matiere']]);

	// liste des Matieres a affiche
	const titre=['Nom','Section','Status','action'];
	const [list_matieres,setList_matieres]=useState([]);
	useEffect(()=>{
		setList_matieres((dataMatiere['list_matiere'] || [])
			.filter(e=>(
				(dataMatiere['filter_statut']==(e.desactive?'2':'1') || dataMatiere['filter_statut']=='') && 
				([...e.idSection,''].indexOf(dataMatiere['filter_section'])!=-1)
			))
		)
	},[dataMatiere['filter_section'],dataMatiere['filter_statut'],dataMatiere['list_matiere']])
	
	// liste des matieres en fonction des segments
	const [list_matiere,setList_matiere]=useState([]);
	useEffect(()=>{
		setList_matiere(list_matieres
			.filter((item,i)=>(
				i>=(dataMatiere['segment'] || 0)*dataMatiere['pageSize'] && 
				i<((dataMatiere['segment'] || 0)*dataMatiere['pageSize'] + dataMatiere['pageSize'])
			)).map((item)=>([
				item.nomMatiere,(Array.isArray(item.section)?item.section:[item.section]).map(e=>e.nomSection).join(' ,'),
				<div className={`${(item.desactive || false)?'text-red-500':'text-green-500'} inline-block`}>
					{!(item.desactive || false)?'Actif':'desactif'}
				</div>,
				<Mod_supp 
					active={{
						isActive:!item.desactive,
						onAct:async()=>{
							setReady(false);
							const res=await Matiere_api.update_matiere({...item,desactive:!item.desactive,idMatiere:item._id});
							setDataMatiere('list_matiere',dataMatiere['list_matiere'].map(e=>e._id==item._id?res:e));
							setReady(true);
						}
					}}
					onMod={()=>setAction('ajouter','Modifier une matiere',item)}
				/>
			]))
		)
	},[list_matieres,dataMatiere['segment']])
	
	// action sur le popup
	const setAction=(action='ajouter',title,matiere={})=>{
		setDataMatiere('action',action);
		setDataMatiere('matiere',{...matiere})
		setDataMatiere('open_page',true);
		setDataMatiere('title_page',title || '');
	}

	// mettre a jour le segment l'ors qu'il y'a filtre
	useEffect(()=>{
		setDataMatiere('segment',0);
	},[dataMatiere['filter_section'],dataMatiere['filter_statut']])

	// liste filter section
	const [list_section,setList_section]=useState([]);
	useEffect(()=>{
		setList_section([
			{id:'',value:'Tout'},
			...(dataSection['list_section'].map(e=>({id:e._id,value:e.nomSection})))
		])
	},[dataSection['list_section']]);

	return <>
		<Menu_page 
			className=''
			title='Matiere'
			setOpen={dataMatiere['setOpen']}
			handleSearch={dataMatiere['handleSearch']}
			data_result={dataMatiere['data_result']}
			search={dataMatiere['search']}
			onClick_result_search={(r)=>alert(r)}
			icon={<FiBook/>}
			show_search={dataMatiere['show_search'] || false}
			setShow_search={(v)=>setDataMatiere('show_search',v)}
		>
			<Add_print
				onAdd={()=>setAction('ajouter','Ajouter une ou plusieurs matiere(x)')}
				onPrint={()=>setAction('imprimer','imprimer la liste des matiere')}
			/>
		</Menu_page>
		{/*afficher les filtres*/}
		<Filter
			open={dataMatiere['open']}
			setOpen={dataMatiere['setOpen']}
			options={[
				{
					value:dataMatiere['filter_section'],
					options:list_section,
					label:'Section',
					setValue:(e)=>setDataMatiere('filter_section',e)
				},
				{
					value:dataMatiere['filter_statut'] || '',
					options:[
						{id:'',value:'Tout'},
						{id:'1',value:'Actif'},
						{id:'2',value:'Desactif'},
					],
					label:'statut',
					setValue:(e)=>setDataMatiere('filter_statut',e)
				},
			]
		}
		/>
		{/*afficher la liste des Matieres*/}
		<center>
			<div className='text-left lg:w-[900px] px-2 my-[50px]'>
				{ready?<>
					<div className='overflow-x-auto'><Table
						titres={titre}
						values={list_matiere}
						begin={(dataMatiere['segment'] || 0)*dataMatiere['pageSize']}
					/></div><br/>
					<div className='overflow-x-auto'>
						<Pagination 
							data={list_matieres}
							pageSize={dataMatiere['pageSize']}
							segment={dataMatiere['segment'] || 0} 
							setSegment={(v)=>setDataMatiere('segment',v)}
						/>
					</div>
				</>:<TableSkeleton numLine={list_matiere.length || 10} numCol={6}/>}
			</div>
		</center>
		<Popup titre={dataMatiere['title_page'] || ''} open={dataMatiere['open_page']} onClose={()=>setDataMatiere('open_page',false)}>
			<div className={`w-[90vw] ${dataMatiere['action']=='ajouter'?'md:w-[500px]':'lg:w-[900px]'} rounded`}>
				
				{dataMatiere['action']=='ajouter' && <Form_matiere 
					{...(dataMatiere['matiere'] || {})}
					setOpen={(v)=>setDataMatiere('open_page',v)}
				/>}

				{dataMatiere['action']=='imprimer' && <List_matieres 
					data={list_matieres}
					label={<>
						<Entete/>
						<br/>
						<div className='text-xl font-bold text-center py-2'>
							Liste des matieres
						</div>
					</>}
					label_excel={'List des matieres'}
				/>}	
			</div>
		</Popup>
	</>
}