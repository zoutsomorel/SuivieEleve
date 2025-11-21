// import { bd } from '../bd';
// import { objectId } from '../hooks/morel_save';
// import onLine from '../hooks/online';
// import api from './api'
// import DossierEleve from './dossier-eleve'
import Dossier_eleve_api from './dossier-eleve-api'
import Crud from './crud'

const routeEleve='/eleve';

export const configs={
	idEcole:sessionStorage.getItem('idEcole') || '687d6268aaac859a449d824e',
	idAnnee:localStorage.getItem('idAnnee') || '6881234fa68eace1d6776ea3' 
	// idAnnee:localStorage.getItem('idAnnee')|| '6881234fa68eace1d6776ea3'
}

let eleve={}
export const crud_eleve=new Crud({endPoint:routeEleve,table:'eleve'});

export default class Eleve_api{

	static async create_eleve(data){
		const res=await crud_eleve.create({...data,...configs});
		if(typeof res=='string') return res;
		return await Dossier_eleve_api.create_dossier_eleve({idClasse:data.idClasse,idEleve:res._id,...configs})
	}

	static async read_eleve(id_eleve){
		if(Array.isArray(id_eleve)) return await Promise.all(id_eleve.map((e)=>Eleve.read_eleve(e)))
		return await crud_eleve.read(id_eleve);
	}

	static async read_many_eleve(ids){
		return await crud_eleve.read_many(ids);
	}

	static async update_eleve(data){
		const {idClasse}=data;
		let q=await Dossier_eleve_api.read_dossier_eleve(data.idDossierEleve) || {};
		let res=await crud_eleve.update(data.idEleve,data);
		if(idClasse!=q.idClasse) return await Dossier_eleve_api.update_dossier_eleve({idClasse:res.idClasse,idDossierEleve:data.idDossierEleve});
		else return await Dossier_eleve_api.read_dossier_eleve(data.idDossierEleve);
	}

	static async getAllIDB(){
		return await EleveIDB.getAll();
	}
}
