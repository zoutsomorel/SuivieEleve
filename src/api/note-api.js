// api
import Crud from './crud'
import Dossier_eleve_api from './dossier-eleve-api'
import Enseignement_api from './enseignement-api'
import Evaluation_api from './evaluation-api'

const routeNote='/note'
export const crud_note=new Crud({endPoint:routeNote,table:'note'});
export default class Note_api{

	static async complete(not){
		if(Array.isArray(not)) return await Promise.all(not.map(e=>Note_api.complete(e)));
		if(typeof(not)=='string') return not;
		const query=await Promise.all([
			Enseignement_api.read_enseignement(not.idEnseignement),
			Evaluation_api.read_evaluation(not.idEvaluation)
		]);
		not={...query[0],...query[1],...not}
		return not;
	}

	static async create_note({idEvaluation,idEnseignement,note,idDossierEleve}){
		const isEn_eval=(e)=>{return e.idEnseignement==idEnseignement && e.idEvaluation==idEvaluation}
		const dos=await Dossier_eleve_api.read_dossier_eleve(idDossierEleve);
		let Note=[...(dos.Note || [])];
		let {_id}=Note.find(e=>isEn_eval(e)) || {}
		let res={};
		let is_present=false
		if(_id) is_present=!!(await crud_note.indexDb.read('_id',_id))[0];
		if(!is_present) res=await crud_note.create({idEvaluation,idEnseignement,note,idDossierEleve});
		else res=await crud_note.update(_id,{idEvaluation,idEnseignement,note,idDossierEleve});
		if(Note.some(e=>isEn_eval(e))){
			Note=[...Note.map(e=>isEn_eval(e)?res:e)];
		}
		else Note.push(res);
		return await Dossier_eleve_api.update_dossier_eleve({...dos,idDossierEleve,Note},true)
	}
}