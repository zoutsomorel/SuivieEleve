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
import Form_personnel from './components/personnel/form-personnel'
import Popup from './components/popup'
import List_personnels from './components/personnel/list-personnels'

// api
import Personnel_api from './api/personnel-api'
import Role_api from './api/role-api'

// icon
import { FiBook } from "react-icons/fi"

export default function Personnel(){

	// provider
	const {
		dataPersonnel,setDataPersonnel,dataRole,setDataRole
	}=use_context();

	// useState
	const [ready,setReady]=useState(false);

	// recuperer la liste des classe
	useEffect(()=>{
		(async()=>{
			if(!dataRole['list_role'].length) 
				setDataRole('list_role',await Role_api.read_all_role(false))

			setDataPersonnel('list_personnel',
				(await Personnel_api.read_all_personnel()).filter(e=>e.nivAccess.indexOf(0)==-1).sort((a,b)=>a.nomPersonnel.localeCompare(b.nomPersonnel))
			);

			setDataPersonnel('filter_statut','');
			setDataPersonnel('filter_role','')
			setReady(true);

		})()
	},[]);

	// resultat de la recherche
	useEffect(()=>{
		setDataPersonnel('data_result',(dataPersonnel['list_personnel'] || [])
			.filter(e=>(e.nomPersonnel || '').indexOf(dataPersonnel['search'] || '')!=-1)
			.map(e=>({...e,value:e.nomPersonnel}))
		)
	},[dataPersonnel['search'],dataPersonnel['list_personnel']])

	// liste des Personnels a affiche
	const titre=['Nom','role','Status','action'];
	const [list_personnels,setList_personnels]=useState([]);
	useEffect(()=>{
		setList_personnels((dataPersonnel['list_personnel'] || [])
			.filter(e=>(
				(dataPersonnel['filter_statut']==(e.desactive?'2':'1') || dataPersonnel['filter_statut']=='') && 
				([...e.idRole,''].indexOf(dataPersonnel['filter_role'])!=-1)
			))
		);
		setDataPersonnel('segment',0);
	},[dataPersonnel['filter_role'],dataPersonnel['filter_statut'],dataPersonnel['list_personnel']])

	// liste des personnels par sections
	const [list_personnel,setList_personnel]=useState([]);
	useEffect(()=>{
		setList_personnel(list_personnels
			.filter((item,i)=>(
				i>=(dataPersonnel['segment'] || 0)*dataPersonnel['pageSize'] && 
				i<((dataPersonnel['segment'] || 0)*dataPersonnel['pageSize'] + dataPersonnel['pageSize'])
			)).map((item)=>([
				item.nomPersonnel,(item.role || []).map(e=>e.nomRole).join(' ,'),
				<div className={`${(item.desactive || false)?'text-red-500':'text-green-500'} inline-block`}>
					{!(item.desactive || false)?'Actif':'desactif'}
				</div>
				,
				<Mod_supp 
					active={{
						isActive:!item.desactive,
						onAct:async()=>{
							setReady(false);
							const res=await Personnel_api.update_personnel({...item,desactive:!item.desactive,idPersonnel:item._id});
							setDataPersonnel('list_personnel',dataPersonnel['list_personnel'].map(e=>e._id==item._id?res:e));
							setReady(true);
						}
					}}
					onMod={()=>setAction('ajouter','Modifier un personnel',item)}
				/>
			]))
		)
	},[list_personnels,dataPersonnel['segment']])
	
	// action sur le popup
	const setAction=(action='ajouter',title,personnel={})=>{
		setDataPersonnel('action',action);
		setDataPersonnel('personnel',{...personnel})
		setDataPersonnel('open_page',true);
		setDataPersonnel('title_page',title || '');
	}
	useEffect(()=>{
		setDataPersonnel('segment',0);
	},[dataPersonnel['filter_role'],dataPersonnel['filter_statut']])
	return <>
		<Menu_page 
			className=''
			title='Personnel'
			setOpen={dataPersonnel['setOpen']}
			handleSearch={dataPersonnel['handleSearch']}
			data_result={dataPersonnel['data_result'] || []}
			search={dataPersonnel['search'] || ''}
			onClick_result_search={(r)=>alert(r)}
			icon={<FiBook/>}
			show_search={dataPersonnel['show_search'] || false}
			setShow_search={(v)=>setDataPersonnel('show_search',v)}
		>
			<Add_print
				onAdd={()=>setAction('ajouter','Ajouter une ou plusieurs personnel(x)')}
				onPrint={()=>setAction('imprimer','imprimer la liste des personnel')}
			/>
		</Menu_page>
		{/*afficher les filtres*/}
		<Filter
			open={dataPersonnel['open']}
			setOpen={dataPersonnel['setOpen']}
			options={[
				{
					value:dataPersonnel['filter_role'],
					options:[
						{id:'',value:'Tout'},
						...(dataRole['list_role'].map(e=>({id:e._id,value:e.nomRole})))
					],
					label:'role',
					setValue:(e)=>setDataPersonnel('filter_role',e)
				},
				{
					value:dataPersonnel['filter_statut'] || '',
					options:[
						{id:'',value:'Tout'},
						{id:'1',value:'Actif'},
						{id:'2',value:'Desactif'},
					],
					label:'statut',
					setValue:(e)=>setDataPersonnel('filter_statut',e)
				},
			]
		}
		/>
		{/*afficher la liste des Personnels*/}
		<center>
			<div className='text-left lg:w-[900px] px-2 my-[50px]'>
				{ready?<>
					<div className='overflow-x-auto'><Table
						titres={titre}
						values={list_personnel}
						begin={(dataPersonnel['segment'] || 0)*dataPersonnel['pageSize']}
					/></div><br/>
					<div className='overflow-x-auto'>
						<Pagination 
							data={list_personnels}
							pageSize={dataPersonnel['pageSize']}
							segment={dataPersonnel['segment'] || 0} 
							setSegment={(v)=>setDataPersonnel('segment',v)}
						/>
					</div>
				</>:<TableSkeleton numLine={list_personnel.length || 10} numCol={6}/>}
			</div>
		</center>
		<Popup titre={dataPersonnel['title_page'] || ''} open={dataPersonnel['open_page']} onClose={()=>setDataPersonnel('open_page',false)}>
			<div className={`w-[90vw] ${dataPersonnel['action']=='ajouter'?'md:w-[500px]':'lg:w-[900px]'} rounded`}>
				
				{dataPersonnel['action']=='ajouter' && <Form_personnel 
					{...(dataPersonnel['personnel'] || {})}
					setOpen={(v)=>setDataPersonnel('open_page',v)}
				/>}

				{dataPersonnel['action']=='imprimer' && <List_personnels 
					data={list_personnels}
					label={<>
						<Entete/>
						<br/>
						<div className='text-xl font-bold text-center py-2'>
							Liste des personnels
						</div>
					</>}
					label_excel={'List des personnels'}
				/>}	
			</div>
		</Popup>
	</>
}