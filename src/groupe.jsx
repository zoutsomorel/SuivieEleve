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
import Form_groupe from './components/groupe/form-groupe'
import Popup from './components/popup'
import List_groupes from './components/groupe/list-groupes'

// api
import Groupe_api from './api/groupe-api'
import Section_api from './api/section-api'
// icon
import { FiBook } from "react-icons/fi"

export default function Groupe(){
	// provider
	const {
		dataGroupe,setDataGroupe,dataSection,setDataSection
	}=use_context();
	// useState
	const [ready,setReady]=useState(false);
	// recuperer la liste des classe
	useEffect(()=>{
		(async()=>{
			if(!dataSection['list_section'].length) 
				setDataSection('list_section',await Section_api.read_all_section(true))
			setDataGroupe('list_groupe',
				(await Groupe_api.read_all_groupe()).sort((a,b)=>a.nomGroupe.localeCompare(b.nomGroupe))
			);
			setDataGroupe('filter_statut','');
			setDataGroupe('filter_section','')
			setReady(true);
		})()
	},[]);

	// resultat de la recherche
	useEffect(()=>{
		setDataGroupe('data_result',(dataGroupe['list_groupe'] || [])
			.filter(e=>(e.nomGroupe || '').indexOf(dataGroupe['search'] || '')!=-1)
			.map(e=>e.nomGroupe)
		)
	},[dataGroupe['search']])

	// liste des Groupes en fonction des filtres
	const titre=['Nom','Section','Status','action'];
	const [list_groupes,setList_groupes]=useState([]);
	useEffect(()=>{
		setList_groupes((dataGroupe['list_groupe'] || [])
			.filter(e=>(
				(dataGroupe['filter_statut']==(e.desactive?'2':'1') || dataGroupe['filter_statut']=='') && 
				(e.idSection.indexOf(dataGroupe['filter_section'])!=-1)
			))
		)
	},[dataGroupe['list_groupe'],dataGroupe['filter_statut'],dataGroupe['filter_section']]);

	// liste des groupes en fonction des segement
	const [list_groupe,setList_groupe]=useState([]);
	useEffect(()=>{
		setList_groupe(list_groupes
			.filter((item,i)=>(
				i>=(dataGroupe['segment'] || 0)*dataGroupe['pageSize'] && 
				i<((dataGroupe['segment'] || 0)*dataGroupe['pageSize'] + dataGroupe['pageSize'])
			)).map((item)=>([
				item.nomGroupe,item.nomSection,
				<div className={`${(item.desactive || false)?'text-red-500':'text-green-500'} inline-block`}>
					{!(item.desactive || false)?'Actif':'desactif'}
				</div>,
				<Mod_supp 
					active={{
						isActive:!item.desactive,
						onAct:async()=>{
							setReady(false);
							const res=await Groupe_api.update_groupe({...item,idGroupe:item._id,desactive:!item.desactive});
							setDataGroupe('list_groupe',dataGroupe['list_groupe'].map(e=>e._id==item._id?res:e));
							setReady(true);
						}
					}}
					onMod={()=>setAction('ajouter','Modifier une groupe',item)}
				/>
			]))
		)
	},[list_groupes,dataGroupe['segment']])

	// action sur le popup
	const setAction=(action='ajouter',title,groupe={})=>{
		dataGroupe['action']=action;
		dataGroupe['groupe']={...groupe}
		setDataGroupe('open_page',true);
		setDataGroupe('title_page',title || '');
	}
	
	useEffect(()=>{
		setDataGroupe('segment',0);
	},[dataGroupe['filter_section'],dataGroupe['filter_statut']])

	return <>
		<Menu_page 
			className=''
			title='Groupe'
			setOpen={dataGroupe['setOpen']}
			handleSearch={dataGroupe['handleSearch']}
			data_result={dataGroupe['data_result'] || []}
			search={dataGroupe['search'] || ''}
			onClick_result_search={(r)=>alert(r)}
			icon={<FiBook/>}
			show_search={dataGroupe['show_search'] || false}
			setShow_search={(v)=>setDataGroupe('show_search',v)}
		>
			<Add_print
				onAdd={()=>setAction('ajouter','Ajouter une ou plusieurs Groupe(s)')}
				onPrint={()=>setAction('imprimer','imprimer la liste des groupe')}
			/>
		</Menu_page>
		{/*afficher les filtres*/}
		<Filter
			open={dataGroupe['open']}
			setOpen={dataGroupe['setOpen']}
			options={[
				{
					value:dataGroupe['filter_section'],
					options:[
						{id:'',value:'Tout'},
						...(dataSection['list_section'].map(e=>({id:e._id,value:e.nomSection})))
					],
					label:'Section',
					setValue:(e)=>setDataGroupe('filter_section',e)
				},
				{
					value:dataGroupe['filter_statut'] || '',
					options:[
						{id:'',value:'Tout'},
						{id:'1',value:'Actif'},
						{id:'2',value:'Desactif'},
					],
					label:'statut',
					setValue:(e)=>setDataGroupe('filter_statut',e)
				},
			]
		}
		/>
		{/*afficher la liste des Groupes*/}
		<center>
			<div className='text-left lg:w-[900px] px-2 my-[50px]'>
				{ready?<>
					<div className='overflow-x-auto'><Table
						titres={titre}
						values={list_groupe}
						begin={(dataGroupe['segment'] || 0)*dataGroupe['pageSize']}
					/></div><br/>
					<div className='overflow-x-auto'>
						<Pagination 
							data={list_groupes}
							pageSize={dataGroupe['pageSize']}
							segment={dataGroupe['segment'] || 0} 
							setSegment={(v)=>setDataGroupe('segment',v)}
						/>
					</div>
				</>:<TableSkeleton numLine={list_groupe.length || 10} numCol={6}/>}
			</div>
		</center>
		<Popup titre={dataGroupe['title_page'] || ''} open={dataGroupe['open_page']} onClose={()=>setDataGroupe('open_page',false)}>
			<div className={`w-[90vw] ${dataGroupe['action']=='ajouter'?'md:w-[500px]':'lg:w-[900px]'} rounded`}>
				
				{dataGroupe['action']=='ajouter' && <Form_groupe 
					{...(dataGroupe['groupe'] || {})}
					setOpen={(v)=>setDataGroupe('open_page',v)}
				/>}

				{dataGroupe['action']=='imprimer' && <List_groupes 
					data={list_groupes}
					label={<>
						<Entete/>
						<br/>
						<div className='text-xl font-bold text-center py-2'>
							Liste des groupes
						</div>
					</>}
					label_excel={'List des groupes'}
				/>}	
			</div>
		</Popup>
	</>
}