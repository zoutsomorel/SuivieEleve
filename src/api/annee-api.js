// import {evaluatio} from '../pageBulletin';
// api
import {configs} from './eleve-api'
import Crud from './crud'
const endPoint='/annee';
let plusIdAnnee=0;
let Annee;
export const crud_annee=new Crud({endPoint:endPoint,table:'annee'})

export default class Annee_api{

	static async create_annee({number,idEcole}){
		return await crud_annee.create({number,idEcole,anneeEcole:number+''+idEcole},false,'anneeEcole')
	}

	static async read_annee(id_annee=configs.idAnnee){
		return await crud_annee.read(id_annee)
	}
	static deleteAnnee() {
		Annee=undefined;
	}

	static setAnnee(data){
		Annee=data;
	}

	static async createAnnee(data){
		return (await api.post(endPoint,data)).data.data
	}

	static async getAnnee(idAnnee){

		if(!Annee){
			let online=await onLine();
			Annee=online?(await api.get(endPoint+'/'+idAnnee)).data.data:(await bd.getElement('','annee',''))[0];
			online?await AnneeIDB.saveAnnee():'';
		}

		return Annee;
	
	}

	static async getAllAnnee(){
		if(!(await onLine())) return [await AnneeApi.getAnnee];
		let data=(await api.get(endPoint+'/all/'+plusIdAnnee)).data.data;
		if(data.length>0) plusIdAnnee=data[data.length-1]._id;
		else plusIdAnnee=0;
		return data;

	}

	static async liste_annee(idAnnee=configs.idAnnee){
		let q=await crud_annee.get(endPoint+'/liste/'+configs.idEcole);
		if(Array.isArray(q)) return q;
		else return [];
	}

	static async get_last_annee_ecole(idEcole=configs.idEcole){
		let q=await crud_annee.get(endPoint+'/lastAnnee/'+idEcole);
		if(!q._id) q=(await crud_annee.indexDb.read('',''))[0] || {}
		return q;
	}

	static async anneeSuivante(){

		// creer une nouvelle annee
		const {annee}=await AnneeApi.getAnnee('');
		const {_id}=await AnneeApi.createAnnee({
			annee:parseInt(annee)+1,
			idAnnee:configs.idAnnee
		});
		localStorage.setItem('idAnnee',_id)

		// otenir la moyenne de tout les eleves par classe
		let EvalAnn=(await evaluatio())
		if(EvalAnn) EvalAnn=EvalAnn.at(-1).id;

		const migreEleve=async (clas)=>{

			// recuperer les bulletin des eleves
			let eleve=await BulletinApi.getBulletinEleve('',clas._id,EvalAnn,false);

			// trouver la classe suivante
			let {idClasseSuiv}=clas;
			if(!idClasseSuiv){
				let {positionNiveau}=clas;
				if(!positionNiveau) return ;
				positionNiveau=parseInt(positionNiveau.toString())+1;
				let classe=(await ClasseApi.getAllClasse()).filter((e)=>e.positionNiveau==positionNiveau && e.idSection==clas.idSection);
				idClasseSuiv=((classe.filter((e)=>e.idSerie==clas.idSerie))[0] || classe[0] || {})._id;
			}

			// enregistrer les eleves
			await Promise.all(eleve.map((el)=>{
				let pas=el.moyenne!='-' && el.moyenne>=10;
				if(!idClasseSuiv && pas ) return 0;
				return DossierEleve.createDossierEleve({
					idEleve:el.idEleve,
					idClasse:pas?idClasseSuiv:el.idClasse,
					status:pas?'N':'R',
					...configs,
					idAnnee:_id
				});
			}))

		}

		await Promise.all((await ClasseApi.getAllClasse()).map((e)=>migreEleve(e)));
		location.reload();
		alert('migration terminer')
	}

}

export class AnneeIDB{

	static async saveAnnee(){
		if(!Annee) Annee=(await bd.getElement('','annee',''))[0];
		await bd.deleteElement('','annee','');
		await bd.addElement(Annee,'annee');
	}

	static async save(data,type){
		if(Array.isArray(data)){
			data.forEach((e)=>AnneeIDB.save(e,type));
			return data;
		}
		
		if(!Annee[type]) Annee[type]=[];
		if(Array.isArray(data.idClasse)){
			let erreur=[];
			for(let i=0;i<Annee[type].length;i++){
				const e=Annee[type][i];
				if(type=='enseignement' && data._id!=e._id){
					if(data.idMatiere==e.idMatiere && data.idClasse.indexOf(e.idClasse)!=-1){
						erreur.push('l\'enseinement'+(await MatiereApi.getMatiere(e.idMatiere)).nomMatiere+' est deja presente dans la classe '+(await ClasseApi.getClasse(e.idClasse)).nomClasse)
					}
				}
				if(type=='Principal' && data._id!=e._id){
					let id=(e.idClasse || []).filter((a)=>data.idClasse.indexOf(a)!=-1)[0]
					if(id){
						erreur.push('la classe '+(await ClasseApi.getClasse(id)).nomClasse+' a deja un principal')
					}
				}
			}
			if(erreur.length) return erreur;
			let _id=Date.now();
			if(type=='enseignement'){
				data=data.idClasse.map((e)=>({...data,idClasse:e,...(!data._id?{action:'s',_id:'a'+_id++}:{})}))
				Annee[type].push(...data);
			}else{
				Annee[type].push({...data,...(!data._id?{action:'s',_id:'a'+_id++}:{})});
			}
				
		}else{
			
			let er;
			for(let i=0;i<Annee[type].length;i++){
				const e=Annee[type][i];
				if(data.idClasse==e.idClasse && data._id!=e._id){
					if(type=='Principal'){
						er='la classe '+(await ClasseApi.getClasse(e.idClasse)).nomClasse+' a deja un principal';
						break;
					}
					if(type=='Enseignement' && e.matiere==data.idMatiere){
						er='l\'enseinement'+(await MatiereApi.getMatiere(e.idMatiere)).nomMatiere+' est deja presente dans la classe '+(await ClasseApi.getClasse(e.idClasse)).nomClasse;
						break;
					}
				}
			}
			if(er) return er;
			
			data={...data,...(!data._id?{action:'s',_id:objectId()}:{})}
			Annee[type].push(data);
		}
		AnneeIDB.saveAnnee();
		return data;
	}

	static async update(data,type){
		
		if(!Annee[type]) Annee[type]=[];
		let er;
		for(let i=0;i<Annee[type].length;i++){
			const e=Annee[type][i];
			if(data.idClasse==e.idClasse){
				if(type=='enseignement' && e.matiere==data.idMatiere && e._id!=data._id){
					er='la classe '+(await ClasseApi.getClasse(e.idClasse)).nomClasse;
					break;
				}
				if( type=='Principal'  && e._id!=data._id){
					er='l\'enseinement'+(await MatiereApi.getMatiere(e.idMatiere)).nomMatiere+' est deja presente dans la classe '+(await ClasseApi.getClasse(e.idClasse)).nomClasse;
					break;
				}
			}
		}
		if(er) return er;
		const online=!(await onLine());
		Annee[type]=Annee[type].map((e)=>{
			if(data._id==e._id) return {...data,...(online?{action:'u'+(e.action || '')}:{})}
			else return e;
		});
		AnneeIDB.saveAnnee();
		return data;
	}

	static async getAll(type){
		if(!Annee) Annee=(await bd.getElement('','annee',''))[0];
		return (Annee || {})[type] || [];
	}

}