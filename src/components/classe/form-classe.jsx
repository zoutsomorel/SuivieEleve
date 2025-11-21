// react
import {useState,useEffect} from 'react'

// component
import Form from '../form'
import Loader from '../loader'
import {use_context} from '../provider'

// icon
import {FaRegUser} from 'react-icons/fa';
import {SiGoogleclassroom} from 'react-icons/si'
import {GiLevelEndFlag} from 'react-icons/gi'
import {FiBook} from 'react-icons/fi'
import { MdWarning } from "react-icons/md"

// api
import Classe_api from '../../api/classe-api'
import Niveau_api from '../../api/niveau-api'
import Matiere_api from '../../api/matiere-api'
import Serie_api from '../../api/serie-api'
import onLine from '../../api/online'

// util
import {use_list_option} from '../../utils'

export default function Form_classe({
	nomClasse,_id,setOpen,idNiveau,idMatiere,desactive,idSerie
}){
	// provider
	const {
		dataClasse,setDataClasse,
		dataNiveau,setDataNiveau,
		dataMatiere,setDataMatiere,
		dataSerie,setDataSerie
	}=use_context();

	// state
	const [data,setDatas]=useState({nomClasse,idClasse:_id,idMatiere,idNiveau,desactive,idSerie});
	const setData=(att,value)=>setDatas(prev=>({...prev,[att]:value}));

	// gestion des erreurs
	const setError=(message)=>{
		setData('loader',false);
		setData('error',Array.isArray(message)?<>{message.map((e,i)=><div key={i}>{e}</div>)}</>:message);
		setTimeout(()=>setData('error',''),5000)
	}

	// submit
	const handleSubmit=async (e)=>{
		e.preventDefault();
		setData('loader',true);

		if(_id){
			let res=await Classe_api.update_classe(data,'nomClasse');
			if(typeof(Array.isArray(res)?res[0]:res)=='string') return setError(res);
			setDataClasse('list_classe',
				dataClasse['list_classe'].map(e=>e._id==res._id?res:e)
				.sort((a,b)=>a.nomClasse.localeCompare(b.nomClasse))
			)
		}

		else{
			let nomClasse=data['nomClasse'].split('\n');
			let res=await Classe_api.create_classe({
				...data,
				...(nomClasse.length>1?{nomClasse}:{})
			},'nomClasse');
			console.log(res);
			if(typeof(Array.isArray(res)?res[0]:res)=='string') return setError(res);

			setDataClasse('list_classe',
				[
					...dataClasse['list_classe'],
					...(Array.isArray(res)?res:[res])
				].sort((a,b)=>a.nomClasse.localeCompare(b.nomClasse))
			)
		}

		setData('loader',false);
		if(setOpen) setOpen(false);
	}

	// determiner le node a aplique sur les inputs et mettre a jour les niveau
	const [node,setNode]=useState('input');
	useEffect(()=>{
		(async()=>{
			if(!_id && (await onLine())) setNode('textarea');
			if(!dataNiveau['list_niveau'].length) 
				setDataNiveau('list_niveau',await Niveau_api.read_all_niveau(false));
			if(!dataMatiere['list_matiere'].length) 
				setDataMatiere('list_matiere',await Matiere_api.read_all_matiere(false));
			if(!dataSerie['list_serie'].length) 
				setDataSerie('list_serie',await Serie_api.read_all_serie(false));
		})()
	},[]);

	// determiner la liste des option des niveau
	const [list_niveau,setList_niveau]=use_list_option(
		dataNiveau['list_niveau'],'nomNiveau',
		data['idNiveau'],(v)=>setData('idNiveau',v),true
	);

	// determiner la liste des options des matieres en fonction des niveaux
	const [list_matiere_niveau,setList_matiere_niveau]=useState([]);
	useEffect(()=>{
		if(!data['idNiveau']) return;
		const {idSection}=list_niveau.find(e=>e._id==data['idNiveau']) || {};
		if(idNiveau!=data['idNiveau']) setData('idMatiere','');
		setList_matiere_niveau(dataMatiere['list_matiere'].filter(e=>e.idSection.indexOf(idSection)!=-1));
	},[list_niveau,data['idNiveau'],dataMatiere['list_matiere']]);

	// list des matieres;
	const [list_matiere,setList_matiere]=use_list_option(
		list_matiere_niveau,'nomMatiere',
		data['idMatiere'],(v)=>setData('idMatiere',v),true,true
	)

	// list serie
	const [list_serie,setList_serie]=useState([]);
	useEffect(()=>{
		if(!data['idNiveau']) return;

		const list=dataSerie['list_serie'].filter(e=>e.idNiveau.indexOf(data['idNiveau'])!=-1 && !e.desactive)
			.map(e=>({...e,id:e._id,value:e.nomSerie}))
		setList_serie(list);

		if(idNiveau!=data['idNiveau']) setData('idSerie',(list[0] || {id:''}).id)
	},[dataSerie['list_serie'],data['idNiveau']])

	return <>
		<Form
			className={`
				${data['click']?'pb-[100px]':''}
			`}
			label_submit={!_id?'Ajouter':'Modifier'}
			error={data['error']}
			handleSubmit={handleSubmit}
			col_element={1}
			title={_id?nomClasse:''}
			title_submit={_id?'Modifier':'Ajouter'}
			champs={[
				{
					node:'select',
					value:data['idNiveau'],
					label:'Niveau',
					options:list_niveau,
					icon:<GiLevelEndFlag className='text-xl'/>,
					setValue:(v)=>setData('idNiveau',v)
				},
				...(list_serie.length?[
					{
						node:'select',
						value:data['idSerie'],
						label:'Serie',
						icon:<MdWarning className='text-xl'/>,
						setValue:(v)=>setData('idSerie',v),
						options:list_serie
					}
				]:[]),
				{
					node:'select_multiple',
					value:data['idMatiere'],
					label:'Matieres',
					options:list_matiere,
					icon:<FiBook className='text-xl'/>,
					onClick:(v)=>setData('click',v),
					setValue:(v)=>setData('idMatiere',v)
				},
				{
					info:node!='textarea'?'':<div className='text-red-500 pb-2 flex items-center'><div className='px-2'><MdWarning /></div><div>Chaque ligne enregistre une classe</div></div>,
					node:node,
					value:data['nomClasse'] || '',
					label:'Nom de la classe',
					icon:<SiGoogleclassroom className='text-xl'/>,
					setValue:(v)=>setData('nomClasse',v)
				},
			]}
		/>
		{data['loader'] && <Loader/>}
	</>
}