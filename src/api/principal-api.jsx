
// api
// import niveauApi from './niveauApi'
import Classe_api from './classe-api'
import Personnel_api from './personnel-api'
import Crud from './crud';
const configs={
	idEcole:sessionStorage.getItem('idEcole') || '687d6268aaac859a449d824e',
	idAnnee:localStorage.getItem('idAnnee') || '6881234fa68eace1d6776ea3' 
	// idAnnee:localStorage.getItem('idAnnee')|| '6881234fa68eace1d6776ea3'
}
const routePrincipal='/principal/'+configs.idAnnee;
export const crud_principal=new Crud({endPoint:routePrincipal,table:'principal'});

let principal={};
let isGetAll=false;
const nameIDB='principal';

export default class Principal_api{
	static async complete(niv,all=false){
		if(Array.isArray(niv)) return await Promise.all(niv.map(e=>Principal_api.complete(e,all)));
		if(typeof(niv)=='string') return niv;
		if(all){
			niv={
				...(await Personnel_api.read_personnel(niv.idPersonnel)),
				...(await Classe_api.read_classe(niv.idClasse)),
				...niv
			}
		}
		// if(niv.idniveau && !all) niv={...(await niveauApi.getniveau(niv.idniveau)),...niv}
		return niv;
	}
	static async create_principal(data,att=''){
		return Principal_api.complete(await crud_principal.create(data,false,att),true);
	}
	static async read_principal(id_principal,all=true){
		if(Array.isArray(id_principal)) return await Promise.all(id_principal.map(e=>Principal_api.read_principal(e)));
		return Principal_api.complete(await crud_principal.read(id_principal,all),all);
	}
	static async read_all_principal(all=true){
		crud_principal.set_endPoint(routePrincipal+'/all');
		let q=await crud_principal.read_all();
		crud_principal.set_endPoint(routePrincipal);
		return Principal_api.complete(q,all);
	}
	static async update_principal(data,att){
		return Principal_api.complete(await crud_principal.update(data.idPrincipal,data,false,att),true);
	}
	static async act_des_principal(id){
		let q=await Principal_api.read_principal(id);
		console.log(q);
		crud_principal.set_endPoint(routePrincipal+'/'+(q.desactive?'active':'desactive')+'/'+id);
		q.desactive=!q.desactive;
		let a=await crud_principal.update(id,q);
		crud_principal.set_endPoint(routePrincipal);
		return Principal_api.complete(a,true);
	}
}