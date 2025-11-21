import List_print from '../list-print'

export default function List_sections({
	data,label,label_excel
}){
	return <List_print
		titres={['Nom']}
		data={data.map(e=>([e.nomSection]))}
		label_excel={label_excel}
		label={label}
		className='h-[65vh]'
	/>
}