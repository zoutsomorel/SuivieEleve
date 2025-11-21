
import Crud from './crud'
const configs={
	idEcole:sessionStorage.getItem('idEcole') || '687d6268aaac859a449d824e',
	idAnnee:localStorage.getItem('idAnnee') || '6881234fa68eace1d6776ea3' 
	// idAnnee:localStorage.getItem('idAnnee')|| '6881234fa68eace1d6776ea3'
}
const routeEvaluation='/evaluation/'+configs.idEcole;
export const crud_evaluation=new Crud({endPoint:routeEvaluation,table:'evaluation'});

let evaluation={};
let isGetAll=false;
export default class Evaluation_api{
	static async create_evaluation(data,att=''){
		return await crud_evaluation.create(data,false,att);
	}
	static async read_evaluation(id_evaluation){
		if(Array.isArray(id_evaluation)) return await Promise.all(id_evaluation.map(e=>Evaluation_api.read_evaluation(e)));
		return await crud_evaluation.read(id_evaluation);
	}
	static async read_all_evaluation(){
		crud_evaluation.set_endPoint(routeEvaluation+'/all');
		let q=await crud_evaluation.read_all();
		crud_evaluation.set_endPoint(routeEvaluation);
		return q;
	}
	static async update_evaluation(data,att){
		return await crud_evaluation.update(data.idEvaluation,data,false,att);
	}
	static async act_des_evaluation(id){
		let q=await Evaluation_api.read_evaluation(id);
		crud_evaluation.set_endPoint(routeEvaluation+'/'+(q.desactive?'active':'desactive')+'/'+id);
		q.desactive=!q.desactive;
		let a=await crud_evaluation.update(id,q);
		crud_evaluation.set_endPoint(routeEvaluation);
		return a;
	}
}