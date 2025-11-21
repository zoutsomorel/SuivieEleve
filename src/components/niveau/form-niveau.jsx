// react
import {useState,useEffect} from 'react'
// component
import Form from '../form'
import Loader from '../loader'
import {use_context} from '../provider'
// icon
import {FaRegUser} from 'react-icons/fa';
// api
import Niveau_api from '../../api/niveau-api'
import Section_api from '../../api/section-api'
import onLine from '../../api/online'

export default function Form_niveau({
	nomNiveau,_id,setOpen,idSection
}){
	// provider
	const {dataNiveau,setDataNiveau,setDataSection,dataSection}=use_context();
	
	// state
	const [data,setDatas]=useState({nomNiveau,idNiveau:_id,idSection});
	const setData=(att,value)=>setDatas(prev=>({...prev,[att]:value}));
	
	// gestion des erreurs
	const setError=(message)=>{
		setData('loader',false);
		setData('error',Array.isArray(message)?<>{massage.map((e,i)=><div key={i}>{e}</div>)}</>:message);
		setTimeout(()=>setData('error',''),5000)
	}
	
	// submit
	const handleSubmit=async (e)=>{
		e.preventDefault();
		setData('loader',true);
		let position=1;
		if(data['idNiveau_suivant']){
			position=((await Niveau_api.read_niveau(data['idNiveau_suivant'],false)).position || 0)+1;
		}
		if(_id){
			let res=await Niveau_api.update_niveau({...data,position},'nomNiveau');
			if(typeof(Array.isArray(res)?res[0]:res)=='string') return setError(res);
			setDataNiveau('list_niveau',
				dataNiveau['list_niveau'].map(e=>e._id==res._id?res:e)
				.sort((a,b)=>a.nomNiveau.localeCompare(b.nomNiveau))
			)
		}

		else{
			let nomNiveau=data['nomNiveau'].split('\n');
			let res=await Niveau_api.create_niveau({
				...data,position,
				...(nomNiveau.length>1?{nomNiveau}:{})
			},'nomNiveau');
			if(typeof(Array.isArray(res)?res[0]:res)=='string') return setError(res);
			setDataNiveau('list_niveau',
				[...dataNiveau['list_niveau'],...(Array.isArray(res)?res:[res])].sort((a,b)=>a.nomNiveau.localeCompare(b.nomNiveau))
			)
		}

		setData('loader',false);
		if(setOpen) setOpen(false);
	}
	const [node,setNode]=useState('input');
	useEffect(()=>{
		(async()=>{
			if(!_id && (await onLine())) setNode('textarea');
			if(!dataSection['list_section'].length) setDataSection('list_section',await Section_api.read_all_section())
		})()
	},[]);
	const list_section_actif=dataSection['list_section'].filter(e=>(!e.desactif || e._id==idSection))
	data['idSection']=data['idSection'] || (list_section_actif[0] || {_id:''})._id;

	// determiner la liste des niveaux anterieure valide
	/*
		- verifier les positions valide
		- extraire les niveaux qui n'ont pas leur suivant
	*/
	const list_niveau_anterieur=[];
	let list_niveau_section=dataNiveau['list_niveau'].filter(e=>e.idSection==data['idSection'])
	const isSuivant=(niv)=>{
		let a=false;
		list_niveau_section.forEach(e=>{
			if(e.position==(parseInt(niv.position || 0)+1)) a=true;
		});
		return a;
	}
	for(let i=0;i<list_niveau_section.length;i++){
		let a=list_niveau_section[i];
		if(!isSuivant(a)) list_niveau_anterieur.push(a); 
	}
	useEffect(()=>{
		setData('idNiveau_suivant','');
	},[data['idSection']]);
	data['idNiveau_suivant']=data['idNiveau_suivant'] || (list_niveau_anterieur[0] || {_id:''})._id;
	return <>
		<Form
			className={`
				${data['click_1']?'pb-[50px]':''}
				${data['click_2']?'pb-[100px]':''}
			`}
			label_submit={!_id?'Ajouter':'Modifier'}
			error={data['error']}
			handleSubmit={handleSubmit}
			col_element={1}
			title={_id?nomNiveau:''}
			title_submit={_id?'Modifier':'Ajouter'}
			champs={[
				{		
					node:'select',
					value:data['idSection'],
					label:'Section',
					icon:<FaRegUser className='text-xl'/>,
					setValue:(v)=>setData('idSection',v),
					options:list_section_actif.map(e=>({value:e.nomSection,id:e._id})),
					onClick:(v)=>setData('click_1',v)
				},
				...(list_niveau_anterieur.length?[{		
					node:'select',
					value:data['idNiveau_suivant'],
					label:'Niveau anterieur',
					icon:<FaRegUser className='text-xl'/>,
					setValue:(v)=>setData('idNiveau_suivant',v),
					options:list_niveau_anterieur.map(e=>({value:e.nomNiveau,id:e._id})),
					onClick:(v)=>setData('click_2',v)
				}]:[]),
				{
					value:data['nomNiveau'] || '',
					label:'Nom de la niveau',
					icon:<FaRegUser className='text-xl'/>,
					setValue:(v)=>setData('nomNiveau',v)
				},
			]}
		/>
		{data['loader'] && <Loader/>}
	</>
}