import Table from './table'
import {Pdf,Excel} from './print'


export default function List_print({
	data,label,titres,label_excel,className='h-[50vh]'
}){

	return <>
		{/*liste*/}
		<div className={`${className} overflow-auto py-2 border-t border-b border-gray-300`}>
			{typeof(label)=='string'?<div className='text-center text-2xl print:text-[20px] font-bold py-2'>{label}</div>:
				<>{label}</>
			}
			<Table
				values={data}
				titres={titres}
			/>
		</div>
		<div className='flex justify-center my-2'>
			<div className='px-2'>
				<Pdf
					data={data}
					titres={titres}
					linePrint={10}
					label={label}
				/>
			</div>
			<div className='px-2'>
				<Excel
					data={data}
					titres={titres}
					label={label_excel}
				/>
			</div>
		</div>
	</>

}