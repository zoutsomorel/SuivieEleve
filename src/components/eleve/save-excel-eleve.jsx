import {FaTimes} from 'react-icons/fa'
import {useEffect,useState} from 'react'

// componet
import Loader from '../loader'
import Table from '../table'
import {use_context} from '../provider'

// api
import Eleve_api,{crud_eleve} from '../../api/eleve-api'
import {crud_classe} from '../../api/classe-api'

export default function Save_excel_eleve({data,titres,close}){
	// effacer les deux premieres
	data.shift();data.shift();
	const {dataEleve,setDataEleve}=use_context();
	const [is_loading,setIs_loading]=useState(false);
	const [d,setD]=useState([...data]);
	const [isValid,setIsValid]=useState(true);
	const isValide=typeof data=='string'?false:true;
	const Eff=({matricule,pos,nomClasse})=>{
		// verifier que le matricule existe
		let [isExist,setIsExist]=useState(d.some((e,i)=>e[titres.length-1]==matricule && i>pos));
		useEffect(()=>{
			(async ()=>{
				if(!isExist) isExist=(await crud_eleve.indexDb.read('matricule',matricule))[0];
				if(!isExist) isExist=!(await crud_classe.indexDb.read('nomClasse',nomClasse))[0];
				setIsExist(isExist);
			})() 
		},[]);
		useEffect(()=>{
			if(isValid && isExist) setIsValid(!isExist);
		},[isExist])
		return <div className='text-center flex flex-center items-center'>
			{isExist && <div className='text-red-500 truncate px-1'>Error</div>}
			<div><FaTimes
				onClick={()=>{setD(d.length<2?[]:d.filter((e,i)=>i!=pos));setIsValid(true)}}
				className='text-red-500 text-xl cursor-pointer'
			/></div>
		</div>
	}

	// console.log(isValid);
	// save
	const handleSave=async ()=>{
		// alert(isValid
		setIs_loading(true);
		if(!isValid){
			alert('Verifier erreurs dans le tableau');
			setIs_loading(false);
			return;
		}
		// save to server
		let post=[];
		const el=[];
		const attribute_eleve=['nomEleve','prenomEleve','genre','dateNais','lieuxNais','nomTuteur','phoneTuteur','idClasse','matricule']
		for(let i=0;i<d.length;i++){
			const e=d[i];
			post.push({});
			for(let j=0;j<attribute_eleve.length;j++){
				let att=attribute_eleve[j];
				let value=e[j];
				if(att=='genre'){
					if(value.toLowerCase().indexOf('m')==0) value='Masculin'
					if(value.toLowerCase().indexOf('f')==0) value='Feminin'
				}
				if(att=='idClasse'){
					value=(await crud_classe.indexDb.read('nomClasse',value))[0]._id;
				}
				post[i][att]=value;
			}
			el.push(await Eleve_api.create_eleve(post[i]));
		}
		setDataEleve('list_eleve',[
			...dataEleve['list_eleve'],
			...el
		].sort((a,b)=>(a.nomEleve+''+a.prenomEleve).localeCompare(b.nomEleve+''+b.prenomEleve)))
		setIs_loading(false);
		if(close) close();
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
				Liste des eleves dans le fichier excel
			</div>
			<div className='w-full overflow-auto h-[calc(80vh-150px)]'>
				<Table
					values={d.map((e,i)=>[<Eff nomClasse={e[titres.length-2]} matricule={e[titres.length-1]} pos={i}/>,...e])}
					titres={['Action',...titres]}
				/>
			</div>
		</>:data}
	</div>
	{is_loading && <Loader/>}
	</>
}