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
import Popup from './components/popup'
import Entete from './components/entete'

// classe
import List_classes from './components/classe/list-classes'
import Form_classe from './components/classe/form-classe'
// api
import Classe_api from './api/classe-api'
import Niveau_api from './api/niveau-api'
import Section_api from './api/section-api'
// icon
import { SiGoogleclassroom } from "react-icons/si";

// util
import {indexOf} from './utils'
const per=JSON.parse(sessionStorage.getItem('personnel') || '{}');
const nivAccess=per.nivAccess || [];
const isAccess=indexOf(nivAccess,['1','0'])

export default function Classe(){
	// provider
const {
		dataClasse,setDataClasse,
		dataSection,setDataSection,
		dataNiveau,setDataNiveau
	}=use_context()
	// useState
	const [ready,setReady]=useState(false);
	const setAction=(action='ajouter',title,classe={})=>{
		setDataClasse('action',action);
		setDataClasse('classe',{...classe})
		setDataClasse('open_page',true);
		setDataClasse('title_page',title || '');
	}
	// recuperer la liste des classe
	useEffect(()=>{
		(async()=>{
			if(!dataSection['list_section'].length){
				setDataSection('list_section',await Section_api.read_all_section(false));
			}
			if(!dataNiveau['list_niveau'].length){
				setDataNiveau('list_niveau',await Niveau_api.read_all_niveau(false));
			}
			setDataClasse('list_classe',(await Classe_api.read_all_classe(true)).
				sort((a,b)=>(a.nomClasse || '').toString().localeCompare((b.nomClasse || '').toString()))
			);
			if(!dataClasse['filter_section']) setDataClasse('filter_section','');
			if(!dataClasse['filter_niveau']) setDataClasse('filter_niveau','');
			setReady(true);
			if(!dataClasse['filter_statut']) setDataClasse('filter_statut','')
		})()
	},[]);

	// resultat de la recherche
	useEffect(()=>{
		setDataClasse('data_result',
			(dataClasse['list_classe'] || [])
				.filter(e=>(e.nomClasse || '').toLowerCase().indexOf((dataClasse['search'] || '').toLowerCase())!=-1)
				.map(e=>({...e,value:e.nomClasse}))
		);
	},[dataClasse['search'],dataClasse['list_classe']]);

	// mettre les donnes du filtre
	useEffect(()=>{
		setDataClasse('filter_niveau','');
	},[dataClasse['filter_section']])

	// liste des classes a affiche
	const titre=['Nom','Niveau','Section','Matieres','Status',...(isAccess?['action']:[])];
	const [list_classes,setList_classes]=useState([]);
	useEffect(()=>{
		setList_classes((dataClasse['list_classe'] || [])
			.filter(e=>(
				(e.idNiveau || '').indexOf(dataClasse['filter_niveau'] || '')!=-1 && 
				(e.idSection || '').indexOf(dataClasse['filter_section'] || '')!=-1 &&
				(dataClasse['filter_statut']==(e.desactive?'2':'1') || dataClasse['filter_statut']=='')
			))
		)
	},[dataClasse['filter_section'],dataClasse['filter_niveau'],dataClasse['filter_statut'],dataClasse['list_classe']])

	// liste des classes par segement
	const [list_classe,setList_classe]=useState([]);
	useEffect(()=>{
		setList_classe(list_classes
			.filter((item,i)=>(
				i>=(dataClasse['segment'] || 0)*dataClasse['pageSize'] && 
				i<((dataClasse['segment'] || 0)*dataClasse['pageSize'] + dataClasse['pageSize'])
			)).map((item)=>([
				item.nomClasse,item.nomNiveau,item.nomSection,
				(item.matiere || []).map(e=>e.nomMatiere).join(' ,'),
				<div className={`${(item.desactive || false)?'text-red-500':'text-green-500'} inline-block`}>
					{!(item.desactive || false)?'Actif':'desactif'}
				</div>,
				...(isAccess?[<Mod_supp 
					onMod={()=>setAction('ajouter','Modifier un classe',item)}
					active={{
						isActive:!item.desactive,
						onAct:async()=>{
							setReady(false);
							const res=await Classe_api.update_classe({...item,idClasse:item._id,desactive:!item.desactive});
							setDataClasse('list_classe',dataClasse['list_classe'].map(e=>e._id==item._id?res:e));
							setReady(true);
						}
					}}
				/>]:[])
			]))
		)
	},[list_classes,dataClasse['segment']])

	// liste niveau et section
	let [list_section,setList_section]=useState([]);
	useEffect(()=>{
		setList_section([
			{id:'',value:'Tout'},
			...dataSection['list_section'].map(e=>({id:e._id,value:e.nomSection}))
		]);
	},[dataSection['list_section']])

	// liste des niveaux
	const [list_niveau,setList_niveau]=useState([]);
	useEffect(()=>{
		setList_niveau([
			{id:'',value:'Tout'},
			...dataNiveau['list_niveau'].filter(e=>e.idSection==dataClasse['filter_section'])
			.map(e=>({id:e._id,value:e.nomNiveau}))
		])
	},[dataClasse['filter_section'],dataNiveau['list_niveau']])

	// determiner le nom de la liste
	let [title_liste,setTitle_liste]=useState('');
	useEffect(()=>{
		(async ()=>{
			if(!dataClasse['filter_section']) setTitle_liste('du lycée')
			else{
				if(!dataClasse['filter_niveau']){
					setTitle_liste('de la section '+(await Section_api.read_section(dataClasse['filter_section'])).nomSection);
				}else{
					setTitle_liste('du niveau '+(list_niveau.find(e=>e.id==dataClasse['filter_niveau'])).value)
				}
			}
		})()
	},[dataClasse['filter_section'],dataClasse['filter_niveau']])

	const onAdd={
		...(isAccess?{onAdd:()=>setAction('ajouter','Ajouter une ou plusieurs classe(s)')}:{})
	}
	return <>
		<Menu_page 
			setOpen={dataClasse['setOpen']}
			className=''
			title='Classe'
			handleSearch={dataClasse['handleSearch']}
			data_result={dataClasse['data_result']}
			search={dataClasse['search'] || ''}
			onClick_result_search={(r)=>alert(r)}
			icon={<SiGoogleclassroom/>}
			show_search={dataClasse['show_search'] || false}
			setShow_search={async (r)=>{
				setAction('info_table','Info sur '+r.value,r)
			}}
		>
			<Add_print
				{...onAdd}
				onPrint={()=>setAction('imprimer','imprimer la liste des classe')}
			/>
		</Menu_page>
		<div className='bg-white w-full top-[60px] my-2'>
			<Filter 
				open={dataClasse['open']}
				setOpen={dataClasse['setOpen']}
				titre={'Filtre des classes'}
				options={[
					{
						value:dataClasse['filter_section'] || '',
						options:list_section,
						label:'Section',
						setValue:(e)=>setDataClasse('filter_section',e)
					},
					{
						value:dataClasse['filter_niveau'] || '',
						options:dataClasse['filter_section']?list_niveau:[],
						label:'Niveau',
						setValue:(e)=>setDataClasse('filter_niveau',e)
					},
					{
						value:dataClasse['filter_statut'] || '',
						options:[
							{id:'',value:'Tout'},
							{id:'1',value:'Actif'},
							{id:'2',value:'Desactif'},
						],
						label:'Statut',
						setValue:(e)=>setDataClasse('filter_statut',e)
					}
				]}
			/>
		</div>
		{/*afficher la liste des classes*/}
		<center>
			<div className='text-left lg:w-[900px] px-2 my-[50px]'>
				{ready?<>
					<div className='text-xl font-bold text-center py-2'>
						Liste des classes {title_liste}
					</div>
					<div className='overflow-x-auto'><Table
						titres={titre}
						values={list_classe}
						begin={(dataClasse['segment'] || 0)*dataClasse['pageSize']}
					/></div><br/>
					<div className='overflow-x-auto'>
						<Pagination 
							data={list_classes}
							pageSize={dataClasse['pageSize']}
							segment={dataClasse['segment'] || 0} 
							setSegment={(v)=>setDataClasse('segment',v)}
						/>
					</div>
				</>:<TableSkeleton numLine={(list_classe.length || 0)+10} numCol={5}/>}
			</div>
		</center>
		<Popup titre={dataClasse['title_page'] || ''} open={dataClasse['open_page']} onClose={()=>setDataClasse('open_page',false)}>
			<div className={`w-[90vw] ${dataClasse['action']=='ajouter'?'md:w-[500px]':'lg:w-[900px]'} rounded`}>

				{dataClasse['action']=='ajouter' && <Form_classe 
					{...(dataClasse['classe'] || {})}
					setOpen={(v)=>setDataClasse('open_page',v)}
				/>}

				{dataClasse['action']=='imprimer' && <List_classes 
					data={list_classes}
					label={<>
						<Entete/>
						<br/>
						<div className='text-xl font-bold text-center py-2'>
							Liste des classes {title_liste}
						</div>
					</>}
					label_excel={'List classes'}
				/>}	

			</div>	
		</Popup>
	</>
}