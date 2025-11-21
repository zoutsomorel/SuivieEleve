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
import Form_role from './components/role/form-role'
import Popup from './components/popup'
import List_roles from './components/role/list-roles'
import Info_table from './components/info-table'

// api
import Role_api from './api/role-api'

// icon
import { FaUserShield } from "react-icons/fa";


export default function Role(){
	// provider
	const {
		dataRole,setDataRole,
	}=use_context()
	// useState
	const [ready,setReady]=useState(true);
	// recuperer la liste des classe
	useEffect(()=>{
		(async()=>{
			setDataRole('list_role',
				(await Role_api.read_all_role()).sort((a,b)=>a.nomRole.localeCompare(b.nomRole))
			);
			setDataRole('filter_statut','')
			setReady(true);
		})()
	},[]);

	// resultat de la recherche
	useEffect(()=>{
		setDataRole('data_result',(dataRole['list_role'] || [])
			.filter(e=>(e.nomRole || '').toLowerCase().indexOf((dataRole['search'] || '').toLowerCase())!=-1)
			.map(e=>({...e,value:e.nomRole}))
		)
	},[dataRole['search'],dataRole['list_role']])

	// liste des Roles a affiche
	const titre=['Nom','Status','action'];
	const [list_roles,setList_roles]=useState([]);
	useEffect(()=>{
		setList_roles(
			(dataRole['list_role'] || []).filter(e=>dataRole['filter_statut']==(e.desactive?'2':'1') || dataRole['filter_statut']=='')
		)
	},[dataRole['list_role'],dataRole['filter_statut']])

	// list role par segment
	const [list_role,setList_role]=useState([]);
	useEffect(()=>{
		setList_role(list_roles
			.filter((item,i)=>(
				i>=(dataRole['segment'] || 0)*dataRole['pageSize'] && 
				i<((dataRole['segment'] || 0)*dataRole['pageSize'] + dataRole['pageSize'])
			)).map((item)=>([
				item.nomRole,
				<div className={`${item.desactive?'text-red-500':'text-green-500'} inline-block`}>
					{!item.desactive?'Actif':'desactif'}
				</div>
				,
				<Mod_supp 
					active={{
						isActive:!item.desactive,
						onAct:async()=>{
							setReady(false);
							const res=await Role_api.update_role({...item,idRole:item._id,desactive:!item.desactive});
							setDataRole('list_role',dataRole['list_role'].map(e=>e._id==item._id?res:e));
							setReady(true);
						}
					}}
					onMod={()=>setAction('ajouter','Modifier une role',item)}
				/>
			]))
		)
	},[list_roles,dataRole['segment']])
	
	// action sur le popup
	const setAction=(action='ajouter',title,role={})=>{
		dataRole['action']=action;
		dataRole['role']={...role}
		setDataRole('open_page',true);
		setDataRole('title_page',title || '');
	}
	
	return <>
		<Menu_page 
			className=''
			title='Role'
			setOpen={dataRole['setOpen']}
			handleSearch={dataRole['handleSearch']}
			data_result={dataRole['data_result'] || []}
			search={dataRole['search'] || ''}
			onClick_result_search={(e)=>setAction('voir','Info sur '+e.value,e)}
			icon={<FaUserShield/>}
			show_search={dataRole['show_search'] || false}
			setShow_search={(v)=>setDataRole('show_search',v)}
		>
			<Add_print
				onAdd={()=>setAction('ajouter','Ajouter un ou plusieurs role(s)')}
				onPrint={()=>setAction('imprimer','imprimer la liste des role')}
			/>
		</Menu_page>
		{/*afficher les filtres*/}
		<Filter
			open={dataRole['open']}
			setOpen={dataRole['setOpen']}
			options={[
				{
					value:dataRole['filter_statut'] || '',
					options:[
						{id:'',value:'Tout'},
						{id:'1',value:'Actif'},
						{id:'2',value:'Desactif'},
					],
					label:'statut',
					setValue:(e)=>setDataRole('filter_statut',e)
				},
			]
		}
		/>
		{/*afficher la liste des Roles*/}
		<center>
			<div className='text-left lg:w-[900px] px-2 my-[50px]'>
				{ready?<>
					<div className='overflow-x-auto'><Table
						titres={titre}
						values={list_role}
						begin={(dataRole['segment'] || 0)*dataRole['pageSize']}
					/></div><br/>
					<div className='overflow-x-auto'>
						<Pagination 
							data={list_roles}
							pageSize={dataRole['pageSize']}
							segment={dataRole['segment'] || 0} 
							setSegment={(v)=>setDataRole('segment',v)}
						/>
					</div>
				</>:<TableSkeleton numLine={list_role.length || 10} numCol={4}/>}
			</div>
		</center>
		<Popup titre={dataRole['title_page'] || ''} open={dataRole['open_page']} onClose={()=>setDataRole('open_page',false)}>
			<div className={`w-[90vw] ${dataRole['action']=='ajouter'?'md:w-[500px]':'lg:w-[900px]'} rounded`}>
				
				{dataRole['action']=='ajouter' && <Form_role 
					{...(dataRole['role'] || {})}
					setOpen={(v)=>setDataRole('open_page',v)}
				/>}

				{dataRole['action']=='imprimer' && <List_roles 
					data={list_roles}
					label={<>
						<Entete/>
						<br/>
						<div className='text-xl font-bold text-center py-2'>
							Liste des roles
						</div>
					</>}
					label_excel={'List des roles'}
				/>}	

				{dataRole['action']=='voir' && <Info_table 
					titre={dataRole['role'].nomRole || ''}
					info={[
						...([
							['Role',dataRole['role'].nomRole],
							['Statut',<div className={`${dataRole['role'].desactive?'text-red-500':'text-green-500'} inline-block`}>
									{!dataRole['role'].desactive?'Actif':'desactif'}
								</div>
							],
							['Option',<Mod_supp 
									active={{
										isActive:!dataRole['role'].desactive,
										onAct:async()=>{
											setReady(false);
											const res=await Role_api.update_role({...dataRole['role'],idRole:dataRole['role']._id,desactive:!dataRole['role'].desactive});
											setDataRole('list_role',dataRole['list_role'].map(e=>e._id==dataRole['role']._id?res:e));
											setReady(true);
											setDataRole('open_page',false);
										}
									}}
									onMod={()=>setAction('ajouter','Modifier une role',dataRole['role'])}
								/>
							]
						].map(e=>({titre:e[0],value:e[1]})))
					]}
				/>}

			</div>
		</Popup>
	</>
}