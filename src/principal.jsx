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
import Form_principal from './components/principal/form-principal'
import Popup from './components/popup'
import List_principals from './components/principal/list-principals'

// api
import Principal_api from './api/principal-api'
import Niveau_api from './api/niveau-api'
import Personnel_api from './api/personnel-api'
// icon
import { FiBook } from "react-icons/fi"

export default function Principal(){

	// provider
	const {
		dataPrincipal,setDataPrincipal,dataPersonnel,setDataPersonnel
	}=use_context();

	// useState
	const [ready,setReady]=useState(false);

	// recuperer la liste des classe
	useEffect(()=>{
		(async()=>{
			if(!dataPersonnel['list_personnel'].length) 
				setDataPersonnel('list_personnel',await Personnel_api.read_all_personnel(false))
			setDataPrincipal('list_principal',
				(await Principal_api.read_all_principal()).sort((a,b)=>(a.nomPersonnel || '').localeCompare(b.nomPersonnel || ''))
			);
			if(!dataPrincipal['filter_statut']) setDataPrincipal('filter_statut','');
			if(!dataPrincipal['filter_personnel']) setDataPrincipal('filter_personnel','')
			setReady(true);
		})()
	},[]);


	// liste d'option
	const [list_personnel,setList_personnel]=useState([]);
	useEffect(()=>{
		setList_personnel([
			{id:'',value:'Tout'},
			...dataPersonnel['list_personnel'].map(e=>({id:e._id,value:e.nomPersonnel}))
		])
	},[dataPersonnel['list_personnel']])
	
	// resultat de la recherche
	useEffect(()=>{
		setDataPrincipal('data_result',(dataPrincipal['list_principal'] || [])
			.filter(e=>((e.nomPersonnel || '')+''+(e.nomClasse || '')).indexOf(dataPrincipal['search'] || '')!=-1)
			.map(e=>e.nomPrincipal)
		)
	},[dataPrincipal['search']])
	
	// liste des Principals a affiche
	const titre=['Enseignant','Classe','Status','action'];
	const [list_principals,setList_principals]=useState([]);
	useEffect(()=>{
		setList_principals((dataPrincipal['list_principal'] || [])
			.filter(e=>(
				(dataPrincipal['filter_statut']==(e.desactive?'2':'1') || dataPrincipal['filter_statut']=='') && 
				(e.idPersonnel || '').indexOf(dataPrincipal['filter_personnel'] || '')!=-1
			))
		);
		setDataPrincipal('segment',0);
	},[dataPrincipal['list_principal'],dataPrincipal['filter_personnel'],dataPrincipal['filter_statut']])
	
	// liste des principals par segement
	const [list_principal,setList_principal]=useState([]);
	useEffect(()=>{
		setList_principal(list_principals
			.filter((item,i)=>(
				i>=(dataPrincipal['segment'] || 0)*dataPrincipal['pageSize'] && 
				i<((dataPrincipal['segment'] || 0)*dataPrincipal['pageSize'] + dataPrincipal['pageSize'])
			)).map((item)=>([
				item.nomPersonnel,item.nomClasse,
					<div className={`${(item.desactive || false)?'text-red-500':'text-green-500'} inline-block`}>
						{!(item.desactive || false)?'Actif':'Desactif'}
					</div>
					,
					<Mod_supp 
						active={{
							isActive:!item.desactive,
							onAct:async()=>{
								setReady(false);
								const res=await Principal_api.update_principal({...item,idPrincipal:item._id,desactive:!item.desactive});
								setDataPrincipal('list_principal',dataPrincipal['list_principal'].map(e=>e._id==item._id?res:e));
								setReady(true);
							}
						}}
						onMod={()=>setAction('ajouter','Modifier une principal',item)}
					/>
			]))
		)
	},[list_principals,dataPrincipal['segment']])
	
	// action sur le popup
	const setAction=(action='ajouter',title,principal={})=>{
		dataPrincipal['action']=action;
		dataPrincipal['principal']={...principal}
		setDataPrincipal('open_page',true);
		setDataPrincipal('title_page',title || '');
	}
	
	return <>
		<Menu_page 
			className=''
			title='Prof.Principal'
			setOpen={dataPrincipal['setOpen']}
			handleSearch={dataPrincipal['handleSearch']}
			data_result={dataPrincipal['data_result'] || []}
			search={dataPrincipal['search'] || ''}
			onClick_result_search={(r)=>alert(r)}
			icon={<FiBook/>}
			show_search={dataPrincipal['show_search'] || false}
			setShow_search={(v)=>setDataPrincipal('show_search',v)}
		>
			<Add_print
				onAdd={()=>setAction('ajouter','Ajouter une ou plusieurs principal(x)')}
				onPrint={()=>setAction('imprimer','imprimer la liste des principal')}
			/>
		</Menu_page>
		
		{/*afficher les filtres*/}
		<Filter
			open={dataPrincipal['open']}
			setOpen={dataPrincipal['setOpen']}
			options={[
				{
					value:dataPrincipal['filter_personnel'],
					options:list_personnel,
					label:'Enseignant',
					setValue:(e)=>setDataPrincipal('filter_personnel',e)
				},
				{
					value:dataPrincipal['filter_statut'] || '',
					options:[
						{id:'',value:'Tout'},
						{id:'1',value:'Actif'},
						{id:'2',value:'Desactif'},
					],
					label:'statut',
					setValue:(e)=>setDataPrincipal('filter_statut',e)
				},
			]
		}
		/>

		{/*afficher la liste des principals*/}
		<center>
			<div className='text-left lg:w-[900px] px-2 my-[50px]'>
				{ready?<>
					<div className='overflow-x-auto'><Table
						titres={titre}
						values={list_principal}
						begin={(dataPrincipal['segment'] || 0)*dataPrincipal['pageSize']}
					/></div><br/>
					<div className='overflow-x-auto'>
						<Pagination 
							data={list_principals}
							pageSize={dataPrincipal['pageSize']}
							segment={dataPrincipal['segment'] || 0} 
							setSegment={(v)=>setDataPrincipal('segment',v)}
						/>
					</div>
				</>:<TableSkeleton numLine={list_principal.length || 10} numCol={6}/>}
			</div>
		</center>
		<Popup titre={dataPrincipal['title_page'] || ''} open={dataPrincipal['open_page']} onClose={()=>setDataPrincipal('open_page',false)}>
			<div className={`w-[90vw] ${dataPrincipal['action']=='ajouter'?'md:w-[500px]':'lg:w-[900px]'} rounded`}>
				
				{dataPrincipal['action']=='ajouter' && <Form_principal 
					{...(dataPrincipal['principal'] || {})}
					setOpen={(v)=>setDataPrincipal('open_page',v)}
				/>}

				{dataPrincipal['action']=='imprimer' && <List_principals 
					data={list_principals}
					label={<>
						<Entete/>
						<br/>
						<div className='text-xl font-bold text-center py-2'>
							Liste des principals
						</div>
					</>}
					label_excel={'List des principals'}
				/>}	
			</div>
		</Popup>
	</>
}