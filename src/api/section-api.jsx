
import Crud from './crud'
const configs={
	idEcole:sessionStorage.getItem('idEcole') || '687d6268aaac859a449d824e',
	idAnnee:localStorage.getItem('idAnnee') || '6881234fa68eace1d6776ea3' 
}
const routeSection='/section/'+configs.idEcole;
export const crud_section=new Crud({endPoint:routeSection,table:'section'});

let section={};
let isGetAll=false;
export default class Section_api{

	static async create_section({nomSection,desactive},att=''){
		return await crud_section.create({nomSection,desactive},false,att);
	}

	static async read_section(id_section){
		if(Array.isArray(id_section)) return await Promise.all(id_section.map(e=>Section_api.read_section(e)));
		return await crud_section.read(id_section);
	}
	
	static async read_all_section(){
		crud_section.set_endPoint(routeSection+'/all');
		let q=await crud_section.read_all();
		crud_section.set_endPoint(routeSection);
		return q;
	}

	static async update_section({nomSection,desactive,idSection},att){
		return await crud_section.update(idSection,{nomSection,desactive,idSection},false,att);
	}

	static async act_des_section(id){
		let q=await Section_api.read_section(id);
		console.log(q);
		crud_section.set_endPoint(routeSection+'/'+(q.desactive?'active':'desactive')+'/'+id);
		q.desactive=!q.desactive;
		let a=await crud_section.update(id,q);
		crud_section.set_endPoint(routeSection);
		return a;
	}
}