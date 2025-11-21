// react
import {useState,useEffect,useRef} from 'react'
import { useReactToPrint } from "react-to-print";

// api
import Bulletin_api from './api/bulletin-api';
import Evaluation_api from './api/evaluation-api';
import Classe_api from './api/classe-api';
import Dossier_eleve_api from './api/dossier-eleve-api'
import Ecole_api from './api/ecole-api'
import Annee_api from './api/annee-api'

// element
import Bulletin from './components/bulletin/Bulletin';
import SelectSearch from './components/select';
import Filter from './components/filter'
import {use_context} from './components/provider'
import Menu_page from './components/menu-page'
import Add_print from './components/add-print'
import Pagination from './components/pagination'

// icon
import { FaFilePdf } from "react-icons/fa6"
import {MdRefresh} from "react-icons/md"

export const evaluation=['0','1','2','3','4','5',['0','1'],['2','3'],['4','5'],['0','1','2','3','4','5']].map((e,i)=>{
	if(i<6) return {id:e,value:'Evaluation '+(i+1)}
	if(i>5 && i<9) return {id:e,value:'Trimestre '+(i%5)}
	if(i>8) return {id:e,value:'Annuelle'}
});

export async function evaluatio(){
	let evale=(await Evaluation_api.read_all_evaluation(false)).sort((a,b)=>(a.nomEvaluation || '').toString().localeCompare(b.nomEvaluation || '').toString());
	return [
		...evale.map((e,i)=>({id:(i+1),_id:e._id,value:'Evaluation '+e.nomEvaluation})),
		...[2,4,6].map((pos,i)=>({
			id:7+i,
			_id:evale.filter((e)=>parseInt(e.nomEvaluation)<=pos && parseInt(e.nomEvaluation)>(pos-2)).map((e)=>e._id),
			value:'Trimestre '+(pos/2)
		})),
		{
			id:10,
			value:'Annuelle',
			_id:evale.map((e)=>e._id)
		}
	]
}

export async function evaluatios(){
	return ['0','1','2','3','4','5',['0','1'],['2','3'],['4','5'],['0','1','2','3','4','5']].map((e,i)=>{
		if(i<6) return {id:e,value:'Evaluation '+(i+1)}
		if(i>5 && i<9) return {id:e,value:'Trimestre '+(i%5)}
		if(i>8) return {id:e,value:'Annuelle'}
	});
}

export default function Page_bulletin({select,setSelect}){
	const {
		dataClasse,setDataClasse,
		dataBulletin,setDataBulletin,
		dataEvaluation,setDataEvaluation,
	} = use_context()
	const [annee,setAnnee]=useState(0);
	const [evaluation,setEvaluation]=useState([])
	const [ecole,setEcole]=useState({});
	const [init,setInit]=useState(false);

	// avoir les liste
	useEffect(()=>{
		(async()=>{
			setEvaluation(await evaluatio());
			if(!dataClasse['list_classe'].length) setDataClasse('list_classe',await Classe_api.read_all_classe(false))
			setEcole(await Ecole_api.read_ecole())
			setAnnee((await Annee_api.read_annee()).annee)
			setInit(true);
		})()
	},[])

	// liste des classes
	const [list_classe,setList_classe]=useState();
	useEffect(()=>{
		setList_classe(dataClasse['list_classe'].map(e=>({...e,id:e._id,value:e.nomClasse})));
		if(!dataBulletin['idClasse']) setDataBulletin('idClasse',(dataClasse['list_classe'][0] || {_id:''})._id)
	},[dataClasse['list_classe']])

	// avoir les filtres
	useEffect(()=>{
		if(!init) return;
		if(!dataBulletin['idClasse']) setDataBulletin('idClasse',(dataClasse['list_classe'][0] || {_id:''})._id)
		if(!dataBulletin['idEvaluation']) setDataBulletin('idEvaluation',(evaluation[0] || {id:''}).id)
	},[init])

	// avoir la liste des eleves en fonction de la classe
	const [actu,setActu]=useState({actu:false,change:true});
	useEffect(()=>{
		if(!dataBulletin['idClasse'] || !dataBulletin['idEvaluation'] || !evaluation.length || !actu.change || !init) return;
		setInit(false);
		Bulletin_api.getBulletinEleve('',dataBulletin['idClasse'],evaluation[dataBulletin['idEvaluation']-1]._id,true,actu.actu).then(data=>{
			setDataBulletin('list_bulletin',data);
			setInit(true);
			setActu({actu:false,change:false});
			setDataBulletin('segment',0);
		})
	},[dataBulletin['idClasse'],dataBulletin['idEvaluation'],evaluation,true,actu]);

	// liste des bulletins par pages 
	const [list_bulletin,setList_bulletin]=useState([]);
	const [key,setKey]=useState(Date.now());
	useEffect(()=>{
		setKey(Date.now());
		setList_bulletin(dataBulletin['list_bulletin'].filter((e,i)=>i>5*dataBulletin['segment'] && i<(5*dataBulletin['segment']+5)))
	},[dataBulletin['list_bulletin'],dataBulletin['segment']])

	// print
	const ref=useRef(null);
	let bul=dataBulletin['list_bulletin'][0] || {};
	const handlePrint=useReactToPrint({
		contentRef:ref,
		documentTitle:'Bulletin '+(bul.nomEval || '')+' de '+(bul.nomClasse || '')
	})
	return <>
		<Menu_page
			handleSearch={(e)=>setDataBulletin('search',e.currentTarget.value)}
			search={dataBulletin['search']}
			title={"Bulletin"}
			className=''
			data_result={[]}
			onClick_result_search={(bull)=>{}}
			icon={'M'}
			show_search={dataBulletin['show_search']}
			setShow_search={(v)=>setDataBulletin('show_search',v)}
			setOpen={dataBulletin['setOpen']}
			title_search={'Recherche un bulletin'}
		>
			<div
				onClick={()=>{
					setActu({actu:true,change:true});
				}}
				className='flex mx-1 rounded-full bg-blue-500 text-white px-5 py-2 items-center'
			>
				<div className='px-1'><MdRefresh className='text-xl'/></div>
				<div className='lg:flex hidden '>Actualiser</div>
			</div>
			<div
				onClick={handlePrint}
				className='flex mx-1 rounded-full bg-red-500 text-white px-5 py-2 items-center'
			>
				<div className='px-1'><FaFilePdf className='text-xl'/></div>
				<div className='lg:flex hidden '>Imprimer</div>
			</div>

		</Menu_page>

		{/*filtre*/}
		<Filter
			setOpen={dataBulletin['setOpen']}
			open={dataBulletin['open']}
			options={[
				{
					label:'Classe',
					options:list_classe,
					value:dataBulletin['idClasse'] || '',
					setValue:(v)=>{
						setActu({actu:false,change:true});
						setDataBulletin('idClasse',v)
						// setTimeout(()=>setDataBulletin('idClasse',v),100)
					}
				},
				{
					label:'Evaluation',
					options:evaluation,
					value:dataBulletin['idEvaluation'],
					setValue:(v)=>{
						setActu({actu:false,change:true});
						setDataBulletin('idEvaluation',v)
					}
				}
			]}
		/>
		<center>
			<div className='lg:w-[800px] w-full text-start'>
				{(init && dataBulletin['idClasse'] && dataBulletin['idEvaluation'])?<>
					<div ref={ref} key={key}>
						{(list_bulletin || []).map((e,i)=><Bulletin
							key={i}
							eleve={e}
							annee={annee}
							ecole={ecole}
						/>)}
					</div>
					<div className='overflow-auto w-full'>
						<Pagination
							data={dataBulletin['list_bulletin']}
							segment={dataBulletin['segment']}
							setSegment={(v)=>setDataBulletin('segment',v)}
						/>
					</div>	
				</>:<>
					{[1,1,1,1].map((e,i)=><div key={i} className=' w-full lg:w-[760px] h-[1024px] my-5 p-2'>
						<div className='flex w-full'>
							<div className='flex items-center justify-center flex-1'><div className='animate-pulse bg-gray-300 h-[100px] w-[70%]'></div></div>
							<div className='flex items-center justify-center flex-1'><div className='animate-pulse bg-gray-300 h-[70px] w-[100px]'></div></div>
							<div className='flex items-center justify-center flex-1'><div className='animate-pulse bg-gray-300 h-[100px] w-[70%]'></div></div>
						</div>
						<br/>
						<center>
							<div className='animate-pulse bg-gray-300 w-full h-[80px]'></div><br/>
							<div className='animate-pulse bg-gray-300 w-[60%] h-[50px]'></div>
						</center><br/>
						<div className='animate-pulse bg-gray-300 w-full h-[400px]'></div><br/>
					</div>)}
				</>}
			</div>
		</center>
		{/*liste des bulletins*/}

	</>
}