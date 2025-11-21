
// api
// import roleApi from './roleApi'
import Role_api from './role-api';
import Annee_api from './annee-api';
import Crud,{IndexDb} from './crud';
const configs={
	idEcole:sessionStorage.getItem('idEcole') || '687d6268aaac859a449d824e',
	idAnnee:localStorage.getItem('idAnnee') || '6881234fa68eace1d6776ea3' 
	// idAnnee:localStorage.getItem('idAnnee')|| '6881234fa68eace1d6776ea3'
}

const routePersonnel='/personnel';
export const crud_personnel=new Crud({endPoint:routePersonnel,table:'personnel'});
export const db_personnel_connecte=new IndexDb({table:'personnelConnecte'});

export default class Personnel_api{
	static async complete(niv,all=false){
		if(Array.isArray(niv)) return await Promise.all(niv.map(e=>Personnel_api.complete(e,all)));
		if(typeof(niv)=='string') return niv;
		if(all){
			niv={
				role:await Role_api.read_role(niv.idRole),
				...niv
			}
		}
		return niv;
	}

	static async create_personnel(data,att=''){
		return Personnel_api.complete(await crud_personnel.create({...data,idEcole:configs.idEcole},false,att),true);
	}

	static async read_personnel(id_personnel,all=true){
		if(Array.isArray(id_personnel)) return await Promise.all(id_personnel.map(e=>Personnel_api.read_personnel(e)));
		return Personnel_api.complete(await crud_personnel.read(id_personnel,all),all);
	}

	static async read_all_personnel(all=true){
		crud_personnel.set_endPoint(routePersonnel+'/ecole/'+configs.idEcole);
		let q=await crud_personnel.read_all();
		crud_personnel.set_endPoint(routePersonnel);
		return Personnel_api.complete(q,all);
	}

	static async connexion_personnel({login,idEcole,pwd}){
		let q=await crud_personnel.post(routePersonnel+'/connexion/',{login,idEcole,pwd});
		if(q._id){
			await db_personnel_connecte.create(q,'_id');
		}
		else{
			q=(await db_personnel_connecte.read('loginPersonnel',login+''+idEcole))[0];
			if(!q) q='Ce login n\'existe pas';
			if(q?(q.pwd!=pwd):false) q='Mot de passe incorrect'
		}
		if(typeof(q)!='string'){
			sessionStorage.setItem('personnel',JSON.stringify(q));
			if(!localStorage.getItem('idAnnee') || q.idEcole!=sessionStorage.getItem(q.idEcole)){
				let an=await Annee_api.get_last_annee_ecole(q.idEcole);
				localStorage.setItem('idAnnee',(an)._id);
				if(q.idEcole!=sessionStorage.getItem(q.idEcole)) 
					indexedDB.deleteDatabase('suivieEleve')
			}
			sessionStorage.setItem('idEcole',q.idEcole);
		}
		else q='Ce compte n\'existe pas'
		return q;
	}

	static async update_personnel(data,att){
		return Personnel_api.complete(await crud_personnel.update(data.idPersonnel,{...data,idEcole:configs.idEcole},false,att),true);
	}
	static async act_des_personnel(id){
		let q=await Personnel_api.read_personnel(id);
		console.log(q);
		crud_personnel.set_endPoint(routePersonnel+'/'+(q.desactive?'active':'desactive')+'/'+id);
		q.desactive=!q.desactive;
		let a=await crud_personnel.update(id,q);
		crud_personnel.set_endPoint(routePersonnel);
		return Personnel_api.complete(a,true);
	}
}