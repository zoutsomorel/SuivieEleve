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
import Form_niveau from './components/niveau/form-niveau'
import Popup from './components/popup'
import List_niveaux from './components/niveau/list-niveaux'

// api
import Niveau_api from './api/niveau-api'
import Section_api from './api/section-api'
// icon
import { SiGoogleclassroom } from "react-icons/si";

export default function Niveau(){
	// provider
	const {
		dataNiveau,setDataNiveau,dataSection,setDataSection
	}=use_context();

	// useState
	const [ready,setReady]=useState(false);

	// recuperer la liste des classe
	useEffect(()=>{
		(async()=>{
			if(!dataSection['list_section'].length) 
				setDataSection('list_section',await Section_api.read_all_section(true))
			setDataNiveau('list_niveau',
				(await Niveau_api.read_all_niveau()).sort((a,b)=>(a.nomNiveau || '').localeCompare(b.nomNiveau || ''))
			);
			setDataNiveau('filter_statut','');
			setDataNiveau('filter_section','')
			setReady(true);
		})()
	},[]);

	// resultat de la recherche
	useEffect(()=>{
		setDataNiveau('data_result',(dataNiveau['list_niveau'] || [])
			.filter(e=>(e.nomNiveau || '').indexOf(dataNiveau['search'] || '')!=-1)
			.map(e=>e.nomNiveau)
		)
	},[dataNiveau['search']]);

	// liste des Niveaux en fonction des filtres
	const titre=['Nom','Position','Section','Status','action'];
	const [list_niveaux,setList_niveaux]=useState([]);
	useEffect(()=>{
		setList_niveaux((dataNiveau['list_niveau'] || [])
			.filter(e=>(
				(dataNiveau['filter_statut']==(e.desactive?'2':'1') || dataNiveau['filter_statut']=='') && 
				(e.idSection.indexOf(dataNiveau['filter_section'])!=-1)
			))
		);
		setDataNiveau('segment',0);
	},[dataNiveau['list_niveau'],dataNiveau['filter_statut'],dataNiveau['filter_section']])
	
	// liste des niveaux en fonctions du segment
	const [list_niveau,setList_niveau]=useState([]);
	useEffect(()=>{
		console.log(list_niveaux);
		setList_niveau(list_niveaux
			.filter((item,i)=>(
				i>=(dataNiveau['segment'] || 0)*dataNiveau['pageSize'] && 
				i<((dataNiveau['segment'] || 0)*dataNiveau['pageSize'] + dataNiveau['pageSize'])
			)).map((item)=>([
				item.nomNiveau,item.position,item.nomSection,
				<div className={`${item.desactive?'text-red-500':'text-green-500'} inline-block`}>
					{!item.desactive?'Actif':'Desactif'}
				</div>,
				<Mod_supp 
					active={{
						isActive:!item.desactive,
						onAct:async()=>{
							setReady(false);
							const res=await Niveau_api.update_niveau({...item,idNiveau:item._id,desactive:!item.desactive});
							setDataNiveau('list_niveau',dataNiveau['list_niveau'].map(e=>e._id==item._id?res:e));
							setReady(true);
						}
					}}
					onMod={()=>setAction('ajouter','Modifier une niveau',item)}
				/>
			]))
		)
	},[list_niveaux,dataNiveau['segment']])
	
	// action sur le popup
	const setAction=(action='ajouter',title,niveau={})=>{
		dataNiveau['action']=action;
		dataNiveau['niveau']={...niveau}
		setDataNiveau('open_page',true);
		setDataNiveau('title_page',title || '');
	}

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
			title='Niveau'
			setOpen={dataNiveau['setOpen']}
			handleSearch={dataNiveau['handleSearch']}
			data_result={dataNiveau['data_result'] || []}
			search={dataNiveau['search'] || ''}
			onClick_result_search={(r)=>alert(r)}
			icon={<SiGoogleclassroom/>}
			show_search={dataNiveau['show_search'] || false}
			setShow_search={(v)=>setDataNiveau('show_search',v)}
		>
			<Add_print
				onAdd={()=>setAction('ajouter','Ajouter un ou plusieurs niveau(x)')}
				onPrint={()=>setAction('imprimer','imprimer la liste des niveau')}
			/>
		</Menu_page>
		{/*afficher les filtres*/}
		<Filter
			open={dataNiveau['open']}
			setOpen={dataNiveau['setOpen']}
			options={[
				{
					value:dataNiveau['filter_section'],
					options:list_section,
					label:'Section',
					setValue:(e)=>setDataNiveau('filter_section',e)
				},
				{
					value:dataNiveau['filter_statut'] || '',
					options:[
						{id:'',value:'Tout'},
						{id:'1',value:'Actif'},
						{id:'2',value:'Desactif'},
					],
					label:'statut',
					setValue:(e)=>setDataNiveau('filter_statut',e)
				},
			]
		}
		/>
		{/*afficher la liste des Niveaus*/}
		<center>
			<div className='text-left lg:w-[900px] px-2 my-[50px]'>
				{ready?<>
					<div className='overflow-x-auto'><Table
						titres={titre}
						values={list_niveau}
						begin={(dataNiveau['segment'] || 0)*dataNiveau['pageSize']}
					/></div><br/>
					<div className='overflow-x-auto'>
						<Pagination 
							data={list_niveaux}
							pageSize={dataNiveau['pageSize']}
							segment={dataNiveau['segment'] || 0} 
							setSegment={(v)=>setDataNiveau('segment',v)}
						/>
					</div>
				</>:<TableSkeleton numLine={list_niveau.length || 10} numCol={6}/>}
			</div>
		</center>
		<Popup titre={dataNiveau['title_page'] || ''} open={dataNiveau['open_page']} onClose={()=>setDataNiveau('open_page',false)}>
			<div className={`w-[90vw] ${dataNiveau['action']=='ajouter'?'md:w-[500px]':'lg:w-[900px]'} rounded`}>
				
				{dataNiveau['action']=='ajouter' && <Form_niveau 
					{...(dataNiveau['niveau'] || {})}
					setOpen={(v)=>setDataNiveau('open_page',v)}
				/>}

				{dataNiveau['action']=='imprimer' && <List_niveaux 
					data={list_niveaux}
					label={<>
						<Entete/>
						<br/>
						<div className='text-xl font-bold text-center py-2'>
							Liste des niveaux
						</div>
					</>}
					label_excel={'List des niveaux'}
				/>}	
			</div>
		</Popup>
	</>
}