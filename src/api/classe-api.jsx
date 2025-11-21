// api
import api from './api'

// configs
// import {configs} from './Eleve';

// api
// import NiveauApi from './NiveauApi';
// import SerieApi from './SerieApi';
// import ClasseApi from './MatiereApi';
// import onLine from '../hooks/online';
// import { EcoleIDB } from './EcoleApi';
import Niveau_api from './niveau-api'
import Matiere_api from './matiere-api'
import Serie_api from './serie-api'
import Crud from './crud'

const configs={
	idEcole:sessionStorage.getItem('idEcole') || '687d6268aaac859a449d824e',
	idAnnee:localStorage.getItem('idAnnee') || '6881234fa68eace1d6776ea3' 
	// idAnnee:localStorage.getItem('idAnnee')|| '6881234fa68eace1d6776ea3'
}

const routeClasse="/classe/"+configs.idEcole;
export const crud_classe=new Crud({endPoint:routeClasse,table:'classe'});
let classe={};
let isGetAll=false;

export default class Classe_api{
	static async complete(clas,all=true){
		if(Array.isArray(clas)) return await Promise.all(clas.map(e=>Classe_api.complete(e,all)));
		if(typeof(clas)=='string') return clas;
		if(all){
			const query=await Promise.all([Niveau_api.read_niveau(clas.idNiveau),Matiere_api.read_matiere(clas.idMatiere),Serie_api.read_serie(clas.idSerie)])
			clas={...query[0],matiere:query[1],...query[2],...clas}
		}
		return clas;
	}

	static async create_classe({nomClasse,idNiveau,idMatiere,desactive,idSerie},att=''){
		return Classe_api.complete(await crud_classe.create(
			{nomClasse,idNiveau,idMatiere,desactive,idSerie}
			,false,att
		),true);
	}

	static async read_classe(id_classe,all=true){
		if(Array.isArray(id_classe)) return await Promise.all(id_classe.map(e=>Classe_api.read_classe(e)));
		return Classe_api.complete(await crud_classe.read(id_classe),all);
	}

	static async read_all_classe(all=true){
		crud_classe.set_endPoint(routeClasse+'/all');
		let q=await crud_classe.read_all();
		crud_classe.set_endPoint(routeClasse);
		return Classe_api.complete(q,all);
	}

	static async update_classe({
		idClasse,idMatiere,nomClasse,idNiveau,desactive,idSerie
	},att){
		return Classe_api.complete(await crud_classe.update(
			idClasse,
			{idClasse,idMatiere,nomClasse,idNiveau,desactive,idSerie}
			,false,att
		),true);
	}

	static async act_des_classe(id){
		let q=await Classe_api.read_classe(id);
		console.log(q);
		crud_classe.set_endPoint(routeClasse+'/'+(q.desactive?'active':'desactive')+'/'+id);
		q.desactive=!q.desactive;
		let a=await crud_classe.update(id,q);
		crud_classe.set_endPoint(routeClasse);
		return Classe_api.complete(a,true);
	}
}