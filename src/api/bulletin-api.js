
// api
import {configs} from './eleve-api'
import Dossier_eleve_api from './dossier-eleve-api'
import Enseignement_api from './enseignement-api'
import {evaluatio} from '../bulletin'
import Crud from './crud'; 
import Ecole_api from './ecole-api'
import Annee_api from './annee-api'
import Principal_api from './principal-api'

let elev={};
let listeNote={};
let bilanNote={};
let moyClasse={};
const routeBulletin='/bulletin/'+configs.idAnnee;
const crud_bulletin=new Crud({endPoint:routeBulletin,table:'bulletin',id:'classe_evaluation_annee'})

// classer les notes d'une classe
function classNote(note,test='idEnseignement',actu=false){
	if(actu) listeNote['a'+id]=undefined;
	if(Array.isArray(note)){
		return note.map(e=>classNote(e,test));
	}
	const {idEval,idMatiere,idEnseignement,idGroupe}=note || {};
	if(!idEval) return {};
	const id=idEval+idMatiere+test;
	if(!listeNote['a'+id]){
		const isEn=(test=='idEnseignement');
		let p=1;
		let moy;
		listeNote[id]=[];
		elev[idEval].forEach((e)=>{
			listeNote[id].push(...(isEn?e.noteF:e.noteG || []).filter((a)=>a?(a[test]==(isEn?idEnseignement:idGroupe) && a.note!=''):false));
		});
		listeNote[id]=listeNote[id].sort((a,b)=>b.note - a.note).map((e)=>{
			if(moy!=undefined){
				if(moy==e.note) p=p+'ex';
				else {p=(p+1)+'ème';moy=e.note}
			}else moy=e.note;
			let rang=p==1?'1ère':p;
			p=parseInt(p);
			return {...e,rang:rang}
		});
	}
	return listeNote[id].filter((e)=>e._id==note._id)[0];
}
export default class Bulletin_api{

	static initValue(){
		elev={};
		listeNote={};
		bilanNote={}
	}

	static getEleve(){
		return elev;
	}

	static BilanNote(idEnseignement,idClasse,idEval,test='idEnseignement',actu=false){
		let id='a'+(Array.isArray(idEval)?idEval.join(''):idEval)+''+idClasse;
		if(actu) bilanNote[id+idEnseignement]=undefined;
		if(!bilanNote[id+idEnseignement]){
			const isEn=test=='idEnseignement';
			let note=[];
			elev[id].forEach((e)=>{
				note.push(...(e[(isEn?'noteF':'noteG')] || []).filter((a)=>(a?(a[test]==idEnseignement && a.note!=''):false)))
			});
			note=note.sort((a,b)=>b.note - a.note);
			bilanNote[id+idEnseignement]={
				minNote:note.length?note[note.length-1].note:'-',
				maxNote:note.length?note[0].note:'-',
				moyNote:(note.length?(Math.floor((note.reduce((s,e)=>s+parseFloat(e.note || 0),0)/note.length)*10)/10):'-')
			}
		}
		return bilanNote[id+idEnseignement];
	}

	static MoyClasse(idClasse,idEval,actu=false){
		let id='a'+ (Array.isArray(idEval)?idEval.join(''):idEval)+''+idClasse;
		if(actu) moyClasse[id]=undefined;
		if(!moyClasse[id]){
			let moy=elev[id].filter((e)=>e.moyenne!='-');
			moyClasse[id]=Math.floor((moy.reduce((s,e)=>s+parseFloat(e.moyenne || '0'),0)/moy.length)*100)/100;
		}
		return moyClasse[id];
	}

	static async getBulletinEleve(idDossierEleve,idClasse,idEval,clas=true,actu=false){
		let id='a'+(Array.isArray(idEval)?idEval.join(''):idEval)+''+idClasse;
		if(!elev[id] && !actu){
			let q=await crud_bulletin.read(id);
			if(q._id) elev[id]=q.bulletin;
			else crud_bulletin.del_element(id);
		}
		if(actu) elev[id]=undefined;
		if(!(elev[id] || []).length){
			const enseignement_classe=(await Enseignement_api.read_all_enseignement())
				.filter(e=>e.idClasse==idClasse).map(e=>({
					_id:e._id,
					idGroupe:e.idGroupe,
					idMatiere:e.idMatiere,
					idClasse:e.idClasse,
					coefficient:e.coefficient,
					nomMatiere:e.nomMatiere,
					nomPersonnel:e.nomPersonnel,
					nomGroupe:e.nomGroupe
				}))
			const groupe=[];
			enseignement_classe.forEach(e=>{
				if(!groupe.some(a=>a._id==e.idGroupe)) groupe.push({_id:e.idGroupe,nomGroupe:e.nomGroupe})
			});
			let eleve=(await Dossier_eleve_api.get_dossier_eleve_by_annee()).filter((e)=>e.idClasse==idClasse);
			elev[id]=eleve.map((el)=>{
				if(!el.note) return el;
				let mat={};
				let groupe={};
				let notes=(el.note || []).filter((e)=>idEval.indexOf(e.idEvaluation)!=-1 && e.note!='' && e.idClasse==idClasse);
				// liste de note par enseignement 
				for(let i=0;i<notes.length;i++){
					let n=notes[i];
					if(!mat['a'+n.idEnseignement]) mat['a'+n.idEnseignement]=[];
					mat['a'+n.idEnseignement].push(n);
				}
				// moyenne des notes
				let note=[];
				for(let i in mat){
					let d={};
					[
						'nomMatiere','nomPersonnel','nomClasse','idGroupe','idEnseignement',
						'nomGroupe','nomPersonnel','coefficient','_id',
					].forEach(a=>d[a]=mat[i][0][a]);
					let dat={
						...d,
						idEval:id,
						note:Math.floor((mat[i].reduce((s,e)=>s+parseFloat(e.note || 0),0)/mat[i].length)*100)/100
					}
					note.push(dat);
					if(!groupe['a'+dat.idGroupe] && dat.idGroupe) groupe['a'+dat.idGroupe]=[];
					if(dat.idGroupe) groupe['a'+dat.idGroupe].push(dat);
				}
				// moyenne du groupe
				let g=[];
				// if(clas) console.log(groupe);
				for(let i in groupe){
					const totalNote=groupe[i].reduce((s,e)=>s+parseFloat(e.note || 0)*(e.coefficient || 0),0)
					const totalCoef=groupe[i].reduce((s,e)=>s+parseFloat(e.coefficient || 0),0)
					g.push({
						...groupe[i][0],
						idEval:id,
						totalNote,
						totalCoef,
						note:Math.floor((totalNote/totalCoef)*10)/10
					})
				}
				// console.log(g);
				let total=Math.floor((note.reduce((s,e)=>s+(e.note || 0)*(e.coefficient || 0),0))*100)/100;
				let totalCoef=note.reduce((s,e)=>s+parseFloat(e.note?(e.coefficient || 0):0),0);
				let moyenne=Math.floor((total/totalCoef)*100)/100;
				return {...el,noteG:g,note:notes,noteF:note,moyenne:moyenne || 0,total:total}
			});
			let p=1;
			let moy;
			elev[id].sort((a,b)=>b.moyenne - a.moyenne);
			for(let i=0;i<elev[id].length;i++){
				const e=elev[id][i];
				if(moy!=undefined){
					if(moy==e.moyenne) p=p+'ex';
					else {p=(p+1)+'ème';moy=e.moyenne}
				}else moy=e.moyenne;
				let rang=(p==1?(e.genre=='Masculin'?'1er':'1ère'):p);
				p=parseInt(p);
				let d={};
				[
					'nomEleve','prenomEleve','nomClasse','idClasse','dateNais','_id','idDossierEleve',
					'lieuxNais','matricule','total'
				].forEach(a=>d[a]=e[a]);
				elev[id][i]={
					...(await Bulletin_api.complete(e.idDossierEleve,idEval,idClasse,actu)),
					...d,
					moyenne:(isNaN(e.moyenne)?'-':e.moyenne),
					rang:(isNaN(e.moyenne)?'-':rang),
					noteF:(clas?classNote(e.noteF):e.noteF),
					noteG:(clas?classNote(e.noteG,'idGroupe'):e.noteG),
					moyenne_classe:Bulletin_api.MoyClasse(idClasse,idEval,actu),
					bilan_enseignement:enseignement_classe.map(a=>({...a,...Bulletin_api.BilanNote(a._id,idClasse,idEval,'idEnseignement',actu)})),
					bilan_groupe:groupe.map(a=>({...a,...Bulletin_api.BilanNote(a._id,idClasse,idEval,'idGroupe',actu)})),
					idEval
				}
			};
			if(clas){
				await crud_bulletin.indexDb.delete('classe_evaluation_annee',id+configs.idAnnee);
				crud_bulletin.create({classe_evaluation:id,bulletin:elev[id]})
			}
		}
		if(idDossierEleve=='') return elev[id];
		else return elev[id].filter((e)=>e._id==idDossierEleve)[0];
	}

	static async complete(idDossier,idEval,idClasse,actu){
		let evaluations=await evaluatio();
		const eva=(id)=>{
			let pos={}
			const isEval=(idEva,a,isArray=false)=>{
				let t=false;
				if(Array.isArray(idEva) && isArray){
					t=idEva.some(e=>e==a);
				}if(!isArray) t=(a==idEva)
				return t;
			}
			for(let i=0;i<evaluations.length;i++){
				let e=evaluations[i];
				let t=false;
				if(Array.isArray(id)){
					t=id.some(a=>isEval(e._id,a,true))
				}else t=isEval(e._id,id);
				if(t){
					pos={...e}
					break;
				}
			}
			return pos; 
		}
		let res={};
		const evale=Array.isArray(idEval)?(idEval.length>3?{value:'Annuelle'}:eva(idEval)):eva(idEval);
		res.nomEval=evale.value || '';
		res.annee=(await Annee_api.read_annee()).annee;
		const principal=(await Principal_api.read_all_principal()).filter(e=>e.idClasse==idClasse)[0] || {};
		res.principal={nomPersonnel:principal.nomPersonnel || '',idPrincipal:principal._id};
		if(Array.isArray(idEval)){
			if(idEval.length==2){
				console.log(idDossier,idEval,idClasse)
				res.eval=await Promise.all(idEval.map(e=>Bulletin_api.getBulletinEleve(idDossier,idClasse,e,actu)))
			}
			if(idEval.length==6){
				res.trim=await Promise.all(evaluations.filter((e,i)=>i>5&&i<9).map(e=>Bulletin_api.getBulletinEleve(idDossier,idClasse,e._id,actu)))
			}
		}
		return res;
	}

}