import api from './api';
import {bd} from './bd';
import onLine from './online'
import {objectId} from './morel_save';

export class IndexDb{
	constructor({table}){
		this.table=table
	}
	async create(data,att){
		if(Array.isArray(data)){
			return await Promise.all(data.map(e=>this.create(e,att)));
		}
		if(!data._id) data._id=objectId();
		let q=await bd.addElement(data,this.table);
		if(!q && att){
			await this.update(att,data[att],data) 
		}
		return data;
	}
	async update(att,test,value){
		await bd.updateElement(value,test,this.table,att);
		return await this.read(att,test);
	}
	async read(att,test){
		return await bd.getElement(test,this.table,att);
	}

	async delete(champ='',id=''){
		await bd.deleteElement(id,this.table,champ,false);
	}
}

export default class Crud{
	constructor({
		endPoint,table,index,timeState=5*1000*60,id='_id'
	}){
		this.id=id
		index=index || table;
		this.set_index(index);
		this.table=table;
		this.indexDb=new IndexDb({table})
		this.endPoint=endPoint;
		this.timeState=timeState;
	}
	init_all(){
		Crud.table[this.index].is_get_all=false
	}
	set_index(index){
		this.index=index;
		if(!Crud.table) Crud.table={};
		if(!Crud.table[index]) Crud.table[index]={};
		if(!Crud.table[index].element) Crud.table[index].element={}
		if(!Crud.table[index].is_get_all) Crud.table[index].is_get_all=false;
	}
	set_endPoint(endPoint){
		this.endPoint=endPoint;
	}
	async create(data,indexDb=false,att){
		let q;
		if((await onLine()) && !indexDb){
			q=(await api.post(this.endPoint,data)).data.data;
		}
		if(typeof q=='string') return q;
		if(Array.isArray(q)){
			if(typeof q[0]=='string') return q.join(', ');
		}
		if(att){
			let a=(await this.indexDb.read(att,data[att]));
			if(a[0]) return this.table+' '+data[att]+' existe deja';;
		}
		return this.push_cache(await this.indexDb.create(q || {...data,action:'s'},att));
	}

	async update(id,data,indexDb=false,att){
		let q;
		if((await onLine()) && !indexDb){
			q=(await api.put(this.endPoint,data)).data.data;
		}
		if(typeof q=='string') return q;
		if(att && !q){
			let a=await this.indexDb.read(att,data[att]);
			if(a[0]) return this.table+' '+data[att]+' existe deja';
		}
		q=q?q:{
			...data,
			...(!indexDb?{action:data.action || 'u'}:{}),
			_id:id
		}
		// console.log(q);
		return await this.push_cache(q,true);
	}
	async push_cache(data,is_mod,all=false){
		if(!data) return {};
		if(Array.isArray(data)){
			if(all){
				Crud.table[this.index].is_get_all=true;
				// effacer les elements pour les rafrechir apres quelque minute
				let index=this.index;
				setTimeout(()=>{	
					Crud.table[index].element={};
					Crud.table[index].is_get_all=false;
				},this.timeState)
			}
			return await Promise.all(data.map(e=>this.push_cache(e,is_mod)))
		}
		if(!data[this.id]){
			Crud.table[this.index].element['a'+(data.id || '')]={};
			return data;
		}
		if(!Crud.table[this.index].element['a'+data[this.id]] || is_mod){
			let a={};
			console.log(data);
			if(is_mod) a=(await this.indexDb.update(this.id,data[this.id],data))[0];
			else{
				a=(await this.indexDb.read(this.id,data[this.id]))[0];
				if(!a) a=await this.indexDb.create(data);
			}
			if(is_mod){
				console.log(a,this.id);
			}
			Crud.table[this.index].element['a'+a[this.id]]={...a};
		} 
		return data;
	}
	refresh(id){
		if(Array.isArray(id)) return id.map(e=>this.refresh(e));
		setTimeout(()=>{
			Crud.table[this.index].element['a'+id]==undefined
		},this.timeState)
	}
	get_element(id){
		if(Array.isArray(id)) return id.map(e=>this.get_element(e))
		return Crud.table[this.index].element['a'+id]
	}
	del_element(id){
		Crud.table[this.index].element['a'+id]=undefined;
	}
	async read(id,indexDb=false){
		if(!id) return {};
		let q;
		q=this.get_element(id);
		if(!q){
			let a=true
			if((await onLine()) && !indexDb){
				q=q || (await api.get(this.endPoint+'/'+id)).data.data;
				if(!q[this.id]) q={id}
			}
			else{
				a=false;
				q=(await this.indexDb.read(this.id,id))[0] || {id};
			}
			this.refresh();
		}
		return this.push_cache(q,false);
	}

	async read_many(ids,indexDb=false){
		if(!(await onLine()) || indexDb){
			return await this.push_cache(await this.read(ids,indexDb))
		}
		let id=[];
		ids.forEach(e=>{
			if(!this.get_element(e)) id.push(e);
		})
		this.refresh(id);
		if(id.length)
			await this.push_cache((await api.post(this.endPoint+'/read_many',{ids:id})).data.data) 
		return this.get_element(ids);
	}

	async read_all(indexDb=false){
		let q=[];
		if(!Crud.table[this.index].is_get_all){
			Crud.table[this.index].element={};
			// chercher les elements
			if((await onLine()) && !indexDb){
				q=(await api.get(this.endPoint)).data.data;
				if(!Array.isArray(q)) q=[];
				// await this.indexDb.create(q);
			}
			else q=await this.indexDb.read('','');
			await this.indexDb.delete();
			Crud.table[this.index].is_get_all=true;
			// effacer les elements pour les rafrechir apres quelque minute
			let index=this.index;
			setTimeout(()=>{	
				Crud.table[index].element={};
				Crud.table[index].is_get_all=false;
			},this.timeState)		
		}
		else{
			for(let i in Crud.table[this.index].element){
				let a=Crud.table[this.index].element[i];
				if(Object.keys(a).length>2) q.push(a);
			}
		}
		return this.push_cache(q || []);
	}
	async get(url){
		if(!(await onLine())) return {};
		else return (await api.get(url)).data.data;
	}
	async post(url,data){
		if(!(await onLine())) return {};
		else return (await api.post(url,data)).data.data;
	}
	async update_element(id,data){
		data={...(this.read(id,false)),...data}
		return await this.update(id,data,false);
	}

	async save_to_server(data){
		if(!(await onLine())) return data;
		if(data.action=='u'){
			return await this.update(data._id,data);
		}
		if(data.action=='s'){
			await this.indexDb.delete('_id',data._id);
			return await this.create(data)
		}
	}
}


