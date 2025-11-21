// icon


export default function BtnAction({onClick,className,icon}){

	return <button onClick={onClick} className={`${className} cursor-pointer pointer rounded-full  p-2 `}>
		{icon}
	</button>

}