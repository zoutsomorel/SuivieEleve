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
import Form_evaluation from './components/evaluation/form-evaluation'
import Popup from './components/popup'
import List_evaluations from './components/evaluation/list-evaluations'

// api
import Evaluation_api from './api/evaluation-api'

// icon
import { MdAssignment } from "react-icons/md"

export default function Evaluation(){
	// provider
	const {
		dataEvaluation,setDataEvaluation,
	}=use_context()
	// useState
	const [ready,setReady]=useState(true);
	// recuperer la liste des classe
	useEffect(()=>{
		(async()=>{
			setDataEvaluation('list_evaluation',
				(await Evaluation_api.read_all_evaluation()).sort((a,b)=>a.nomEvaluation.toString().localeCompare(b.nomEvaluation.toString()))
			);
			setDataEvaluation('filter_statut','')
			setReady(true);
		})()
	},[]);

	// resultat de la recherche
	useEffect(()=>{
		setDataEvaluation('data_result',(dataEvaluation['list_evaluation'] || [])
			.filter(e=>(e.nomEvaluation || '').toString().indexOf(dataEvaluation['search'] || '')!=-1)
			.map(e=>({...e,value:e.nomEvaluation}))
		)
	},[dataEvaluation['search']])
	
	// liste des Evaluations en fonction des filtres
	const titre=['Nom','Status','action'];
	const [list_evaluations,setList_evaluations]=useState([]);
	useEffect(()=>{
		setList_evaluations((dataEvaluation['list_evaluation'] || [])
			.filter(e=>dataEvaluation['filter_statut']==(e.desactive?'2':'1') || dataEvaluation['filter_statut']=='')
		)
	},[dataEvaluation['list_evaluation'],dataEvaluation['filter_statut']])

	// liste des evaluatins en fonction des segment
	const [list_evaluation,setList_evaluation]=useState([]);
	useEffect(()=>{
		setList_evaluation(list_evaluations
			.filter((item,i)=>(
				i>=(dataEvaluation['segment'] || 0)*dataEvaluation['pageSize'] && 
				i<((dataEvaluation['segment'] || 0)*dataEvaluation['pageSize'] + dataEvaluation['pageSize'])
			)).map((item)=>([
				item.nomEvaluation,
				<div className={`${item.desactive?'text-red-500':'text-green-500'} inline-block`}>
					{!item.desactive?'Actif':'desactif'}
				</div>,
				<Mod_supp 
					active={{
						isActive:!item.desactive,
						onAct:async()=>{
							setReady(false);
							const res=await Evaluation_api.update_evaluation({...item,idEvaluation:item._id,desactive:!item.desactive});
							setDataEvaluation('list_evaluation',dataEvaluation['list_evaluation'].map(e=>e._id==item._id?res:e));
							setReady(true);
						}
					}}
					onMod={()=>setAction('ajouter','Modifier une evaluation',item)}
				/>
			]))
		)
	},[list_evaluations,dataEvaluation['segment']]);

	// action sur le popup
	const setAction=(action='ajouter',title,evaluation={})=>{
		dataEvaluation['action']=action;
		dataEvaluation['evaluation']={...evaluation}
		setDataEvaluation('open_page',true);
		setDataEvaluation('title_page',title || '');
	}
	
	return <>
		<Menu_page 
			className=''
			title='Evaluation'
			setOpen={dataEvaluation['setOpen']}
			handleSearch={dataEvaluation['handleSearch']}
			data_result={dataEvaluation['data_result'] || []}
			search={dataEvaluation['search'] || ''}
			onClick_result_search={(r)=>alert(r)}
			icon={<MdAssignment/>}
			show_search={dataEvaluation['show_search'] || false}
			setShow_search={(v)=>setDataEvaluation('show_search',v)}
		>
			<Add_print
				onAdd={()=>setAction('ajouter','Ajouter une ou plusieurs evaluation(s)')}
				onPrint={()=>setAction('imprimer','imprimer la liste des evaluation')}
			/>
		</Menu_page>
		{/*afficher les filtres*/}
		<Filter
			open={dataEvaluation['open']}
			setOpen={dataEvaluation['setOpen']}
			options={[
				{
					value:dataEvaluation['filter_statut'] || '',
					options:[
						{id:'',value:'Tout'},
						{id:'1',value:'Actif'},
						{id:'2',value:'Desactif'},
					],
					label:'statut',
					setValue:(e)=>setDataEvaluation('filter_statut',e)
				},
			]
		}
		/>
		{/*afficher la liste des Evaluations*/}
		<center>
			<div className='text-left lg:w-[900px] px-2 my-[50px]'>
				{ready?<>
					<div className='overflow-x-auto'><Table
						titres={titre}
						values={list_evaluation}
						begin={(dataEvaluation['segment'] || 0)*dataEvaluation['pageSize']}
					/></div><br/>
					<div className='overflow-x-auto'>
						<Pagination 
							data={list_evaluations}
							pageSize={dataEvaluation['pageSize']}
							segment={dataEvaluation['segment'] || 0} 
							setSegment={(v)=>setDataEvaluation('segment',v)}
						/>
					</div>
				</>:<TableSkeleton numLine={list_evaluation.length || 10} numCol={5}/>}
			</div>
		</center>
		<Popup titre={dataEvaluation['title_page'] || ''} open={dataEvaluation['open_page']} onClose={()=>setDataEvaluation('open_page',false)}>
			<div className={`w-[90vw] ${dataEvaluation['action']=='ajouter'?'md:w-[500px]':'lg:w-[900px]'} rounded`}>
				
				{dataEvaluation['action']=='ajouter' && <Form_evaluation 
					{...(dataEvaluation['evaluation'] || {})}
					setOpen={(v)=>setDataEvaluation('open_page',v)}
				/>}

				{dataEvaluation['action']=='imprimer' && <List_evaluations 
					data={list_evaluations}
					label={<>
						<Entete/>
						<br/>
						<div className='text-xl font-bold text-center py-2'>
							Liste des evaluations
						</div>
					</>}
					label_excel={'List des evaluations'}
				/>}	
			</div>
		</Popup>
	</>
}