import {createContext,useContext,useState} from 'react'
// utils
import {handleSearch,indexOf} from '../utils.js'

const context=createContext();
function create_context(name_list){
	const [data,setDatas]=useState({
		handleSearch:(e)=>{
			setData('search',e.currentTarget.value);
			setData('segment',0)
		},
		[name_list]:[],
		open:false,
		segment:0,
		pageSize:20,
		setOpen:(v)=>setData('open',v)
	})
	const setData=(att,value)=>setDatas(prev=>({...prev,[att]:value}))
	return [data,setData]
}

const per=JSON.parse(sessionStorage.getItem('personnel') || '{}');
const nivAccess=per.nivAccess || [];
export default function Provider({children}){
	const [page,setPage]=useState(
		indexOf(nivAccess,['1','0','2'])?0:indexOf(nivAccess,'5')?13:0
	);
	const [show_menu_lateral,setShow_menu_lateral]=useState(true);
	// eleve
	const [dataEleve,setDataEleve]=create_context('list_eleve');
	const [dataClasse,setDataClasse]=create_context('list_classe');
	// Niveau
	const [dataNiveau,setDataNiveau]=create_context('list_niveau');
	const [dataSection,setDataSection]=create_context('list_section');
	const [dataMatiere,setDataMatiere]=create_context('list_matiere');
	const [dataSerie,setDataSerie]=create_context('list_serie');
	const [dataRole,setDataRole]=create_context('list_role');
	const [dataPersonnel,setDataPersonnel]=create_context('list_personnel');
	const [dataGroupe,setDataGroupe]=create_context('list_groupe');
	const [dataNote,setDataNote]=create_context('list_note');
	const [dataEnseignement,setDataEnseignement]=create_context('list_enseignement');
	const [dataEvaluation,setDataEvaluation]=create_context('list_evaluation');
	const [dataBulletin,setDataBulletin]=create_context('list_bulletin');
	const [dataPrincipal,setDataPrincipal]=create_context('list_principal');
	return <context.Provider value={{
		page,setPage,show_menu_lateral,setShow_menu_lateral,
		dataEleve,setDataEleve,dataClasse,setDataClasse,
		dataNiveau,setDataNiveau,dataSection,setDataSection,
		dataMatiere,setDataMatiere,dataSerie,setDataSerie,
		dataRole,setDataRole,dataPersonnel,setDataPersonnel,
		dataGroupe,setDataGroupe,dataEnseignement,setDataEnseignement,
		dataEvaluation,setDataEvaluation,dataNote,setDataNote,
		dataBulletin,setDataBulletin,dataPrincipal,setDataPrincipal
	}}>
		{children}
	</context.Provider>
}

export function use_context(){
	return useContext(context);
}