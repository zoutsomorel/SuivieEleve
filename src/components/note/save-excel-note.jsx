import {FaTimes} from 'react-icons/fa'
import {useEffect,useState} from 'react'

// componet
import Loader from '../loader'
import Table from '../table'
import {use_context} from '../provider'

// api
import Note_api from '../../api/note-api'
import Eleve_api,{crud_eleve} from '../../api/eleve-api'
import {crud_classe} from '../../api/classe-api'

export default function Save_excel_note({data,titres,close}){
	// effacer les deux premieres
	data.shift();data.shift();
	const {dataEleve,setDataEleve}=use_context();
	const [is_loading,setIs_loading]=useState(false);
	const [d,setD]=useState([...data]);
	console.log(d);
	const [isValid,setIsValid]=useState(true);
	const isValide=typeof data=='string'?false:true;

	// examiner et effacer une line
	const Eff=({matricule,pos,nomClasse})=>{
		// verifier que le matricule existe
		let [isExist,setIsExist]=useState(d.some((e,i)=>e[0]==matricule && i>pos));
		const [error,setError]=useState(isExist?'Matricule doublée':'');
		useEffect(()=>{
			(async ()=>{
				if(!isExist){
					isExist=!(await crud_eleve.indexDb.read('matricule',matricule))[0];
					if(isExist) setError('Matricule inexistant')
				}
				if(!isExist){
					isExist=!(await crud_classe.indexDb.read('nomClasse',nomClasse))[0];
					if(isExist) setError('Classe inexistant')
				}
				setIsExist(isExist);
			})() 
		},[]);
		useEffect(()=>{
			if(isValid && isExist) setIsValid(!isExist);
		},[isExist])
		return <div className='text-center flex flex-center items-center'>
			{isExist && <div className='text-red-500 truncate px-1'>{error}</div>}
			<div className='flex justify-end flex-1'><FaTimes
				onClick={()=>{setD(d.length<2?[]:d.filter((e,i)=>i!=pos));setIsValid(true)}}
				className='text-red-500 text-xl cursor-pointer'
			/></div>
		</div>
	}

	// savegarder les notes
	const handleSave=async ()=>{
		// alert(isValid
		setIs_loading(true);
		if(!isValid){
			alert('Verifier erreurs dans le tableau');
			setIs_loading(false);
			return;
		}
		await save_note();
		if(close) close();
	}

	const save_note=async ()=>{		
		const update=await Promise.all(d.filter(e=>e[e.length-2]!='').map(e=>Note_api.create_note({
			idDossierEleve:e[e.length-1],
			note:e[e.length-2]
		})));
		let tab=[...dataEleve['list_eleve']]
		for(let i=0;i<tab.length;i++){
			let e=tab[i];
			let res=update.filter(a=>a._id==e._id)[0]
			if(res) tab[i]={...res}
		}
		setDataEleve('list_eleve',tab);
		setIs_loading(false)
	}
	return <><div className={`${isValide?'':'bg-red rounded-full py-2 text-center'}`}>
		{isValide?<>
			<div className='flex sticky top-0 pb-2 border-gray-300 border-b'>
				<div className='inline-block'>
					<div 
						onClick={handleSave}
						className='cursor-pointer text-white flex pointer items-center bg-blue-500 px-5 py-2 rounded-full'
					>
						<div></div>
						<div>Save</div>
					</div>
				</div>
			</div>
			<div className='text-center font-bold text-xl py-2'>
				Liste des notes dans le fichier excel
			</div>
			<div className='w-full overflow-auto h-[calc(80vh-150px)]'>
				<Table
					values={d.map((e,i)=>[<Eff nomClasse={e[2]} matricule={e[0]} pos={i}/>,...(e.filter((a,i)=>i!=e.length-1))])}
					titres={['Action',...titres]}
				/>
			</div>
		</>:data}
	</div>
	{is_loading && <Loader/>}
	</>
}