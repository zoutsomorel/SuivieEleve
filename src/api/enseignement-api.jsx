
// api
// import niveauApi from './niveauApi'
import Classe_api from './classe-api'
import Personnel_api from './personnel-api'
import Matiere_api from './matiere-api'
import Groupe_api from './groupe-api'
import Crud from './crud';
const configs={
	idEcole:sessionStorage.getItem('idEcole') || '687d6268aaac859a449d824e',
	idAnnee:localStorage.getItem('idAnnee') || '6881234fa68eace1d6776ea3' 
	// idAnnee:localStorage.getItem('idAnnee')|| '6881234fa68eace1d6776ea3'
}
const routeEnseignement='/enseignement/'+configs.idAnnee;
export const crud_enseignement=new Crud({endPoint:routeEnseignement,table:'enseignement'});

let enseignement={};
let isGetAll=false;
const nameIDB='enseignement';

export default class Enseignement_api{
	static async complete(niv,all=false){
		if(Array.isArray(niv)) return await Promise.all(niv.map(e=>Enseignement_api.complete(e,all)));
		if(typeof(niv)=='string') return niv;
		if(all){
			let q=await Promise.all([
				Classe_api.read_classe(niv.idClasse),Matiere_api.read_matiere(niv.idMatiere),
				Groupe_api.read_groupe(niv.idGroupe),Personnel_api.read_personnel(niv.idPersonnel)
			]);
			niv={
				...q[1],
				...q[3],
				...q[0],
				...q[2],
				...niv
			}
		}
		// if(niv.idniveau && !all) niv={...(await niveauApi.getniveau(niv.idniveau)),...niv}
		return niv;
	}
	static async create_enseignement(data,att=''){
		return Enseignement_api.complete(await crud_enseignement.create(data,false,att),true);
	}
	static async read_enseignement(id_enseignement,all=true){
		if(Array.isArray(id_enseignement)) return await Promise.all(id_enseignement.map(e=>Enseignement_api.read_enseignement(e)));
		return Enseignement_api.complete(await crud_enseignement.read(id_enseignement,all),all);
	}
	static async read_all_enseignement(all=true){
		crud_enseignement.set_endPoint(routeEnseignement+'/all');
		let q=await crud_enseignement.read_all();
		crud_enseignement.set_endPoint(routeEnseignement);
		return Enseignement_api.complete(q,all);
	}
	static async update_enseignement(data,att){
		return Enseignement_api.complete(await crud_enseignement.update(data.idEnseignement,data,false,att),true);
	}
	static async act_des_enseignement(id){
		let q=await Enseignement_api.read_enseignement(id);
		console.log(q);
		crud_enseignement.set_endPoint(routeEnseignement+'/'+(q.desactive?'active':'desactive')+'/'+id);
		q.desactive=!q.desactive;
		let a=await crud_enseignement.update(id,q);
		crud_enseignement.set_endPoint(routeEnseignement);
		return Enseignement_api.complete(a,true);
	}
}