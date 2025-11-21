
import Crud from './crud'

const configs={
	idEcole:sessionStorage.getItem('idEcole') || '687d6268aaac859a449d824e',
	idAnnee:localStorage.getItem('idAnnee') || '6881234fa68eace1d6776ea3' 
}

const routeRole='/role/'+configs.idEcole;
export const crud_role=new Crud({endPoint:routeRole,table:'role'});

let role={};
let isGetAll=false;
export default class Role_api{
	static async create_role(data,att=''){
		return await crud_role.create(data,false,att);
	}
	static async read_role(id_role){
		if(Array.isArray(id_role)) return await Promise.all(id_role.map(e=>Role_api.read_role(e)));
		return await crud_role.read(id_role);
	}
	static async read_all_role(){
		crud_role.set_endPoint(routeRole+'/all');
		let q=await crud_role.read_all();
		crud_role.set_endPoint(routeRole);
		return q;
	}
	static async update_role(data,att){
		return await crud_role.update(data.idRole,data,false,att);
	}
	static async act_des_role(id){
		let q=await Role_api.read_role(id);
		crud_role.set_endPoint(routeRole+'/'+(q.desactive?'active':'desactive')+'/'+id);
		q.desactive=!q.desactive;
		let a=await crud_role.update(id,q);
		crud_role.set_endPoint(routeRole);
		return a;
	}
}