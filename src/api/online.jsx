
let a;
export default async function onLine() {
    try {
        return true;
        if(a!=undefined) return a;
        if(a==undefined){
            await fetch("https://www.google.com/favicon.ico", {method: 'HEAD', mode: 'no-cors'});
            a=true;
        }
        if(a!=undefined) setTimeout(()=>a=undefined,30000)
        return true;
    } catch (error) {
        a=false;
        console.log("Pas de connexion Internet");
        return false;
    }
}
