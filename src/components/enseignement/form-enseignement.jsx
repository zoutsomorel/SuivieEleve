import {useState,useEffect} from 'react'

// component
import Form from '../form'
import Loader from '../loader'
import {use_context} from '../provider'

// api
import Classe_api from '../../api/classe-api'
import Personnel_api from '../../api/personnel-api'
import Matiere_api from '../../api/matiere-api'
import Groupe_api from '../../api/groupe-api'
import Enseignement_api from '../../api/enseignement-api'
import online from '../../api/online'

// icon
	import { FaRegUser } from "react-icons/fa"
	import {SiGoogleclassroom} from "react-icons/si"
	import {FiBook} from "react-icons/fi"
	import {MdMenuBook} from "react-icons/md"

// utils
	import {use_list_option,indexOf} from '../../utils'


export default function Form_enseignement({
	_id,nomClasse,nomMatiere,idMatiere,idClasse,idGroupe,coefficient,idPersonnel,setOpen
}){
	const {
		dataMatiere,setDataMatiere,
		dataClasse,setDataClasse,
		dataPersonnel,setDataPersonnel,
		dataGroupe,setDataGroupe,
		dataEnseignement,setDataEnseignement
	}=use_context();
	const [data,setDatas]=useState({
		idEnseignement:_id,idMatiere,idClasse,idGroupe,coefficient,idPersonnel,
		loader:true
	});
	const setData=(att,value)=>setDatas(prev=>({...prev,[att]:value}));

	// optenir la liste des elements select
	useEffect(()=>{
		(async()=>{
			if(!dataMatiere['list_matiere'].length) 
				setDataMatiere('list_matiere',await Matiere_api.read_all_matiere(false));
			if(!dataClasse['list_classe'].length) 
				setDataClasse('list_classe',await Classe_api.read_all_classe(true));
			if(!dataPersonnel['list_personnel'].length) 
				setDataPersonnel('list_personnel',await Personnel_api.read_all_personnel(false));
			if(!dataGroupe['list_groupe'].length) 
				setDataGroupe('list_groupe',await Groupe_api.read_all_groupe(false));
			setData('loader',false);
		})()
	},[]);

	const handleSubmit=async (e)=>{
		e.preventDefault();
		setData('loader',true);
		let t=false;
		['Classe','Matiere','Personnel','Groupe'].forEach(e=>{
			if(t) return ;
			if(!data['id'+e]) t=e;
		});
		if(t){
			setData('error',t+' manque');
			setTimeout(()=>setData('error',''),5000)
			setData('loader',false);
			return;
		}
		if(_id){
			const res=await Enseignement_api.update_enseignement(data);
			setDataEnseignement('list_enseignement',
				dataEnseignement['list_enseignement'].map(e=>e._id==_id?res:e)
				.sort((a,b)=>(a.nomClasse || '').localeCompare(b.nomClasse || ''))
			)
		}else{
			const res=await Enseignement_api.create_enseignement(data);
			setDataEnseignement('list_enseignement',
				[
					...dataEnseignement['list_enseignement'],
					...(Array.isArray(res)?res:[res])
				].sort((a,b)=>(a.nomClasse || '').localeCompare(b.nomClasse || ''))
			)
		}
		setData('loader',false);
		if(setOpen) setOpen(false);
	}

	// contruire le formulaire
	const [list_classe_actif,setList_classe_actif]=use_list_option(
		dataClasse['list_classe'],'nomClasse',data['idClasse'],
		(v)=>setData('idClasse',v),true,true
	)

	const [list_enseignant,setList_enseignant]=useState([]);
	useEffect(()=>{
		setList_enseignant(dataPersonnel['list_personnel'].filter(e=>indexOf(e.nivAccess,'5')))
	},[dataPersonnel['list_personnel']])

	const [list_personnel_actif]=use_list_option(
		list_enseignant,'nomPersonnel',
		data['idPersonnel'],(v)=>setData('idPersonnel',v),true
	);

	// liste matieres dans la classe
	const [list_matiere_classe,setList_matiere_classe]=useState([]);
	useEffect(()=>{
		if(!data['idClasse']) return;

		// trouver les matieres commun a tout les classes choisit
		let mat=[];
		[...(Array.isArray(data['idClasse'])?data['idClasse']:[data['idClasse']])].map(a=>list_classe_actif.find(b=>b.id==a)).forEach((e,i)=>{
			if(!e) return;
			if(i==0) mat.push(...(e.matiere || []));
			else{
				if(mat.length==0) return;
				let m=[];
				e.matiere.forEach(a=>{
					mat.forEach(b=>{
						if(b._id==a._id) m.push(b)
					})
				});
				mat=[...m];
			}
		});

		if(!mat.some(e=>e._id==data['idMatiere']) && data['idClasse']!=idClasse){
			setData('idMatiere',undefined);
		}
		setList_matiere_classe([...mat.map(e=>({...e}))]);
	},[list_classe_actif,data['idClasse']]);

	const [list_matiere_actif,setList_matiere_actif]=useState([]);
	useEffect(()=>{
		// if(list_matiere_classe) setData('idClasse',)
		setList_matiere_actif(list_matiere_classe.map(e=>({...e,value:e.nomMatiere,id:e._id})))
		if(!data['idMatiere']){
			setData('idMatiere',(list_matiere_classe[0] || {_id:''})._id)
		}
	},[list_matiere_classe]);

	const [list_groupe_actif]=use_list_option(
		dataGroupe['list_groupe'],'nomGroupe',
		data['idGroupe'],(v)=>setData('idGroupe',v),true
	)

	const [node_classe,setNode_classe]=useState('select_multiple');
	data['idClasse']=data['idClasse'] || [(list_classe_actif[0] || {_id:''})._id];
	useEffect(()=>{
		(async ()=>{
			if(!(await online()) || _id){
				setNode_classe('select');
				if(typeof data['idClasse']=='object') setData('idClasse',data['idClasse'][0] || (list_classe_actif[0] || {_id:''})._id);
			}
		})()
	},[])
	
	return <> 
		<Form
			className={`
				${data['click_1']?'pb-[50px]':''}
				${data['click_2']?'pb-[100px]':''}
				${data['click_3']?'pb-[150px]':''}
				${data['click_4']?'pb-[150px]':''}
			`}
			label_submit={!_id?'Ajouter':'Modifier'}
			error={data['error']}
			handleSubmit={handleSubmit}
			col_element={2}
			title={_id?nomMatiere+' en '+nomClasse:''}
			title_submit={_id?'Modifier':'Ajouter'}
			champs={[
				{		
					node:node_classe,
					value:data['idClasse'],
					label:'Classe',
					icon:<SiGoogleclassroom className='text-xl'/>,
					setValue:(v)=>setData('idClasse',v),
					options:list_classe_actif,
					onClick:(v)=>setData('click_1',v)
				},
				{		
					node:'select',
					value:data['idMatiere'],
					label:'Matiere',
					icon:<FiBook className='text-xl'/>,
					setValue:(v)=>setData('idMatiere',v),
					options:list_matiere_actif,
					onClick:(v)=>setData('click_2',v)
				},
				{		
					node:'select',
					value:data['idGroupe'],
					label:'Groupe',
					icon:<MdMenuBook className='text-xl'/>,
					setValue:(v)=>setData('idGroupe',v),
					options:list_groupe_actif,
					onClick:(v)=>setData('click_3',v)
				},
				{		
					node:'select',
					value:data['idPersonnel'],
					label:'Personnel',
					icon:<FaRegUser className='text-xl'/>,
					setValue:(v)=>setData('idPersonnel',v),
					options:list_personnel_actif,
					onClick:(v)=>setData('click_4',v)
				},
				{
					value:data['coefficient'],
					required:true,
					label:'Coefficient',
					type:'number',
					icon:<FaRegUser className='text-xl'/>,
					setValue:(v)=>setData('coefficient',v)
				}
			]}
		/>
		{data['loader'] && <Loader />}
	</>
}