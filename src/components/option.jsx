// react
import {useRef,useState,reactNode,useEffect,useLayoutEffect} from 'react';
// component
import {use_context} from './provider'

// icon
import {MdMoreVert} from 'react-icons/md'

export default function Option({options,classNameOption='',isDepend=true}) {
    
    const {show_menu_lateral}=use_context();
    const [click, setClick] = useState(false);
    const [left,setLeft]=useState(0)
    const ref = useRef(null);

    const getLeft=()=>{
        if(ref.current){
            console.log(ref.current.getBoundingClientRect().x+window.scrollX);
            setLeft(parseInt(ref.current.getBoundingClientRect().x+window.scrollX))
        }
    }
    useEffect(() => {
        function handleClick(event) {
            if (ref.current && !ref.current.contains(event.target)) {
                setClick(false);
            }
        }
        document.addEventListener("mouseover", handleClick);
        document.addEventListener("touchmove", handleClick);
        document.addEventListener("click", handleClick);
        return () => {
            document.removeEventListener("click", handleClick);
            document.removeEventListener("mouseover", handleClick);
            document.removeEventListener("touchmove", handleClick)
        };
    }, []);

    // useEffect(()=>{
    //     if(!isDepend) return;
    //     setTimeout(()=>getLeft(),6*100);
    //     window.addEventListener('resize',getLeft);
    //     window.addEventListener('scroll',getLeft);
    //     return ()=>{
    //         window.removeEventListener('scroll',getLeft);
    //         window.removeEventListener('resize',getLeft);
    //     }
    // },[show_menu_lateral])

    const Btn = ({ icon, text, onClick }) => {
        return <div
            onClick={onClick}
            className='text-sm flex items-center px-2 hover:bg-[#f2f2f2] my-2 border p-2 rounded-full cursor-pointer border-gray-300'
        >
            <div className='flex items-center pr-2'>{icon}</div>
            <div className='flex items-center'>{text}</div>
        </div>
    }

    return <div ref={ref} className='bg-white border border-gray-300 py-1 px-2 rounded-[20px]'>
        <div 
            className={`flex cursor-pointer items-center text-sm`} 
            onMouseOver={() =>{
                setClick(true);
                getLeft()
            }}
            onClick={()=>{
                setClick(true);
                getLeft();
            }}
        >
            Option <MdMoreVert className='text-xl' />
        </div>
        <div 
            style={{left:left?(left)+'px':'auto'}}
            className={`${click ? 'block' : 'hidden'} ${classNameOption} p-2 rounded-[10px] shadow my-[5px] bg-white absolute transition-all duration-500 overflow-y-auto`}>
            {(options || []).map((item,i)=>(
                <Btn
                    key={i}
                    onClick={item.onClick}
                    icon={item.icon}
                    text={item.label}
                />
            ))}
        </div>
    </div>
}