// api
import api from './api';

// config
// import {configs} from './eleve';

// import Eleve from './Eleve';
// import ClasseApi from './ClasseApi'
// import NoteApi from './NoteApi'
// import onLine from './online';
// import { bd } from './bd';
// import { objectId } from './morel_save';
import Classe_api from './classe-api'
import Eleve_api,{crud_eleve} from './eleve-api'
import Note_api from './note-api'
import Crud from './crud'

const configs={
	idEcole:sessionStorage.getItem('idEcole') || '687d6268aaac859a449d824e',
	idAnnee:localStorage.getItem('idAnnee') || '6881234fa68eace1d6776ea3' 
	// idAnnee:localStorage.getItem('idAnnee')|| '6881234fa68eace1d6776ea3'
}

const routeDossierEleve='/dossierEleve';
let isGetAll=false;

let dossierEleve={};

export const crud_dossier_eleve=new Crud({endPoint:routeDossierEleve,table:'dossier_eleve'});

export default class Dossier_eleve_api{

	static async complete(dos,all=true){
		if(Array.isArray(dos)) return await Promise.all(dos.map(e=>Dossier_eleve_api.complete(e,all)))
		if(typeof(dos)=='string') return dos;
		if(all){
			const query=await Promise.all([
				Classe_api.read_classe(dos.idClasse),
				Eleve_api.read_eleve(dos.idEleve),
				Note_api.complete(dos.Note || [])
			])
			dos={...query[0],...query[1],...dos,note:(await Note_api.complete(dos.Note || []))}
		}
		return dos;
	}

	static async create_dossier_eleve(data){
		return await Dossier_eleve_api.complete(await crud_dossier_eleve.create(data));
	}

	static async get_dossier_eleve_by_annee(id_annee=configs.idAnnee){

		// crud_eleve.indexDb.delete('');
		crud_dossier_eleve.set_endPoint(routeDossierEleve+'/annee/'+id_annee);
		let q=await crud_dossier_eleve.read_all();
		console.log(q);
		// console.log(q);
		let a=await Eleve_api.read_many_eleve(q.map(e=>e.idEleve));
		console.log(a);
		crud_dossier_eleve.set_endPoint(routeDossierEleve);
		return await Dossier_eleve_api.complete(q);

	}

	static async update_dossier_eleve(data,indexDb=false){
		// console.log(data);
		return await Dossier_eleve_api.complete(await crud_dossier_eleve.update(data.idDossierEleve,data,indexDb))
	}

	static async read_dossier_eleve(idDossierEleve){
		return Dossier_eleve_api.complete(await crud_dossier_eleve.read(idDossierEleve));
	}

	static async updateNoteDossierEleve(idDossierEleve,note){
		
		let online=await onLine();
		if(!online) note={...note,action:'s',_id:'a'+Date.now()}
		if(!dossierEleve['a'+idDossierEleve]) await DossierEleve.getDossierEleve(idDossierEleve);
		let t=true;

		if(!dossierEleve['a'+idDossierEleve].Note) dossierEleve['a'+idDossierEleve].Note=[];
		dossierEleve['a'+idDossierEleve].Note=(dossierEleve['a'+idDossierEleve].Note || []).map((e)=>{
			if(e.idEvaluation==note.idEvaluation && e.idEnseignement==note.idEnseignement){
				t=false;
				return note;
			}else return e
		})

		if(t) dossierEleve['a'+idDossierEleve].Note.push(note);
		if(!note.action) DossierEleveIDB.update(dossierEleve['a'+idDossierEleve]);
		return await DossierEleve.complete(dossierEleve['a'+idDossierEleve]);
		
		// if(!dossierEleve['a'+idDossierEleve]) await DossierEleve.getDossierEleve(idDossierEleve);
		// let t=false;
		// if(!dossierEleve['a'+idDossierEleve].Note) dossierEleve['a'+idDossierEleve].Note=[];
		// dossierEleve['a'+idDossierEleve].Note=(dossierEleve['a'+idDossierEleve].Note || []).map((e: any)=>{
		// 	if(e.idEvaluation==note.idEvaluation && e.idEnseignement==note.idEnseignement){
		// 		t=true;
		// 		return note
		// 	}else return e;
		// });
		// if(!t) dossierEleve['a'+idDossierEleve].Note.push(note)
		// return await DossierEleve.complete(dossierEleve['a'+idDossierEleve]);

	}

	static async updateDossierEleve(data){
		data={...(data || {}),...configs}
		let online=await onLine();
		let query=online?(await api.put(routeDossierEleve,data)).data.data:{...data,_id:data.idDossierEleve}
		query=await DossierEleveIDB.update(query);
		return await DossierEleve.complete(query);
	}	

	static async getAllIDB(){
		return await DossierEleveIDB.getAll()
	}

	static async updateIDB(data){
		return await DossierEleveIDB.update(data);
	}

	static async updateNoteIDB(note){
		let dos=await DossierEleveIDB.get(note.idDossierEleve);
		if(dos._id){
			let t=true;
			if(dos.note) dos.note=[];
			dos.note=(dos.note || []).map((e)=>{
				if(e.idEvaluation==note.idEvaluation && e.idEnseignement==note.idEnseignement){
					t=false;
					return {...note,action:'s'};
				}else return e
			})

			if(t) dos.note.push({...note,action:'s'});
			DossierEleve.updateIDB(dos)
		}
	}

}
