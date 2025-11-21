// api
import Crud from './crud'

const configs={
	idEcole:sessionStorage.getItem('idEcole') || '687d6268aaac859a449d824e',
	idAnnee:localStorage.getItem('idAnnee') || '6881234fa68eace1d6776ea3' 
}


const endPoint='/ecole';
let plusIdEcole=0;
let ecole;
export const crud_ecole=new Crud({endPoint:endPoint,table:'ecole'})

export default class Ecole_api{

	static async create_ecole(data){
		return await crud_ecole.create(data)
	}

	static async read_ecole(idEcole=configs.idEcole){
		return await crud_ecole.read(idEcole)
	}

	static async getAllEcole(){
		let data=(await api.get(endPoint+'/all/'+plusIdEcole)).data.data;
		if(data.length>0) plusIdEcole=data[data.length-1]._id;
		else plusIdEcole=0;
		return data;
	}

	static async liste_ecole(){
		let q=await crud_ecole.get(endPoint+'/liste');
		if(!Array.isArray(q)) return [await Ecole_api.read_ecole(configs.idEcole)];
		return q;
	}

	static async updateEcole(data){
		return (await api.put(endPoint,data)).data.data
	}

	static async updateDateExp(date,idEcole){
		return (await api.get(endPoint+'/dateExp/'+idEcole+'/'+date)).data.data;
	}
}

// auvegrade loacal;

/*
	creer la base index db ecole
	sauvegarder les informations quand on veux une ecole
	prendre les informations de l'ecole dans la bd
*/

export class EcoleIDB{

	static async saveEcole(){
		if(!ecole) ecole=(await bd.getElement('','ecole',''))[0];
		await bd.deleteElement('','ecole','');
		await bd.addElement(ecole,'ecole');
	}

	static async save(data,type){
		if(Array.isArray(data)){
			data.forEach((e)=>EcoleIDB.save(e,type));
			return data;
		}
		let erreur=[];
		if(!ecole[type]) ecole[type]=[];
		const nom='nom'+type.charAt(0).toUpperCase() + type.slice(1).toLowerCase();
		if(Array.isArray(data[nom])){

			ecole[type].forEach((e)=>{
				if(data[nom].indexOf(e[nom])!=-1) erreur.push(type+' '+e[nom]+' existe deja')
			});
			if(erreur.length) return erreur;

			let _id=Date.now();
			let a=(e)=>{
				let a={};
				a[nom]=e;
				return a;
			}
			data=data[nom].map(e=>({...data,...a(e),...(!data._id?{action:'s',_id:'a'+_id++}:{})}));
			ecole[type].push(...data);
		}else{
			let online=await onLine();
			let er;
			ecole[type].forEach((e)=>{
				if(e[nom]==data[nom] && !online){
					er=type+' '+e[nom]+' existe deja';
					return;
				}
			});
			if(er) return er;
			data={...data,...(!online?{action:'s',_id:'a'+objectId()}:{})}
			ecole[type].push(data);
		}
		EcoleIDB.saveEcole();
		return data;
	}

	static async update(data,type){
		if(!ecole[type]) ecole[type]=[];
		const online=!(await onLine());
		const nom='nom'+type.charAt(0).toUpperCase() + type.slice(1).toLowerCase();
		let er;
		ecole[type].forEach((e)=>{
			if(e[nom]==data[nom] && e._id!=data._id){
				er=type+' '+e[nom]+' existe deja';
				return;
			}
		});
		if(er) return er;
		ecole[type]=ecole[type].map((e)=>{
			if(data._id==e._id) return {...data,...(online?{action:'u'+(e.action || '')}:{})}
			return e;
		});
		EcoleIDB.saveEcole();
		return data;
	}

	static async desactive(_id,type){
		const online=!(await onLine());
		ecole[type].map((e)=>{
			if(_id==e._id) return {
				...e,
				...(online?{action:'d'+(e.action || '').split('a').join('')}:{})
			}
		});
		EcoleIDB.saveEcole();
		return true;
	}

	static async active(_id,type){
		const online=!(await onLine());
		ecole[type].map((e)=>{
			if(_id==e._id) return {
				...e,
				...(online?{action:'a'+(e.action || '').split('d').join('')}:{})
			}
		});
		EcoleIDB.saveEcole()
		return true;
	}

	static async getAll(type){
		if(!ecole) ecole=(await bd.getElement('','ecole',''))[0];
		return (ecole || {})[type] || [];
	}

}