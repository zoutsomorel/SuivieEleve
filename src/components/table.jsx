// interface


export default function Table({values=[],titres,linePrint,begin=0,onClick,label}){
	linePrint=linePrint || values.length;
	let tab=[];
	let c=0;
	// decouper le tableaux par page
	for(let i=0;i<values.length;i++){
		if(i%linePrint==0 && i!=0) c++;
		if(tab[c]==undefined) tab[c]=[];
		tab[c].push(values[i]);
	}
	return <>
	{tab.map((values,j)=>(
		<div key={j} className={`${tab[j+1]?'print:h-[1123px]':''}`}>
			{label && <>{label}</>}
			<table className='w-full'><tbody>

				<tr 
					className={`bg-[#f2f2f2]`}>
					<th className='border-gray-300 p-2 text-start border'>N&deg;</th>
					{titres.map((item,i)=>(
						<th key={i} className='border-gray-300 p-2 text-start border'>{item}</th>
					))}
				</tr>
				{/*values*/}
				{values.map((item,i)=>(
					<tr 
						onClick={()=>{
							if(onClick) onClick(values,i + j * linePrint + begin);
						}}
						className={`${onClick?'cursor-pointer':''}`}
						key={i}
					>
						<td className='border p-2 text-start border-gray-300'>{i + j * linePrint + begin + 1}</td>
						{item.map((td,j)=>(
							<td 
								key={j} 
								className={` border p-2 text-start border-gray-300`}
							>{td}</td>
						))}
					</tr>
				))}
			</tbody>
			</table>
		</div>
	))}
		
	</>
}

export function TableSkeleton({numLine=7,numCol=3}){
	
	// tab des lignes et colonne
	let tabLine=[];
	let tabCol=[];
	for(let i=0;i<(numLine>numCol?numLine:numCol);i++){
		if(i<numLine) tabLine.push(1);
		if(i<numCol) tabCol.push(1);
	}

	return <table className='w-full'>
	<tbody>
		{tabLine.map((item,i)=>(
			<tr key={i}>
				{tabCol.map((itemCol,j)=>(
					<td key={j} className='p-2 border-gray-300 border'>
						<div className="h-[20px] w-[70%] bg-gray-300 rounded-full animate-pulse"></div>
					</td>
				))}
			</tr>
		))}
	</tbody>
	</table>

}