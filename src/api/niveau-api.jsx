
// api
// import SectionApi from './SectionApi'
import Section_api from './section-api'
import Crud from './crud';
const configs={
	idEcole:sessionStorage.getItem('idEcole') || '687d6268aaac859a449d824e',
	idAnnee:localStorage.getItem('idAnnee') || '6881234fa68eace1d6776ea3' 
	// idAnnee:localStorage.getItem('idAnnee')|| '6881234fa68eace1d6776ea3'
}
const routeNiveau='/niveau/'+configs.idEcole;
export const crud_niveau=new Crud({endPoint:routeNiveau,table:'niveau'});

let niveau={};
let isGetAll=false;
const nameIDB='niveau';

export default class Niveau_api{
	static async complete(niv,all=false){
		if(Array.isArray(niv)) return await Promise.all(niv.map(e=>Niveau_api.complete(e,all)));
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
	static async create_niveau(data,att=''){
		return Niveau_api.complete(await crud_niveau.create(data,false,att),true);
	}
	static async read_niveau(id_niveau,all=true){
		if(Array.isArray(id_niveau)) return await Promise.all(id_niveau.map(e=>Niveau_api.read_niveau(e)));
		return Niveau_api.complete(await crud_niveau.read(id_niveau,all),all);
	}
	static async read_all_niveau(all=true){
		crud_niveau.set_endPoint(routeNiveau+'/all');
		let q=await crud_niveau.read_all();
		crud_niveau.set_endPoint(routeNiveau);
		return Niveau_api.complete(q,all);
	}
	static async update_niveau(data,att){
		return Niveau_api.complete(await crud_niveau.update(data.idNiveau,data,false,att),true);
	}
	static async act_des_niveau(id){
		let q=await Niveau_api.read_niveau(id);
		console.log(q);
		crud_niveau.set_endPoint(routeNiveau+'/'+(q.desactive?'active':'desactive')+'/'+id);
		q.desactive=!q.desactive;
		let a=await crud_niveau.update(id,q);
		crud_niveau.set_endPoint(routeNiveau);
		return Niveau_api.complete(a,true);
	}
}