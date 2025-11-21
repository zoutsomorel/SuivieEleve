
// api
// import SectionApi from './SectionApi'
import Section_api from './section-api'
import Crud from './crud';
const configs={
	idEcole:sessionStorage.getItem('idEcole') || '687d6268aaac859a449d824e',
	idAnnee:localStorage.getItem('idAnnee') || '6881234fa68eace1d6776ea3' 
	// idAnnee:localStorage.getItem('idAnnee')|| '6881234fa68eace1d6776ea3'
}

const routeGroupe='/groupe/'+configs.idEcole;
export const crud_groupe=new Crud({endPoint:routeGroupe,table:'groupe'});

let groupe={};
let isGetAll=false;
const nameIDB='groupe';

export default class Groupe_api{
	static async complete(niv,all=false){
		if(Array.isArray(niv)) return await Promise.all(niv.map(e=>Groupe_api.complete(e,all)));
		if(typeof(niv)=='string') return niv;
		if(all){
			niv={
				...(await Section_api.read_section(niv.idSection)),
				...niv
			}
		}
		// if(niv.idSection && !all) niv={...(await SectionApi.getSection(niv.idSection)),...niv}
		return niv;
	}
	static async create_groupe(data,att=''){
		return Groupe_api.complete(await crud_groupe.create(data,false,att),true);
	}
	static async read_groupe(id_groupe,all=true){
		if(Array.isArray(id_groupe)) return await Promise.all(id_groupe.map(e=>Groupe_api.read_groupe(e,all)));
		return Groupe_api.complete(await crud_groupe.read(id_groupe),all);
	}
	static async read_all_groupe(all=true){
		crud_groupe.set_endPoint(routeGroupe+'/all');
		let q=await crud_groupe.read_all();
		crud_groupe.set_endPoint(routeGroupe);
		return Groupe_api.complete(q,all);
	}
	static async update_groupe(data,att){
		return Groupe_api.complete(await crud_groupe.update(data.idGroupe,data,false,att),true);
	}
	static async act_des_groupe(id){
		let q=await Groupe_api.read_groupe(id);
		console.log(q);
		crud_groupe.set_endPoint(routeGroupe+'/'+(q.desactive?'active':'desactive')+'/'+id);
		q.desactive=!q.desactive;
		let a=await crud_groupe.update(id,q);
		crud_groupe.set_endPoint(routeGroupe);
		return Groupe_api.complete(a,true);
	}
}