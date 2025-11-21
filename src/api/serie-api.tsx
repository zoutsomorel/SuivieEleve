
// api
import Niveau_api from './niveau-api'
import Crud from './crud';

const configs={
	idEcole:sessionStorage.getItem('idEcole') || '687d6268aaac859a449d824e',
	idAnnee:localStorage.getItem('idAnnee') || '6881234fa68eace1d6776ea3' 
}

const routeserie='/serie/'+configs.idEcole;
export const crud_serie=new Crud({endPoint:routeserie,table:'serie'});

let serie={};
let isGetAll=false;
const nameIDB='serie';

export default class Serie_api{
	static async complete(niv,all=false){
		if(Array.isArray(niv)) return await Promise.all(niv.map(e=>Serie_api.complete(e,all)));
		if(typeof(niv)=='string') return niv;
		if(all){
			niv={
				niveau:await Niveau_api.read_niveau(niv.idNiveau),
				...niv
			}
		}
		// if(niv.idniveau && !all) niv={...(await niveauApi.getniveau(niv.idniveau)),...niv}
		return niv;
	}

	static async create_serie({idNiveau,nomSerie,desactive},att=''){
		return Serie_api.complete(await crud_serie.create({idNiveau,nomSerie,desactive},false,att),true);
	}

	static async read_serie(id_serie,all=true){
		if(Array.isArray(id_serie)) return await Promise.all(id_serie.map(e=>Serie_api.read_serie(e)));
		return Serie_api.complete(await crud_serie.read(id_serie,all),all);
	}

	static async read_all_serie(all=true){
		crud_serie.set_endPoint(routeserie+'/all');
		let q=await crud_serie.read_all();
		crud_serie.set_endPoint(routeserie);
		return Serie_api.complete(q,all);
	}

	static async update_serie({idNiveau,nomSerie,idSerie,desactive},att){
		return Serie_api.complete(await crud_serie.update(idSerie,{idNiveau,nomSerie,idSerie,desactive},false,att),true);
	}

	static async act_des_serie(id){
		let q=await Serie_api.read_serie(id);
		console.log(q);
		crud_serie.set_endPoint(routeserie+'/'+(q.desactive?'active':'desactive')+'/'+id);
		q.desactive=!q.desactive;
		let a=await crud_serie.update(id,q);
		crud_serie.set_endPoint(routeserie);
		return Serie_api.complete(a,true);
	}
}