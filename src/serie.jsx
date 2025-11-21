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
import Form_serie from './components/serie/form-serie'
import Popup from './components/popup'
import List_series from './components/serie/list-series'

// api
import Serie_api from './api/serie-api'
import Niveau_api from './api/niveau-api'
// icon
import { FiBook } from "react-icons/fi"

export default function Serie(){
	// provider
	const {
		dataSerie,setDataSerie,dataNiveau,setDataNiveau
	}=use_context();

	// useState
	const [ready,setReady]=useState(false);

	// recuperer la liste des classe
	useEffect(()=>{
		(async()=>{
			if(!dataNiveau['list_niveau'].length) 
				setDataNiveau('list_niveau',await Niveau_api.read_all_niveau(false))
			setDataSerie('list_serie',
				(await Serie_api.read_all_serie()).sort((a,b)=>a.nomSerie.localeCompare(b.nomSerie))
			);

			// initialiser le filtre s'il elle n'existe pas
			if(!dataSerie['filter_statut']) setDataSerie('filter_statut','');
			if(!dataSerie['filter_niveau']) setDataSerie('filter_niveau','')
			setReady(true);
		})()
	},[]);

	// resultat de la recherche
	useEffect(()=>{
		setDataSerie('data_result',
			(dataSerie['list_serie'] || [])
			.filter(e=>(e.nomSerie || '').indexOf(dataSerie['search'] || '')!=-1)
			.map(e=>({value:e.nomSerie,...e}))
		)
	},[dataSerie['search']])
	
	// liste des Series a affiche
	const titre=['Nom','niveau','Status','action'];
	const [list_series,setList_series]=useState([]);
	useEffect(()=>{
		setList_series((dataSerie['list_serie'] || [])
			.filter(e=>(
				(dataSerie['filter_statut']==(e.desactive?'2':'1') || dataSerie['filter_statut']=='') && 
				([...(Array.isArray(e.idNiveau)?e.idNiveau:[e.idNiveau]),''].indexOf(dataSerie['filter_niveau'])!=-1)
			))
		);
		setDataSerie('segment',0);
	},[dataSerie['filter_statut'],dataSerie['filter_niveau'],dataSerie['list_serie']])
	
	//list des series par segment
	const [list_serie,setList_serie]=useState([]);
	useEffect(()=>{
		setList_serie(list_series
			.filter((item,i)=>(
				i>=(dataSerie['segment'] || 0)*dataSerie['pageSize'] && 
				i<((dataSerie['segment'] || 0)*dataSerie['pageSize'] + dataSerie['pageSize'])
			)).map((item)=>([
				item.nomSerie,item.niveau.map(e=>e.nomNiveau).join(' ,'),
				<div className={`${(item.desactive || false)?'text-red-500':'text-green-500'} inline-block`}>
					{!(item.desactive || false)?'Actif':'desactif'}
				</div>
				,
				<Mod_supp 
					active={{
						isActive:!item.desactive,
						onAct:async()=>{
							setReady(false);
							const res=await Serie_api.update_serie({...item,idSerie:item._id,desactive:!item.desactive});
							setDataSerie('list_serie',dataSerie['list_serie'].map(e=>e._id==item._id?res:e));
							setReady(true);
						}
					}}
					onMod={()=>setAction('ajouter','Modifier une serie',item)}
				/>
			]))
		)
	},[list_series]) 

	// action sur le popup
	const setAction=(action='ajouter',title,serie={})=>{
		dataSerie['action']=action;
		dataSerie['serie']={...serie}
		setDataSerie('open_page',true);
		setDataSerie('title_page',title || '');
	}

	// liste des filtres des niveaux
	const [list_niveau,setList_niveau]=useState([]);
	useEffect(()=>{setList_niveau(
		setList_niveau([{id:'',value:'Tout'},...dataNiveau['list_niveau'].map(e=>({id:e._id,value:e.nomNiveau}))])
	)},[dataNiveau['list_niveau']]);

	return <>
		<Menu_page 
			className=''
			title='Serie'
			setOpen={dataSerie['setOpen']}
			handleSearch={dataSerie['handleSearch']}
			data_result={dataSerie['data_result'] || []}
			search={dataSerie['search'] || ''}
			onClick_result_search={(r)=>alert(r)}
			icon={<FiBook/>}
			show_search={dataSerie['show_search'] || false}
			setShow_search={(v)=>setDataSerie('show_search',v)}
		>
			<Add_print
				onAdd={()=>setAction('ajouter','Ajouter une ou plusieurs serie(x)')}
				onPrint={()=>setAction('imprimer','imprimer la liste des serie')}
			/>
		</Menu_page>

		{/*afficher les filtres*/}
		<Filter
			open={dataSerie['open']}
			setOpen={dataSerie['setOpen']}
			options={[
				{
					value:dataSerie['filter_niveau'],
					options:list_niveau,
					label:'niveau',
					setValue:(e)=>setDataSerie('filter_niveau',e)
				},
				{
					value:dataSerie['filter_statut'] || '',
					options:[
						{id:'',value:'Tout'},
						{id:'1',value:'Actif'},
						{id:'2',value:'Desactif'},
					],
					label:'statut',
					setValue:(e)=>setDataSerie('filter_statut',e)
				},
			]
		}
		/>

		{/*afficher la liste des series*/}
		<center>
			<div className='text-left lg:w-[900px] px-2 my-[50px]'>
				{ready?<>
					<div className='overflow-x-auto'><Table
						titres={titre}
						values={list_serie}
						begin={(dataSerie['segment'] || 0)*dataSerie['pageSize']}
					/></div><br/>
					<div className='overflow-x-auto'>
						<Pagination 
							data={list_series}
							pageSize={dataSerie['pageSize']}
							segment={dataSerie['segment'] || 0} 
							setSegment={(v)=>setDataSerie('segment',v)}
						/>
					</div>
				</>:<TableSkeleton numLine={list_serie.length || 10} numCol={6}/>}
			</div>
		</center>
		<Popup titre={dataSerie['title_page'] || ''} open={dataSerie['open_page']} onClose={()=>setDataSerie('open_page',false)}>
			<div className={`w-[90vw] ${dataSerie['action']=='ajouter'?'md:w-[500px]':'lg:w-[900px]'} rounded`}>
				
				{dataSerie['action']=='ajouter' && <Form_serie 
					{...(dataSerie['serie'] || {})}
					setOpen={(v)=>setDataSerie('open_page',v)}
				/>}

				{dataSerie['action']=='imprimer' && <List_series 
					data={list_series}
					label={<>
						<Entete/>
						<br/>
						<div className='text-xl font-bold text-center py-2'>
							Liste des series
						</div>
					</>}
					label_excel={'List des series'}
				/>}	
			</div>
		</Popup>
	</>
}