
// api
// import SectionApi from './SectionApi'
import Section_api from './section-api'
import Crud from './crud';
const configs={
	idEcole:sessionStorage.getItem('idEcole') || '687d6268aaac859a449d824e',
	idAnnee:localStorage.getItem('idAnnee') || '6881234fa68eace1d6776ea3' 
	// idAnnee:localStorage.getItem('idAnnee')|| '6881234fa68eace1d6776ea3'
}

const routeMatiere='/matiere/'+configs.idEcole;
export const crud_matiere=new Crud({endPoint:routeMatiere,table:'matiere'});

let matiere={};
let isGetAll=false;
const nameIDB='matiere';

export default class Matiere_api{
	static async complete(niv,all=false){
		if(Array.isArray(niv)) return await Promise.all(niv.map(e=>Matiere_api.complete(e,all)));
		if(typeof(niv)=='string') return niv;
		if(all){
			niv={
				section:await Section_api.read_section(niv.idSection),
				...niv
			}
		}
		// if(niv.idSection && !all) niv={...(await SectionApi.getSection(niv.idSection)),...niv}
		return niv;
	}

	static async create_matiere({nomMatiere,idSection,desactive},att=''){
		return Matiere_api.complete(await crud_matiere.create({nomMatiere,idSection,desactive},false,att),true);
	}

	static async read_matiere(id_matiere,all=true){
		if(Array.isArray(id_matiere)) return await Promise.all(id_matiere.map(e=>Matiere_api.read_matiere(e,all)));
		return Matiere_api.complete(await crud_matiere.read(id_matiere),all);
	}

	static async read_all_matiere(all=true){
		crud_matiere.set_endPoint(routeMatiere+'/all');
		let q=await crud_matiere.read_all();
		crud_matiere.set_endPoint(routeMatiere);
		return Matiere_api.complete(q,all);
	}

	static async update_matiere({nomMatiere,idMatiere,idSection,desactive},att){
		return Matiere_api.complete(await crud_matiere.update(idMatiere,{nomMatiere,idMatiere,idSection,desactive},false,att),true);
	}
	
	static async act_des_matiere(id){
		let q=await Matiere_api.read_matiere(id);
		q.desactive=!q.desactive;
		q.idMatiere=q._id;
		let a=await crud_matiere.update(id,);
		return Matiere_api.update_matiere(q,true);
	}
}