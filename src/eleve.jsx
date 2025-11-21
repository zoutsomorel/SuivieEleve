// react
import {useState,useEffect} from 'react'

// component
	import Menu_page from './components/menu-page'
	import Table,{TableSkeleton} from './components/table'
	import Add_print from './components/add-print'
	import Mod_supp from './components/mod-supp'
	import Filter from './components/filter'
	import Popup from './components/popup'
	import {use_context} from './components/provider'
	import Form_eleve from './components/eleve/form-eleve'
	import Pagination from './components/pagination'
	import Entete from './components/entete'
	import Info_table from './components/info-table'
// eleve
	import Gestion_eleve from './components/eleve/gestion-eleve/gestion-eleve'
	import List_eleves from './components/eleve/list-eleves'


// icon
	import { PiStudent } from "react-icons/pi"

// api
	import Dossier_eleve_api from './api/dossier-eleve-api'
	import Classe_api from './api/classe-api'
	import Niveau_api from './api/niveau-api'
	import Section_api from './api/section-api'


export default function Eleve(){

	const [search,setSearch]=useState('');
	const [ready,setReady]=useState(false);
	// initialisation des providers
	const {
		dataEleve,setDataEleve,page,
		setDataClasse,dataClasse,
		dataNiveau,setDataNiveau,
		dataSection,setDataSection,
	}=use_context();
	useEffect(()=>{
		(async ()=>{
			setDataEleve('list_eleve',(await Dossier_eleve_api.get_dossier_eleve_by_annee()).sort((a,b)=>a.nomEleve.localeCompare(b.nomEleve)));
			if(!dataClasse['list_classe'].length){
				setDataClasse('list_classe',(await Classe_api.read_all_classe(false)).sort((a,b)=>a.nomClasse - a.nomClasse))
			}
			if(!dataNiveau['list_niveau'].length){
				setDataNiveau('list_niveau',(await Niveau_api.read_all_niveau(false)).sort((a,b)=>a.nomNiveau - b.nomNiveau));
			}
			if(!dataSection['list_section'].length){
				setDataSection('list_section',(await Section_api.read_all_section(false)).sort((a,b)=>a.nomSection - b.nomSection));
			}
			setReady(true);
		})()
	},[])

	const setAction=(action='ajouter',title,eleve={})=>{
		setDataEleve('action',action);
		setDataEleve('eleve',{...eleve});
		setDataEleve('open_page',true);
		setDataEleve('title_page',title || '');
	}

	dataEleve['pageSize']=dataEleve['pageSize'] || 10;
	dataEleve['segment']=dataEleve['segment'] || 0;

	// liste des eleves en fonction du filtre
	const titre=['Nom','Prenom','Genre','Classe','Niveau','Section','Status','action'];
	const [list_eleves,setList_eleves]=useState([]);
	let [title_liste,setTitle_liste]=useState('');
	useEffect(()=>{
		let list=(dataEleve['list_eleve'] || [])
			.filter(e=>(
				(e.idNiveau || '').indexOf(dataEleve['filter_niveau'] || '')!=-1 && 
				(e.idSection || '').indexOf(dataEleve['filter_section'] || '')!=-1 && 
				(e.idClasse || '').indexOf(dataEleve['filter_classe'] || '')!=-1
			))
		setList_eleves([...list]);
	},[dataEleve['list_eleve'],title_liste])

	// liste des eleves
	const [list_eleve,setList_eleve]=useState([]);
	useEffect(()=>{
		setList_eleve(list_eleves
			.filter((item,i)=>(
				i>=(dataEleve['segment'] || 0)*dataEleve['pageSize'] && 
				i<((dataEleve['segment'] || 0)*dataEleve['pageSize'] + dataEleve['pageSize'])
			))
			.map((item)=>([
				item.nomEleve,item.prenomEleve,item.genre,item.nomClasse,item.nomNiveau,item.nomSection,item.status,
				<Mod_supp 
					onMod={()=>setAction('ajouter','Modifier un eleve',item)}
					onPlus={()=>{
						setAction('gerer','Profil de l\'élève '+item.nomEleve+' '+item.prenomEleve,item)
					}}
				/>
			]))
		)
	},[list_eleves,dataEleve['segment']])

	// ACTION SUR LE FILTRE
	useEffect(()=>{
		setDataEleve('filter_classe','');
	},[dataEleve['filter_niveau']]);

	useEffect(()=>{
		setDataEleve('filter_niveau','');
	},[dataEleve['filter_section']])

	// resultat de la recherche des eleves
	dataEleve['data_result']=dataEleve['search']?
		dataEleve['list_eleve']
		.filter(e=>(e.nomEleve+e.prenomEleve).toLowerCase().indexOf(dataEleve['search'].toLowerCase())!=-1)
		.map(e=>({...e,value:e.nomEleve+' '+e.prenomEleve})):[]

	// determiner le titre de la liste
	useEffect(()=>{
		setDataEleve('segment',0);
		(async ()=>{
			if(!dataEleve['filter_section']) setTitle_liste('du lycée')
			else{
				if(!dataEleve['filter_niveau']){
					setTitle_liste('de la section '+(await Section_api.read_section(dataEleve['filter_section'])).nomSection);
					// alert(title_liste)
				}
				else{
					if(!dataEleve['filter_classe']) setTitle_liste('du niveau '+(await Niveau_api.read_niveau(dataEleve['filter_niveau'])).nomNiveau);
					else setTitle_liste('de la classe '+(await Classe_api.read_classe(dataEleve['filter_classe'])).nomClasse)
				}
			}
		})()
	},[dataEleve['filter_section'],dataEleve['filter_section'],dataEleve['filter_classe'],dataEleve['filter_niveau']])

	// alert('cool');
	return <>
		<Menu_page 
			setOpen={dataEleve['setOpen']}
			className=''
			title='Eleve'
			handleSearch={dataEleve['handleSearch']}
			data_result={dataEleve['data_result'] || []}
			search={dataEleve['search'] || ''}
			onClick_result_search={async (r)=>{
				setAction('info_table','Info sur '+r.value,r)
			}}
			icon={<PiStudent/>}
			show_search={dataEleve['show_search'] || false}
			setShow_search={(v)=>setDataEleve('show_search',v)}
		>
			<Add_print
				onAdd={()=>setAction('ajouter','Ajouter un eleve')}
				onPrint={()=>setAction('imprimer','imprimer la liste d\'élève')}
			/>
		</Menu_page>
		<div className='bg-white w-full top-[60px] my-2'>
			<Filter 
				open={dataEleve['open']}
				setOpen={dataEleve['setOpen']}
				options={[
					{
						value:dataEleve['filter_section'] || '',
						options:[
							{id:'',value:'Tout'},
							...(dataSection['list_section'] || [])
							.map(e=>({id:e._id,value:e.nomSection}))],
						label:'Section',
						setValue:(e)=>{
							setDataEleve('filter_section',e)
						}
					},
					{
						value:dataEleve['filter_niveau'] || '',
						options:dataEleve['filter_section']?[
							{id:'',value:'Tout'},
							...(dataNiveau['list_niveau'] || [])
							.filter(e=>e.idSection==dataEleve['filter_section'])
							.map(e=>({id:e._id,value:e.nomNiveau}))]:[],
						label:'Niveau',
						setValue:(e)=>{setDataEleve('filter_niveau',e)}
					},
					{
						value:dataEleve['filter_classe'] || '',
						options:(dataEleve['filter_section'] && dataEleve['filter_niveau'])?[
							{id:'',value:'Tout'},
							...(dataClasse['list_classe'] || [])
							.filter(e=>e.idNiveau==dataEleve['filter_niveau'])
							.map(e=>({id:e._id,value:e.nomClasse}))]:[],
						label:'Classe',
						setValue:(e)=>setDataEleve('filter_classe',e)
					}
				]}
			/>
		</div>
		<center>
			<div className='text-left lg:w-[900px] px-2 my-[50px]'>
				{ready?<>
					<div className='text-2xl font-bold text-center pb-2'>
						Liste des eleves {title_liste}
					</div>
					<div className='overflow-x-auto w-full'><Table
						titres={titre}
						values={list_eleve}
						begin={dataEleve['segment']*dataEleve['pageSize']}
					/></div><br/>
					<div className='overflow-x-auto'>
						<Pagination 
							data={list_eleves}
							pageSize={dataEleve['pageSize']}
							segment={dataEleve['segment']} 
							setSegment={(v)=>setDataEleve('segment',v)}
						/>
					</div>
				</>:<TableSkeleton line={10} col={5}/>}
			</div>
		</center>
		<Popup titre={dataEleve['title_page'] || ''} open={dataEleve['open_page']} onClose={()=>setDataEleve('open_page',false)}>
			<div className={`w-[90vw] ${(dataEleve['action']=='ajouter' || dataEleve['action']=='info_table')?'md:w-[500px]':'lg:w-[900px]'} rounded`}>

				{dataEleve['action']=='ajouter' && <Form_eleve 
					{...(dataEleve['eleve'] || {})}
					setOpen={(v)=>setDataEleve('open_page',v)}
				/>}

				{dataEleve['action']=='imprimer' && <List_eleves 
					data={list_eleves}
					label={<>
						<Entete/>
						<br/>
						<div className='text-xl font-bold text-center py-2'>
							Liste des eleves {title_liste}
						</div>
					</>}
					label_excel={'List eleves'}
				/>}	

				{dataEleve['action']=='gerer' && <Gestion_eleve 
					eleve={dataEleve['eleve']}
				/>}

				{dataEleve['action']=='info_table' && <Info_table 
					info={[
						{
							titre:'Nom',
							value:dataEleve['eleve'].nomEleve,
						},
						{
							titre:'Prenom',
							value:dataEleve['eleve'].prenomEleve,
						},
						{
							titre:'Genre',
							value:dataEleve['eleve'].genre,
						},
						{
							titre:'Classe',
							value:dataEleve['eleve'].nomClasse,
						},
						{
							titre:'Niveau',
							value:dataEleve['eleve'].nomNiveau,
						},
						{
							titre:'Section',
							value:dataEleve['eleve'].nomSection,
						},
						{
							titre:'Status',
							value:dataEleve['eleve'].status,
						},
						{
							titre:'Action',
							value:<Mod_supp 
								onMod={()=>setAction('ajouter','Modifier un eleve',dataEleve['eleve'])}
								onPlus={()=>{
									setAction('gerer','Profil de l\'élève '+dataEleve['eleve'].nomEleve+' '+dataEleve['eleve'].prenomEleve,dataEleve['eleve'])
								}}
								isDepend={false}
							/>
						}
					]}
				/>}

			</div>	
		</Popup>
	</>
}