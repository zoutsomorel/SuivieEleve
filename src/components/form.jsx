// react
import {useRef,Fragment,useState} from 'react'

// composant
import SelectSearch from './select';
import SelectSearchMultiple from './selectMultiple'
import Input from './input'
import TextArea from './textArea'

export default function Form({
	col_element=1,champs=[],handleSubmit,title='',label_submit='Ajouter',
	onExcel,className,error,success
}){

	let p=[];
	let ref=useRef(null);
	const [key,setKey]=useState(Date.now())
	return <form 
		className={`${className}`}
		onSubmit={(e)=>handleSubmit(e)}
	>
		{title && <div className='text-center text-3xl font-bold'>{title}</div>}
		{champs.map((item,i)=>{
			p.push(<Node key={i} {...item}/>)
			if((i+1)%col_element==0){
				let a=[...p];
				p=[];
				return <div key={i} className={`${i==0?'my-[15px]':'my-[20px]'} flex`}>
					{a}
				</div>
			}
			if(i==(champs.length-1)){
				for(let j=p.length;j<col_element;j++) p.push(<div key={j} className='flex-1'></div>); 
				return <Fragment key={i}>
					{!!p.length && <div className={`${i==0?'my-[15px]':'my-[20px]'} flex`}>
						{p}
					</div>}
				</Fragment>
			}
		})}
		{
			onExcel && (<>
				<div className='flex justify-center'><div className='relative top-[10px] bg-white w-[70px]'>Ou</div></div>
				<div className='border-b border-t border-dashed border-gray-300 py-5 flex justify-center'>
					<div 
						className='cursor-pointer min-w-[100px] py-2 px-5 rounded-full bg-green-500 text-white'
						onClick={()=>{ref.current.click()}}
					>Uploader un excel</div>
					<input 
						key={key}
						onChange={(e)=>{
							// setLabel_excel(e.target.value.split('\\').at(-1));
							onExcel(e,()=>setKey(Date.now()))
						}}
						ref={ref} type='file' accept={'.xls,.xlsx,.xlsm,.csv'} 
						className='hidden'
					/>
				</div>
			</>)
		}
		{error && (<><br/>
			<div className='p-5 rounded-full bg-red-500 text-white text-center w-full'>
				{error}
			</div>
		</>)}
		{success && (<><br/>
			<div className='p-5 rounded-full bg-green-500 text-white text-center w-full'>
				{success}
			</div>
		</>)}
		<div className='flex justify-end my-2'>
			<input 
				type='submit' 
				value={label_submit} 
				className='min-w-[150px] cursor-pointer py-[10px] bg-blue-500 text-white rounded-full px-5'
			/>
		</div>
	</form>

}

function Node({node='input',type='',info='',value,setValue,options=[],icon,onClick,label='',required=true}){
	return <div className='flex-1 mx-2'>
		{node=='select' && <SelectSearch label={label || ''} onClick={(a)=>{if(onClick) onClick(a)}} icon={icon} value={value} setValue={setValue} options={options}/>}
		{node=='input' && <Input required={required} type={type || 'text'} label={label || ''} onClick={(a)=>{if(onClick) onClick(a)}} icon={icon} value={value} setValue={setValue} />}
		{node=='textarea' && <TextArea required={required} type={type || 'text'} label={label || ''} onClick={(a)=>{if(onClick) onClick(a)}} icon={icon} value={value} setValue={setValue} />}
		{node=='select_multiple' && <SelectSearchMultiple label={label || ''} onClick={(a)=>{if(onClick) onClick(a)}} icon={icon} value={value} setValue={setValue} options={options}/>}
		{info && <div className='absolute'>{info}</div>}
	</div>

}