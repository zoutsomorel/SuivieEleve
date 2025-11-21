
export default function Info_table({titre='',info=[]}){
	return <table className='border border-gray-300 w-full'>
		{titre && <caption className='text-xl font-bold'>{titre}</caption>}
		<tbody>{info.map((e,i)=><Info key={i} {...e}/>)}</tbody>
	</table>
}

function Info({value,titre}){
	return <tr>
		<td className='bg-[#f2f2f2] text-start text-middle font-bold p-2 border border-gray-300'>{titre}</td>
		<td className='text-align-middle text-start p-2 border border-gray-300'>{value}</td>
	</tr>
}