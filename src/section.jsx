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
import Form_section from './components/section/form-section'
import Popup from './components/popup'
import List_sections from './components/section/list-sections'
import Info_table from './components/info-table'

// api
import Section_api from './api/section-api'

// icon
import { SiGoogleclassroom } from "react-icons/si";
import {MdOutlineCategory} from 'react-icons/md';

export default function Section(){
	// provider
	const {
		dataSection,setDataSection,
	}=use_context()
	// useState
	const [ready,setReady]=useState(true);
	// recuperer la liste des classe
	useEffect(()=>{
		(async()=>{
			setDataSection('list_section',
				(await Section_api.read_all_section()).sort((a,b)=>a.nomSection.localeCompare(b.nomSection))
			);
			setDataSection('filter_statut','')
			setReady(true);
		})()
	},[]);

	// resultat de la recherche
	useEffect(()=>{
		setDataSection('data_result',
			(dataSection['list_section'] || [])
			.filter(e=>(e.nomSection || '').toLowerCase().indexOf((dataSection['search'] || '').toLowerCase())!=-1)
			.map(e=>({value:e.nomSection,...e}))
		)
	},[dataSection['search']])

	// liste des sections a affiche
	const titre=['Nom','Status','action'];
	const [list_sections,setList_sections]=useState([]);
	useEffect(()=>{
		setList_sections((dataSection['list_section'] || [])
			.filter(e=>dataSection['filter_statut']==(e.desactive?'2':'1') || dataSection['filter_statut']=='')
		)
	},[dataSection['list_section'],dataSection['filter_statut']]);

	// liste des sections par segments
	const [list_section,setList_section]=useState([]);
	useEffect(()=>{
		setList_section(
			list_sections
			.filter((item,i)=>(
				i>=(dataSection['segment'] || 0)*dataSection['pageSize'] && 
				i<((dataSection['segment'] || 0)*dataSection['pageSize'] + dataSection['pageSize'])
			)).map((item)=>([
				item.nomSection,
				<div className={`${item.desactive?'text-red-500':'text-green-500'} inline-block`}>
					{!item.desactive?'Actif':'desactif'}
				</div>
				,
				<Mod_supp 
					active={{
						isActive:!item.desactive,
						onAct:async()=>{
							setReady(false);
							const res=await Section_api.update_section({...item,idSection:item._id,desactive:!item.desactive});
							setDataSection('list_section',dataSection['list_section'].map(e=>e._id==item._id?res:e));
							setReady(true);
						}
					}}
					onMod={()=>setAction('ajouter','Modifier une section',item)}
				/>
			]))
		)
	},[list_sections,dataSection['segment']]);

	// action sur le popup
	const setAction=(action='ajouter',title,section={})=>{
		dataSection['action']=action;
		dataSection['section']={...section}
		setDataSection('open_page',true);
		setDataSection('title_page',title || '');
	}
	
	return <>
		<Menu_page 
			className=''
			title='Section'
			setOpen={dataSection['setOpen']}
			handleSearch={dataSection['handleSearch']}
			data_result={dataSection['data_result'] || []}
			search={dataSection['search'] || ''}
			onClick_result_search={(r)=> setAction('voir','Info sur '+r.nomSection,r)}
			icon={<MdOutlineCategory/>}
			show_search={dataSection['show_search'] || false}
			setShow_search={(v)=>setDataSection('show_search',v)}
		>
			<Add_print
				onAdd={()=>setAction('ajouter','Ajouter une ou plusieurs section(s)')}
				onPrint={()=>setAction('imprimer','imprimer la liste des section')}
			/>
		</Menu_page>
		{/*afficher les filtres*/}
		<Filter
			open={dataSection['open']}
			setOpen={dataSection['setOpen']}
			options={[
				{
					value:dataSection['filter_statut'] || '',
					options:[
						{id:'',value:'Tout'},
						{id:'1',value:'Actif'},
						{id:'2',value:'Desactif'},
					],
					label:'statut',
					setValue:(e)=>setDataSection('filter_statut',e)
				},
			]
		}
		/>
		{/*afficher la liste des Sections*/}
		<center>
			<div className='text-left lg:w-[900px] px-2 my-[50px]'>
				{ready?<>
					<div className='overflow-x-auto'><Table
						titres={titre}
						values={list_section}
						begin={(dataSection['segment'] || 0)*dataSection['pageSize']}
					/></div><br/>
					<div className='overflow-x-auto'>
						<Pagination 
							data={list_sections}
							pageSize={dataSection['pageSize']}
							segment={dataSection['segment'] || 0} 
							setSegment={(v)=>setDataSection('segment',v)}
						/>
					</div>
				</>:<TableSkeleton line={10} col={5}/>}
			</div>
		</center>
		<Popup titre={dataSection['title_page'] || ''} open={dataSection['open_page']} onClose={()=>setDataSection('open_page',false)}>
			<div className={`w-[90vw] ${dataSection['action']=='ajouter'?'md:w-[500px]':'lg:w-[900px]'} rounded`}>
				
				{dataSection['action']=='ajouter' && <Form_section 
					{...(dataSection['section'] || {})}
					setOpen={(v)=>setDataSection('open_page',v)}
				/>}

				{dataSection['action']=='imprimer' && <List_sections 
					data={list_sections}
					label={<>
						<Entete/>
						<br/>
						<div className='text-xl font-bold text-center py-2'>
							Liste des sections
						</div>
					</>}
					label_excel={'List des sections'}
				/>}

				{dataSection['action']=='voir' && <Info_table 
					titre={dataSection['section'].nomSection || ''}
					info={[
						...([
							['Section',dataSection['section'].nomSection],
							['Statut',<div className={`${dataSection['section'].desactive?'text-red-500':'text-green-500'} inline-block`}>
									{!dataSection['section'].desactive?'Actif':'desactif'}
								</div>
							],
							['Option',<Mod_supp 
									active={{
										isActive:!dataSection['section'].desactive,
										onAct:async()=>{
											setReady(false);
											const res=await Section_api.update_section({...dataSection['section'],idSection:dataSection['section']._id,desactive:!dataSection['section'].desactive});
											setdataSection('list_role',dataSection['list_section'].map(e=>e._id==dataSection['section']._id?res:e));
											setReady(true);
											setdataSection('open_page',false);
										}
									}}
									onMod={()=>setAction('ajouter','Modifier une role',dataSection['section'])}
								/>
							]
						].map(e=>({titre:e[0],value:e[1]})))
					]}
				/>}

			</div>
		</Popup>
	</>
}