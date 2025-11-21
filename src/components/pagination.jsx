import React, { useState } from 'react';


export default function Pagination({ data, segment, setSegment, pageSize = 5 }){

	let totalPage=Math.ceil((typeof data=='number'?data:data.length)/pageSize);
	let tab=new Array(totalPage).fill(1);
	const classe='border border-gray-300 p-2 cursor-pointer'
	return <div className='overflow-x-auto w-full'>
		<table >
			<tbody>
				<tr>
					<td
						onClick={()=>setSegment(Math.max(segment - 1, 0))}
						className={`${classe} ${segment==0?'':'text-blue-500'}`}
						>&lt;&lt;Previous</td>
					{tab.map((item,i)=>(
						<td 
							key={i} 
							className={`${classe} px-5 ${i==segment?'bg-blue-500 text-white':''}`}
							onClick={()=>{setSegment(i)}}
						>
							{i}
						</td>
					))}
					<td 
						onClick={()=>setSegment(Math.min(segment + 1, totalPage - 1))}
						className={`${classe} ${segment==(totalPage-1)?'':'text-blue-500'}`}
					>Next&gt;&gt;</td>
				</tr>
			</tbody>
		</table>
	</div>
}

