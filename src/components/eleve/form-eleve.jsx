// react
import {useState,useEffect} from 'react'

// component
	import Form from '../form'
	import {use_context} from '../provider'
	import Loader from '../loader'
	import Popup from '../popup'
	import {exportToExcel,readExcel} from '../print'
	import Save_excel_eleve from './save-excel-eleve'

// icon
	import { FaRegUser } from "react-icons/fa"
	import { BsGenderMale,BsCalendarDate,BsTelephone } from "react-icons/bs"
	import { RiParentFill } from "react-icons/ri"
	import { SiGoogleclassroom } from "react-icons/si"
	import { PiNumberCircleNineLight } from "react-icons/pi"
	import { GiPositionMarker } from "react-icons/gi"

// api
	import Classe_api from '../../api/classe-api';
	import Eleve_api from '../../api/eleve-api'

// utils
	import {use_list_option} from '../../utils'


const tableaux = [
    // -------------------- 1ere all --------------------
    ["Ndongo","Jean","M","05/03/2010","Yaoundé","Mbia Paul","690000001","1ere all","1ereall001"],
    ["Mbia","Anna","F","12/04/2011","Douala","Talla Marc","690000002","1ere all","1ereall002"],
    ["Essomba","Lina","F","21/11/2010","Bafoussam","Owona Jean","690000003","1ere all","1ereall003"],
    ["Talla","Paul","M","03/01/2009","Yaoundé","Ndongo Marc","690000004","1ere all","1ereall004"],
    ["Nana","Eva","F","14/04/2010","Kribi","Ngono Pierre","690000005","1ere all","1ereall005"],
    ["Kemajou","Marc","M","09/06/2011","Douala","Abega Luc","690000006","1ere all","1ereall006"],
    ["Owona","Luc","M","17/09/2010","Limbe","Fokou Anna","690000007","1ere all","1ereall007"],
    ["Abega","Marie","F","28/02/2009","Bertoua","Nana Jean","690000008","1ere all","1ereall008"],
    ["Ngono","Sofia","F","07/10/2011","Yaoundé","Essomba Marc","690000009","1ere all","1ereall009"],
    ["Fokou","Marc","M","30/12/2010","Douala","Talla Anna","690000010","1ere all","1ereall010"],

    // -------------------- 1ere arab --------------------
    ["Mbia","Pierre","M","05/05/2011","Bafoussam","Ndongo Luc","690000011","1ere arab","1erearab001"],
    ["Talla","Marie","F","15/02/2010","Douala","Owona Marc","690000012","1ere arab","1erearab002"],
    ["Abega","Lina","F","09/09/2009","Yaoundé","Ngono Jean","690000013","1ere arab","1erearab003"],
    ["Essomba","Paul","M","22/03/2011","Kribi","Fokou Pierre","690000014","1ere arab","1erearab004"],
    ["Nana","Anna","F","11/12/2010","Limbe","Ndongo Paul","690000015","1ere arab","1erearab005"],
    ["Fokou","Jean","M","03/06/2009","Yaoundé","Kemajou Marie","690000016","1ere arab","1erearab006"],
    ["Kemajou","Marc","M","17/01/2011","Bertoua","Abega Luc","690000017","1ere arab","1erearab007"],
    ["Ngono","Eva","F","28/04/2009","Douala","Nana Pierre","690000018","1ere arab","1erearab008"],
    ["Ndongo","Luc","M","20/07/2010","Limbe","Essomba Marc","690000019","1ere arab","1erearab009"],
    ["Owona","Sofia","F","29/11/2011","Bafoussam","Talla Jean","690000020","1ere arab","1erearab010"],

    // -------------------- 1ere chi --------------------
    ["Talla","Jean","M","08/06/2010","Limbe","Mbia Paul","690000021","1ere chi","1erechi001"],
    ["Owona","Lina","F","17/03/2011","Kribi","Nana Marc","690000022","1ere chi","1erechi002"],
    ["Abega","Luc","M","25/02/2009","Bertoua","Fokou Anna","690000023","1ere chi","1erechi003"],
    ["Mbia","Eva","F","14/09/2010","Yaoundé","Ngono Pierre","690000024","1ere chi","1erechi004"],
    ["Nana","Marc","M","03/05/2011","Douala","Essomba Jean","690000025","1ere chi","1erechi005"],
    ["Ngono","Anna","F","11/11/2010","Limbe","Ndongo Luc","690000026","1ere chi","1erechi006"],
    ["Fokou","Pierre","M","28/01/2011","Bafoussam","Kemajou Paul","690000027","1ere chi","1erechi007"],
    ["Essomba","Marie","F","30/12/2009","Douala","Abega Luc","690000028","1ere chi","1erechi008"],
    ["Kemajou","Sofia","F","09/04/2010","Kribi","Talla Jean","690000029","1ere chi","1erechi009"],
    ["Ndongo","Paul","M","18/08/2011","Yaoundé","Owona Marc","690000030","1ere chi","1erechi010"],

    // -------------------- 1ere esp --------------------
    ["Nana","Jean","M","02/03/2011","Douala","Mbia Luc","690000031","1ere esp","1eresp001"],
    ["Fokou","Eva","F","19/11/2010","Kribi","Essomba Marc","690000032","1ere esp","1eresp002"],
    ["Essomba","Marc","M","11/08/2009","Yaoundé","Talla Pierre","690000033","1ere esp","1eresp003"],
    ["Abega","Sofia","F","05/01/2011","Limbe","Kemajou Paul","690000034","1ere esp","1eresp004"],
    ["Owona","Marie","F","24/06/2010","Bertoua","Nana Jean","690000035","1ere esp","1eresp005"],
    ["Ndongo","Luc","M","18/04/2011","Douala","Ngono Marc","690000036","1ere esp","1eresp006"],
    ["Mbia","Anna","F","07/10/2010","Yaoundé","Fokou Jean","690000037","1ere esp","1eresp007"],
    ["Talla","Paul","M","23/02/2009","Kribi","Abega Marie","690000038","1ere esp","1eresp008"],
    ["Ngono","Lina","F","14/05/2010","Limbe","Ndongo Pierre","690000039","1ere esp","1eresp009"],
    ["Kemajou","Pierre","M","12/07/2011","Bafoussam","Owona Marc","690000040","1ere esp","1eresp010"],

    // -------------------- 2nd A4 all --------------------
["Ngono","Anna","F","04/02/2010","Yaoundé","Mbia Paul","690000041","2nd A4 all","2nda4all001"],
["Talla","Jean","M","15/03/2011","Douala","Nana Marc","690000042","2nd A4 all","2nda4all002"],
["Owona","Marie","F","21/09/2009","Kribi","Kemajou Paul","690000043","2nd A4 all","2nda4all003"],
["Fokou","Luc","M","10/01/2010","Limbe","Talla Pierre","690000044","2nd A4 all","2nda4all004"],
["Nana","Sofia","F","08/07/2011","Bafoussam","Ndongo Jean","690000045","2nd A4 all","2nda4all005"],
["Ndongo","Marc","M","03/04/2009","Yaoundé","Owona Marie","690000046","2nd A4 all","2nda4all006"],
["Mbia","Eva","F","27/11/2010","Bertoua","Abega Luc","690000047","2nd A4 all","2nda4all007"],
["Essomba","Paul","M","19/06/2011","Douala","Ngono Pierre","690000048","2nd A4 all","2nda4all008"],
["Abega","Lina","F","30/08/2009","Yaoundé","Fokou Jean","690000049","2nd A4 all","2nda4all009"],
["Kemajou","Pierre","M","05/05/2010","Kribi","Owona Marc","690000050","2nd A4 all","2nda4all010"],

// -------------------- 2nd A4 esp --------------------
["Ndongo","Jean","M","12/03/2011","Douala","Mbia Luc","690000051","2nd A4 esp","2nda4esp001"],
["Nana","Anna","F","09/11/2010","Kribi","Kemajou Jean","690000052","2nd A4 esp","2nda4esp002"],
["Talla","Marc","M","10/05/2009","Limbe","Ngono Pierre","690000053","2nd A4 esp","2nda4esp003"],
["Fokou","Eva","F","14/09/2011","Yaoundé","Essomba Paul","690000054","2nd A4 esp","2nda4esp004"],
["Kemajou","Marie","F","01/02/2010","Douala","Owona Marc","690000055","2nd A4 esp","2nda4esp005"],
["Owona","Luc","M","22/07/2009","Bertoua","Talla Jean","690000056","2nd A4 esp","2nda4esp006"],
["Essomba","Lina","F","18/04/2011","Kribi","Abega Luc","690000057","2nd A4 esp","2nda4esp007"],
["Abega","Paul","M","07/08/2010","Yaoundé","Nana Pierre","690000058","2nd A4 esp","2nda4esp008"],
["Mbia","Marie","F","25/12/2009","Douala","Ndongo Marc","690000059","2nd A4 esp","2nda4esp009"],
["Ngono","Pierre","M","03/10/2011","Kribi","Fokou Anna","690000060","2nd A4 esp","2nda4esp010"],

// -------------------- 2nd C --------------------
["Mbia","Pierre","M","02/03/2011","Bertoua","Ndongo Luc","690000061","2nd C","2ndc001"],
["Abega","Anna","F","11/02/2010","Kribi","Owona Marc","690000062","2nd C","2ndc002"],
["Ngono","Marc","M","17/09/2009","Douala","Talla Luc","690000063","2nd C","2ndc003"],
["Nana","Eva","F","06/01/2011","Limbe","Essomba Paul","690000064","2nd C","2ndc004"],
["Talla","Luc","M","26/04/2010","Yaoundé","Fokou Pierre","690000065","2nd C","2ndc005"],
["Fokou","Marie","F","24/06/2009","Bafoussam","Kemajou Jean","690000066","2nd C","2ndc006"],
["Kemajou","Sofia","F","29/08/2010","Douala","Abega Paul","690000067","2nd C","2ndc007"],
["Owona","Paul","M","13/07/2011","Yaoundé","Nana Jean","690000068","2nd C","2ndc008"],
["Essomba","Jean","M","08/10/2009","Kribi","Ndongo Pierre","690000069","2nd C","2ndc009"],
["Ndongo","Marie","F","04/11/2010","Limbe","Ngono Marc","690000070","2nd C","2ndc010"],

// -------------------- 3em all --------------------
["Talla","Jean","M","10/05/2011","Yaoundé","Nana Paul","690000071","3em all","3emall001"],
["Nana","Lina","F","20/03/2010","Douala","Mbia Marc","690000072","3em all","3emall002"],
["Owona","Marc","M","16/11/2009","Kribi","Kemajou Pierre","690000073","3em all","3emall003"],
["Ngono","Eva","F","02/02/2011","Limbe","Owona Jean","690000074","3em all","3emall004"],
["Mbia","Marie","F","24/07/2010","Bertoua","Essomba Paul","690000075","3em all","3emall005"],
["Fokou","Paul","M","14/01/2009","Yaoundé","Talla Pierre","690000076","3em all","3emall006"],
["Abega","Luc","M","11/04/2011","Bafoussam","Ndongo Luc","690000077","3em all","3emall007"],
["Kemajou","Anna","F","07/08/2010","Douala","Fokou Jean","690000078","3em all","3emall008"],
["Essomba","Marc","M","19/09/2009","Kribi","Abega Marie","690000079","3em all","3emall009"],
["Ndongo","Sofia","F","22/12/2010","Yaoundé","Mbia Paul","690000080","3em all","3emall010"],

// -------------------- 3eme arab --------------------
["Mbia","Jean","M","05/06/2011","Douala","Ngono Pierre","690000081","3eme arab","3emearab001"],
["Abega","Lina","F","17/04/2010","Kribi","Nana Paul","690000082","3eme arab","3emearab002"],
["Talla","Marie","F","21/02/2009","Limbe","Ndongo Jean","690000083","3eme arab","3emearab003"],
["Nana","Marc","M","03/08/2010","Yaoundé","Essomba Pierre","690000084","3eme arab","3emearab004"],
["Owona","Anna","F","28/01/2011","Douala","Fokou Jean","690000085","3eme arab","3emearab005"],
["Ngono","Luc","M","12/12/2009","Yaoundé","Abega Luc","690000086","3eme arab","3emearab006"],
["Fokou","Eva","F","09/05/2011","Kribi","Kemajou Paul","690000087","3eme arab","3emearab007"],
["Essomba","Marc","M","15/07/2010","Bertoua","Talla Pierre","690000088","3eme arab","3emearab008"],
["Kemajou","Marie","F","04/03/2009","Limbe","Ndongo Luc","690000089","3eme arab","3emearab009"],
["Ndongo","Pierre","M","30/11/2011","Bafoussam","Owona Marc","690000090","3eme arab","3emearab010"],

// -------------------- 3eme esp --------------------
["Nana","Jean","M","01/01/2011","Kribi","Fokou Paul","690000091","3eme esp","3emeesp001"],
["Talla","Anna","F","11/09/2010","Limbe","Kemajou Jean","690000092","3eme esp","3emeesp002"],
["Mbia","Marc","M","27/04/2009","Douala","Ndongo Pierre","690000093","3eme esp","3emeesp003"],
["Abega","Sofia","F","19/08/2010","Yaoundé","Owona Marc","690000094","3eme esp","3emeesp004"],
["Owona","Luc","M","07/12/2011","Bertoua","Ngono Marie","690000095","3eme esp","3emeesp005"],
["Kemajou","Marie","F","29/03/2009","Yaoundé","Essomba Paul","690000096","3eme esp","3emeesp006"],
["Ngono","Paul","M","05/07/2010","Douala","Talla Pierre","690000097","3eme esp","3emeesp007"],
["Essomba","Lina","F","02/05/2011","Kribi","Abega Luc","690000098","3eme esp","3emeesp008"],
["Fokou","Jean","M","21/10/2009","Limbe","Nana Jean","690000099","3eme esp","3emeesp009"],
["Ndongo","Eva","F","17/06/2010","Bafoussam","Mbia Paul","690000100","3eme esp","3emeesp010"],
	// -------------------2nd c-------------------------
 ["Talla","Mireille","F","2010-02-11","Douala","Talla René","690123451","2nd A4 esp","2A4ES001"],
 ["Foka","Didier","M","2009-12-28","Bafoussam","Foka Luc","677889012","2nd A4 esp","2A4ES002"],
 ["Ngapeth","Suzie","F","2010-04-01","Yaoundé","Ngapeth Rose","699112233","2nd A4 esp","2A4ES003"],
 ["Kamdem","Brice","M","2009-11-17","Dschang","Kamdem Joel","677556677","2nd A4 esp","2A4ES004"],
 ["Manga","Sorel","M","2010-06-21","Ebolowa","Manga Pierre","690332244","2nd A4 esp","2A4ES005"],
 ["Ondoua","Sarah","F","2010-03-12","Yaoundé","Ondoua Marc","681221100","2nd A4 esp","2A4ES006"],
 ["Abega","Honoré","M","2010-05-30","Douala","Abega Jean","692883471","2nd A4 esp","2A4ES007"],
 ["Essomba","Léa","F","2009-09-14","Kribi","Essomba Elise","694551293","2nd A4 esp","2A4ES008"],
 ["Owona","Kevin","M","2010-01-22","Yaoundé","Owona Patrice","677902210","2nd A4 esp","2A4ES009"],
 ["Meyong","Clarisse","F","2010-07-27","Edéa","Meyong Aline","690442210","2nd A4 esp","2A4ES010"],

// --------------------------3eme arab---------------------

 ["Hassan","Abderrahmane","M","2011-04-11","Garoua","Hassan Moussa","699002211","3eme arab","3AR001"],
 ["Sali","Amina","F","2011-02-14","Ngaoundéré","Sali Mariam","681112299","3eme arab","3AR002"],
 ["Sanda","Ousmane","M","2011-07-30","Maroua","Sanda Boubakari","677882112","3eme arab","3AR003"],
 ["Djibril","Aïscha","F","2011-09-05","Kaélé","Djibril Fatou","690221009","3eme arab","3AR004"],
 ["Abdou","Ibrahim","M","2011-12-11","Mora","Abdou Issa","692331100","3eme arab","3AR005"],
 ["Zakaria","Salimatou","F","2011-03-28","Kousséri","Zakaria Hadidja","699442211","3eme arab","3AR006"],
 ["Oumar","Mahamat","M","2011-10-14","Yagoua","Oumar Idriss","677991122","3eme arab","3AR007"],
 ["Fadimatou","Zara","F","2011-05-06","Guider","Fadimatou Roukaya","690114522","3eme arab","3AR008"],
 ["Hamid","Abakar","M","2011-08-19","Maroua","Hamid Souleyman","681220099","3eme arab","3AR009"],
 ["Bintou","Kadija","F","2011-11-22","Kousséri","Bintou Amina","694110045","3eme arab","3AR010"],


// -------------------------------3eme esp----------------------------------------
 
 ["Perez","Maria","F","2011-06-02","Douala","Perez Julio","699112200","3eme esp","3ESP001"],
 ["Martinez","Carlos","M","2011-01-29","Yaoundé","Martinez Rosa","690221100","3eme esp","3ESP002"],
 ["Gomez","Elena","F","2011-04-17","Kribi","Gomez Alicia","681445320","3eme esp","3ESP003"],
 ["Lopez","Javier","M","2011-10-11","Bafoussam","Lopez Marco","692998001","3eme esp","3ESP004"],
 ["Diaz","Sofia","F","2011-12-30","Edéa","Diaz Carmen","677341188","3eme esp","3ESP005"],
 ["Morales","Ruben","M","2011-03-19","Douala","Morales Ernesto","690555221","3eme esp","3ESP006"],
 ["Santos","Camila","F","2011-08-14","Yaoundé","Santos Mirabel","699880011","3eme esp","3ESP007"],
 ["Alonso","Luis","M","2011-05-08","Dschang","Alonso Carlos","681991200","3eme esp","3ESP008"],
 ["Vega","Paula","F","2011-07-23","Bamenda","Vega Denise","677204899","3eme esp","3ESP009"],
 ["Ortega","Diego","M","2011-02-26","Ngaoundéré","Ortega Pablo","692337451","3eme esp","3ESP010"],

 // ------------------------------4eme all----------------------------------

 ["Kengne","Laura","F","2012-01-11","Bafang","Kengne Mireille","690112233","4eme all","4ALL001"],
 ["Wamba","Steve","M","2012-04-22","Dschang","Wamba Denis","692440120","4eme all","4ALL002"],
 ["Ngongang","Alice","F","2012-06-17","Douala","Ngongang Sylvie","699113521","4eme all","4ALL003"],
 ["Kenfack","Armel","M","2012-10-09","Yaoundé","Kenfack Paul","677900221","4eme all","4ALL004"],
 ["Nanfack","Melissa","F","2012-03-01","Ebolowa","Nanfack Bernadette","681220130","4eme all","4ALL005"],
 ["Tatmfo","Junior","M","2012-08-24","Mbouda","Tatmfo Samuel","690994011","4eme all","4ALL006"],
 ["Bame","Floriane","F","2012-11-28","Bafoussam","Bame Solange","694221009","4eme all","4ALL007"],
 ["Kouete","Franck","M","2012-07-10","Kribi","Kouete Joseph","692311004","4eme all","4ALL008"],
 ["Fotso","Prisca","F","2012-02-15","Douala","Fotso Mireille","699884512","4eme all","4ALL009"],
 ["Kamga","Roland","M","2012-09-27","Bamenda","Kamga Hervé","677554821","4eme all","4ALL010"],

 // ------------------------------4eme esp-------------------------------
 
 ["Sanchez","Marina","F","2012-05-14","Douala","Sanchez Rosa","690117800","4eme esp","4ESP001"],
 ["Ramos","Daniel","M","2012-08-03","Yaoundé","Ramos Pedro","681991100","4eme esp","4ESP002"],
 ["Nunez","Angela","F","2012-03-11","Kribi","Nunez Marta","699440012","4eme esp","4ESP003"],
 ["Castro","Jose","M","2012-10-21","Edéa","Castro Julio","677441210","4eme esp","4ESP004"],
 ["Herrera","Claudia","F","2012-01-28","Douala","Herrera Lucia","692338004","4eme esp","4ESP005"],
 ["Vargas","Hector","M","2012-11-05","Yaoundé","Vargas Miguel","690314002","4eme esp","4ESP006"],
 ["Reyes","Natalia","F","2012-06-19","Dschang","Reyes Paola","699990022","4eme esp","4ESP007"],
 ["Iglesias","Tomas","M","2012-02-04","Buea","Iglesias Javier","681220140","4eme esp","4ESP008"],
 ["Garrido","Elisa","F","2012-09-13","Bafoussam","Garrido Elena","677992214","4eme esp","4ESP009"],
 ["Paz","Miguel","M","2012-07-27","Limbe","Paz Carlos","692884110","4eme esp","4ESP010"],

 // ----------------------------5eme 1------------------------
 
 ["Ngono","Prisca","F","2013-02-14","Yaoundé","Ngono Thérèse","690112200","5eme 1","5E101"],
 ["Mbianda","Yvan","M","2013-06-23","Douala","Mbianda Paul","692331004","5eme 1","5E102"],
 ["Fotue","Naelle","F","2013-04-01","Bafoussam","Fotue Mireille","699220110","5eme 1","5E103"],
 ["Tchana","Lionel","M","2013-08-10","Dschang","Tchana Jean","681110034","5eme 1","5E104"],
 ["Manga","Corine","F","2013-12-29","Ebolowa","Manga Elise","677440028","5eme 1","5E105"],
 ["Ebanga","Samuel","M","2013-09-18","Edéa","Ebanga Victor","699883421","5eme 1","5E106"],
 ["Owo","Lena","F","2013-01-09","Kribi","Owo Carine","677992210","5eme 1","5E107"],
 ["Koum","Steven","M","2013-11-03","Douala","Koum Hervé","690551220","5eme 1","5E108"],
 ["Kouete","Clarisse","F","2013-03-24","Yaoundé","Kouete Nathalie","692210310","5eme 1","5E109"],
 ["Talla","Bryan","M","2013-07-27","Bafang","Talla Eric","681220410","5eme 1","5E110"],

 // --------------------------5eme 2----------------------------------------
 
 ["Kedjou","Sylvie","F","2013-05-02","Yaoundé","Kedjou Alice","699120090","5eme 2","5E201"],
 ["Wabo","Cyril","M","2013-07-21","Douala","Wabo Denis","692441003","5eme 2","5E202"],
 ["Ngassa","Dina","F","2013-10-14","Dschang","Ngassa Marie","690334001","5eme 2","5E203"],
 ["Tsague","Noah","M","2013-01-13","Bafoussam","Tsague Jean","681338920","5eme 2","5E204"],
 ["Ndzie","Mireille","F","2013-09-09","Edéa","Ndzie Clarisse","677990422","5eme 2","5E205"],
 ["Ekop","Vincent","M","2013-12-24","Yaoundé","Ekop Martin","694227100","5eme 2","5E206"],
 ["Siewe","Celia","F","2013-08-20","Bamenda","Siewe Rose","699304212","5eme 2","5E207"],
 ["Kamdem","Rostand","M","2013-11-30","Kribi","Kamdem Patrice","692110432","5eme 2","5E208"],
 ["Fokou","Aline","F","2013-06-11","Douala","Fokou Micheline","681550011","5eme 2","5E209"],
 ["Kankeu","Loic","M","2013-04-07","Yaoundé","Kankeu Hervé","690882201","5eme 2","5E210"],


 // ------------------------------ 5eme 3---------------------------

 ["Tchoumo","Nicole","F","2013-02-25","Dschang","Tchoumo Elise","699002340","5eme 3","5E301"],
 ["Zambo","Kevin","M","2013-10-19","Douala","Zambo Paul","690551200","5eme 3","5E302"],
 ["Owona","Christelle","F","2013-03-05","Yaoundé","Owona Mireille","692224010","5eme 3","5E303"],
 ["Essomba","Junior","M","2013-07-28","Ebolowa","Essomba Pierre","677110004","5eme 3","5E304"],
 ["Mvondo","Laure","F","2013-11-10","Sangmélima","Mvondo Jeanne","694332210","5eme 3","5E305"],
 ["Ngono","Francis","M","2013-12-27","Kribi","Ngono Thomas","681223880","5eme 3","5E306"],
 ["Ayissi","Blandine","F","2013-01-23","Douala","Ayissi Alice","690990011","5eme 3","5E307"],
 ["Mengue","Warren","M","2013-06-16","Yaoundé","Mengue Samuel","677441299","5eme 3","5E308"],
 ["Mbala","Kelly","F","2013-08-02","Edéa","Mbala Nadine","692003319","5eme 3","5E309"],
 ["Ebode","Dylan","M","2013-09-27","Bafang","Ebode Luc","699229201","5eme 3","5E310"],

 // -----------------------6eme1---------------------------------------------
 
 ["Ntsama","Rita","F","2014-05-11","Yaoundé","Ntsama Chantal","690340221","6eme1","6E601"],
 ["Melingui","Jordan","M","2014-07-30","Douala","Melingui Serge","692119004","6eme1","6E602"],
 ["Owoundi","Flore","F","2014-01-19","Ebolowa","Owoundi Elise","677903440","6eme1","6E603"],
 ["Biloa","Cedric","M","2014-09-14","Kribi","Biloa Jean","681308220","6eme1","6E604"],
 ["Mayi","Chrystelle","F","2014-11-08","Edéa","Mayi Bernadette","699441120","6eme1","6E605"],
 ["Njanga","Yanis","M","2014-03-01","Douala","Njanga Patrice","690112920","6eme1","6E606"],
 ["Akoa","Sylvia","F","2014-06-22","Yaoundé","Akoa Mireille","692443100","6eme1","6E607"],
 ["Abega","Roland","M","2014-08-25","Sangmélima","Abega Paul","681220990","6eme1","6E608"],
 ["Nana","Brigitte","F","2014-02-09","Dschang","Nana Solange","677221400","6eme1","6E609"],
 ["Tchinda","Lionel","M","2014-12-03","Bamenda","Tchinda Hervé","694220011","6eme1","6E610"],


// --------------------------------6eme2 --------------------------------------

 ["Eboutou","Clarisse","F","2014-04-05","Yaoundé","Eboutou Marie","690552120","6eme2","6E701"],
 ["Fomekong","Laurent","M","2014-10-22","Douala","Fomekong Daniel","692003400","6eme2","6E702"],
 ["Nkouete","Sarah","F","2014-06-17","Dschang","Nkouete Béatrice","699113022","6eme2","6E703"],
 ["Kamga","Steve","M","2014-02-14","Bafoussam","Kamga Patrice","681220441","6eme2","6E704"],
 ["Ngono","Audrey","F","2014-08-09","Edéa","Ngono Camille","677443100","6eme2","6E705"],
 ["Tchouala","Marc","M","2014-12-29","Kribi","Tchouala Joseph","692110004","6eme2","6E706"],
 ["Manga","Nadine","F","2014-03-23","Ebolowa","Manga Elise","690221550","6eme2","6E707"],
 ["Olinga","Darel","M","2014-09-18","Yaoundé","Olinga Victor","699220140","6eme2","6E708"],
 ["Essomba","Mireille","F","2014-07-01","Douala","Essomba Rose","677204522","6eme2","6E709"],
 ["Mbida","Steve","M","2014-11-12","Bamenda","Mbida Alain","681330001","6eme2","6E710"],

 // --------------------------------6eme3-------------------------------------
 
 ["Nguena","Cecile","F","2014-01-27","Yaoundé","Nguena Bernadette","690113412","6eme3","6E801"],
 ["Kamdem","Willy","M","2014-03-11","Douala","Kamdem Jean","692440111","6eme3","6E802"],
 ["Nkou","Doris","F","2014-08-26","Ebolowa","Nkou Alice","677882204","6eme3","6E803"],
 ["Fotsing","Ryan","M","2014-10-05","Dschang","Fotsing Pierre","681220901","6eme3","6E804"],
 ["Mevo","Kelly","F","2014-07-25","Bafoussam","Mevo Clarisse","690331400","6eme3","6E805"],
 ["Zinga","Armel","M","2014-05-13","Edéa","Zinga Patrick","699004220","6eme3","6E806"],
 ["Essono","Joelle","F","2014-09-07","Kribi","Essono Elise","694330210","6eme3","6E807"],
 ["Owono","Kevin","M","2014-02-02","Yaoundé","Owono Jacques","677994221","6eme3","6E808"],
 ["Mimbole","Alice","F","2014-11-21","Douala","Mimbole Laure","681904002","6eme3","6E809"],
 ["Ayissi","Jordan","M","2014-06-30","Sangmélima","Ayissi Jean","692771100","6eme3","6E810"],

 // ----------------------------------tle all-----------------
 
 ["Fouda","Charles","M","2007-02-17","Yaoundé","Fouda Pierre","690551221","tle All","TA001"],
 ["Etoa","Sandra","F","2007-12-01","Douala","Etoa Marie","692114009","tle All","TA002"],
 ["Mengue","Junior","M","2007-05-29","Ebolowa","Mengue Jacques","677221009","tle All","TA003"],
 ["Ndongo","Laure","F","2007-09-12","Edéa","Ndongo Hélène","699442003","tle All","TA004"],
 ["Adams","Steve","M","2007-04-09","Bamenda","Adams Samuel","681220441","tle All","TA005"],
 ["Belinga","Claudia","F","2007-07-14","Dschang","Belinga Rose","690112221","tle All","TA006"],
 ["Akono","Marc","M","2007-01-23","Kribi","Akono Daniel","692882211","tle All","TA007"],
 ["Matip","Joelle","F","2007-11-05","Yaoundé","Matip Celine","677008442","tle All","TA008"],
 ["Ossing","Thierry","M","2007-06-25","Douala","Ossing Paul","694441110","tle All","TA009"],
 ["Ayina","Brenda","F","2007-03-18","Yaoundé","Ayina Nadine","690411200","tle All","TA010"],

 // ---------------------------------tle C-----------------------------------
 
 ["Simo","Aurel","M","2007-06-17","Douala","Simo Gaston","692001220","tle C","TC001"],
 ["Talla","Murielle","F","2007-09-08","Yaoundé","Talla Claire","690220013","tle C","TC002"],
 ["Fokam","Lionel","M","2007-01-19","Bafoussam","Fokam Pierre","681441210","tle C","TC003"],
 ["Kamto","Aurelie","F","2007-05-05","Dschang","Kamto Julie","677990321","tle C","TC004"],
 ["Nkoum","Cedric","M","2007-11-27","Douala","Nkoum Hervé","699221112","tle C","TC005"],
 ["Zambo","Flore","F","2007-04-12","Kribi","Zambo Rose","692001430","tle C","TC006"],
 ["Olinga","Steve","M","2007-10-01","Yaoundé","Olinga Paul","690551003","tle C","TC007"],
 ["Ngono","Aline","F","2007-03-10","Edéa","Ngono Elise","694441003","tle C","TC008"],
 ["Wamba","Roland","M","2007-12-29","Bamenda","Wamba Denis","681221009","tle C","TC009"],
 ["Fotso","Carole","F","2007-02-23","Sangmélima","Fotso Thérèse","699882211","tle C","TC010"],

 // ------------------------------------tle D---------------------------------------
 
 ["Mbele","Junior","M","2007-08-21","Douala","Mbele André","690110042","tle D","TD001"],
 ["Mpacko","Sarah","F","2007-02-13","Yaoundé","Mpacko Simone","692441003","tle D","TD002"],
 ["Ngoma","Alex","M","2007-12-09","Kribi","Ngoma Paul","681441221","tle D","TD003"],
 ["Ebane","Clarisse","F","2007-03-28","Edéa","Ebane Alice","694331002","tle D","TD004"],
 ["Matadi","Bryan","M","2007-05-14","Bafoussam","Matadi Luc","699001340","tle D","TD005"],
 ["Ekani","Doris","F","2007-07-30","Douala","Ekani Solange","677229004","tle D","TD006"],
 ["Ndzana","Joel","M","2007-11-24","Yaoundé","Ndzana Joseph","690114520","tle D","TD007"],
 ["Abomo","Liliane","F","2007-01-31","Ebolowa","Abomo Micheline","692882210","tle D","TD008"],
 ["Kowe","Stephane","M","2007-04-17","Sangmélima","Kowe Daniel","681220441","tle D","TD009"],
 ["Samba","Emilie","F","2007-09-05","Douala","Samba Elise","690554220","tle D","TD010"],

 // ----------------------------------------tle esp-------------------------------
 
 ["Gonzalez","Maria","F","2007-08-19","Douala","Gonzalez Rosa","690224110","tle Esp","TESP01"],
 ["Navarro","Carlos","M","2007-01-11","Yaoundé","Navarro Pedro","692220104","tle Esp","TESP02"],
 ["Fernandez","Lucia","F","2007-04-29","Kribi","Fernandez Elena","681007412","tle Esp","TESP03"],
 ["Morales","Nicolas","M","2007-06-07","Buea","Morales Juan","677210054","tle Esp","TESP04"],
 ["Garcia","Claudia","F","2007-02-21","Edéa","Garcia Carmen","699114010","tle Esp","TESP05"],
 ["Lopez","Javier","M","2007-09-30","Douala","Lopez Miguel","690551700","tle Esp","TESP06"],
 ["Santos","Elena","F","2007-05-16","Yaoundé","Santos Mireille","692388004","tle Esp","TESP07"],
 ["Vega","Pablo","M","2007-10-02","Bafoussam","Vega Mario","681229400","tle Esp","TESP08"],
 ["Rubio","Paula","F","2007-03-05","Dschang","Rubio Teresa","694332110","tle Esp","TESP09"],
 ["Ramos","Diego","M","2007-12-14","Ngaoundéré","Ramos Alberto","699440011","tle Esp","TESP10"]

















    // --------- Les autres classes suivent exactement le même format ---------
    // 2nd A4 all, 2nd A4 esp, 2nd C
    // 3em all, 3eme arab, 3eme esp
    // 4eme all, 4eme esp
    // 5eme1, 5eme2, 5eme3
    // 6eme1, 6eme2, 6eme3
    // tle All, tle C, tle D, tle Esp
    // (10 entrées par classe)
];

const list_eleve_6eme1=[
	    ["Ngono","Anna","F","14/08/2011","Yaoundé","Mbia Marc","690142587","6eme1","6eme1021"],
    ["Talla","Pierre","M","09/03/2012","Douala","Ndongo Eva","677854210","6eme1","6eme1022"],
    ["Nana","Marie","F","28/10/2013","Bertoua","Owona Luc","699874520","6eme1","6eme1023"],
    ["Owona","Marc","M","11/12/2011","Kribi","Ngono Paul","650124578","6eme1","6eme1024"],
    ["Fokou","Sofia","F","06/05/2010","Limbe","Abega Jean","674123895","6eme1","6eme1025"],
    ["Kemajou","Jean","M","21/09/2012","Yaoundé","Talla Marie","680145236","6eme1","6eme1026"],
    ["Essomba","Lina","F","02/04/2013","Douala","Nana Paul","690321478","6eme1","6eme1027"],
    ["Abega","Luc","M","23/01/2010","Bafoussam","Fokou Anna","695478210","6eme1","6eme1028"],
    ["Mbia","Eva","F","17/07/2011","Yaoundé","Kemajou Marc","699854720","6eme1","6eme1029"],
    ["Ndongo","Paul","M","19/11/2012","Kribi","Owona Sofia","675214890","6eme1","6eme1030"],

    ["Ngono","Marc","M","12/02/2011","Douala","Talla Lina","690874125","6eme1","6eme1031"],
    ["Talla","Anna","F","30/06/2013","Yaoundé","Abega Pierre","680124572","6eme1","6eme1032"],
    ["Nana","Luc","M","05/04/2012","Bertoua","Ngono Eva","677145820","6eme1","6eme1033"],
    ["Owona","Marie","F","29/09/2011","Limbe","Fokou Jean","690745210","6eme1","6eme1034"],
    ["Fokou","Paul","M","10/01/2013","Douala","Nana Marc","699874510","6eme1","6eme1035"],
    ["Kemajou","Sofia","F","13/08/2012","Yaoundé","Essomba Paul","675124598","6eme1","6eme1036"],
    ["Essomba","Jean","M","27/03/2011","Bafoussam","Owona Anna","699542178","6eme1","6eme1037"],
    ["Abega","Anna","F","08/06/2010","Kribi","Ndongo Pierre","690874512","6eme1","6eme1038"],
    ["Mbia","Pierre","M","22/12/2012","Douala","Kemajou Marie","699854120","6eme1","6eme1039"],
    ["Ndongo","Lina","F","01/05/2013","Limbe","Talla Marc","670152489","6eme1","6eme1040"],

    ["Ngono","Eva","F","03/11/2011","Yaoundé","Abega Luc","680145789","6eme1","6eme1041"],
    ["Talla","Marc","M","19/02/2012","Kribi","Mbia Marie","690874521","6eme1","6eme1042"],
    ["Nana","Sofia","F","07/04/2013","Douala","Ngono Anna","677854210","6eme1","6eme1043"],
    ["Owona","Jean","M","15/09/2011","Yaoundé","Ndongo Paul","690874530","6eme1","6eme1044"],
    ["Fokou","Marie","F","26/03/2010","Limbe","Talla Jean","680452178","6eme1","6eme1045"],
    ["Kemajou","Luc","M","24/07/2012","Douala","Nana Lina","695478210","6eme1","6eme1046"],
    ["Essomba","Anna","F","30/10/2011","Bertoua","Owona Pierre","699742510","6eme1","6eme1047"],
    ["Abega","Marc","M","01/06/2013","Yaoundé","Fokou Sofia","690215478","6eme1","6eme1048"],
    ["Mbia","Lina","F","12/01/2010","Douala","Kemajou Paul","677854120","6eme1","6eme1049"],
    ["Ndongo","Jean","M","23/08/2011","Kribi","Ngono Marie","699874210","6eme1","6eme1050"],

    ["Ngono","Paul","M","04/04/2012","Limbe","Abega Anna","650147895","6eme1","6eme1051"],
    ["Talla","Eva","F","09/12/2011","Yaoundé","Ndongo Marc","690854210","6eme1","6eme1052"],
    ["Nana","Marc","M","06/02/2012","Douala","Essomba Lina","680178952","6eme1","6eme1053"],
    ["Owona","Anna","F","28/07/2013","Kribi","Mbia Jean","699874520","6eme1","6eme1054"],
    ["Fokou","Jean","M","11/09/2010","Bafoussam","Nana Sofia","690874512","6eme1","6eme1055"],
    ["Kemajou","Marie","F","22/03/2011","Yaoundé","Talla Pierre","695412780","6eme1","6eme1056"],
    ["Essomba","Luc","M","17/10/2013","Douala","Fokou Eva","699841250","6eme1","6eme1057"],
    ["Abega","Sofia","F","02/08/2010","Limbe","Kemajou Luc","675412890","6eme1","6eme1058"],
    ["Mbia","Paul","M","26/06/2012","Yaoundé","Ngono Lina","690124587","6eme1","6eme1059"],
    ["Ndongo","Eva","F","15/01/2011","Kribi","Abega Pierre","677412589","6eme1","6eme1060"],

    ["Ngono","Pierre","M","03/05/2012","Bertoua","Talla Marie","699854710","6eme1","6eme1061"],
    ["Talla","Lina","F","21/11/2013","Douala","Ndongo Marc","690745214","6eme1","6eme1062"],
    ["Nana","Jean","M","12/02/2010","Limbe","Kemajou Anna","680124598","6eme1","6eme1063"],
    ["Owona","Luc","M","17/09/2011","Yaoundé","Nana Paul","699874210","6eme1","6eme1064"],
    ["Fokou","Anna","F","07/08/2012","Douala","Essomba Marc","675214890","6eme1","6eme1065"],
    ["Kemajou","Paul","M","10/04/2013","Kribi","Abega Lina","699854210","6eme1","6eme1066"],
    ["Essomba","Marie","F","25/01/2011","Yaoundé","Owona Luc","690874512","6eme1","6eme1067"],
    ["Abega","Jean","M","29/10/2012","Douala","Mbia Eva","674125890","6eme1","6eme1068"],
    ["Mbia","Marc","M","13/07/2011","Limbe","Nana Sofia","690147852","6eme1","6eme1069"],
    ["Ndongo","Sofia","F","08/09/2013","Kribi","Talla Paul","695412780","6eme1","6eme1070"],

    ["Ngono","Lina","F","05/02/2012","Yaoundé","Essomba Luc","680145789","6eme1","6eme1071"],
    ["Talla","Paul","M","27/12/2010","Bafoussam","Ngono Eva","690874521","6eme1","6eme1072"],
    ["Nana","Eva","F","19/06/2012","Douala","Fokou Marc","677854120","6eme1","6eme1073"],
    ["Owona","Pierre","M","16/03/2011","Kribi","Kemajou Marie","699874510","6eme1","6eme1074"],
    ["Fokou","Luc","M","02/11/2013","Yaoundé","Nana Jean","690874520","6eme1","6eme1075"],
    ["Kemajou","Anna","F","28/01/2011","Douala","Owona Marc","675214895","6eme1","6eme1076"],
    ["Essomba","Paul","M","07/10/2010","Bertoua","Ndongo Lina","695478210","6eme1","6eme1077"],
    ["Abega","Lina","F","23/04/2012","Limbe","Talla Jean","690857412","6eme1","6eme1078"],
    ["Mbia","Anna","F","09/07/2013","Yaoundé","Fokou Luc","677854210","6eme1","6eme1079"],
    ["Ndongo","Marc","M","31/05/2011","Douala","Kemajou Sofia","690875412","6eme1","6eme1080"],

    ["Ngono","Jean","M","11/08/2012","Kribi","Abega Marc","677415289","6eme1","6eme1081"],
    ["Talla","Marie","F","20/03/2010","Yaoundé","Owona Pierre","690145782","6eme1","6eme1082"],
    ["Nana","Luc","M","14/10/2013","Douala","Ndongo Eva","699874520","6eme1","6eme1083"],
    ["Owona","Eva","F","25/01/2011","Limbe","Kemajou Marc","680145236","6eme1","6eme1084"],
    ["Fokou","Marc","M","17/12/2012","Bertoua","Nana Lina","699874512","6eme1","6eme1085"],
    ["Kemajou","Jean","M","03/04/2010","Douala","Essomba Eva","675124589","6eme1","6eme1086"],
    ["Essomba","Sofia","F","29/09/2012","Yaoundé","Talla Paul","690874510","6eme1","6eme1087"],
    ["Abega","Paul","M","04/07/2013","Kribi","Ngono Marie","670154289","6eme1","6eme1088"],
    ["Mbia","Anna","F","18/05/2011","Douala","Fokou Pierre","699845120","6eme1","6eme1089"],
    ["Ndongo","Pierre","M","07/02/2012","Yaoundé","Abega Eva","695478214","6eme1","6eme1090"],

    ["Ngono","Luc","M","30/10/2010","Limbe","Nana Jean","680145782","6eme1","6eme1091"],
    ["Talla","Sofia","F","12/06/2011","Douala","Kemajou Paul","699854123","6eme1","6eme1092"],
    ["Nana","Marie","F","03/01/2013","Kribi","Mbia Marc","690854710","6eme1","6eme1093"],
    ["Owona","Jean","M","24/03/2010","Bafoussam","Ngono Eva","690124578","6eme1","6eme1094"],
    ["Fokou","Eva","F","10/09/2011","Douala","Ndongo Luc","675412589","6eme1","6eme1095"],
    ["Kemajou","Marc","M","05/02/2013","Yaoundé","Abega Lina","699745210","6eme1","6eme1096"],
    ["Essomba","Anna","F","22/08/2012","Limbe","Talla Pierre","690147852","6eme1","6eme1097"],
    ["Abega","Luc","M","19/12/2011","Douala","Fokou Marie","699854210","6eme1","6eme1098"],
    ["Mbia","Paul","M","27/11/2013","Kribi","Kemajou Jean","675412890","6eme1","6eme1099"],
    ["Ndongo","Lina","F","14/04/2010","Yaoundé","Nana Sofia","690875412","6eme1","6eme1100"],

	["Ngono","Anna","F","14/08/2011","Yaoundé","Mbia Marc","690142587","6eme1","6eme1021"],
    ["Talla","Pierre","M","09/03/2012","Douala","Ndongo Eva","677854210","6eme1","6eme1022"],
    ["Nana","Marie","F","28/10/2013","Bertoua","Owona Luc","699874520","6eme1","6eme1023"],
    ["Owona","Marc","M","11/12/2011","Kribi","Ngono Paul","650124578","6eme1","6eme1024"],
    ["Fokou","Sofia","F","06/05/2010","Limbe","Abega Jean","674123895","6eme1","6eme1025"],
    ["Kemajou","Jean","M","21/09/2012","Yaoundé","Talla Marie","680145236","6eme1","6eme1026"],
    ["Essomba","Lina","F","02/04/2013","Douala","Nana Paul","690321478","6eme1","6eme1027"],
    ["Abega","Luc","M","23/01/2010","Bafoussam","Fokou Anna","695478210","6eme1","6eme1028"],
    ["Mbia","Eva","F","17/07/2011","Yaoundé","Kemajou Marc","699854720","6eme1","6eme1029"],
    ["Ndongo","Paul","M","19/11/2012","Kribi","Owona Sofia","675214890","6eme1","6eme1030"],

    ["Ngono","Marc","M","12/02/2011","Douala","Talla Lina","690874125","6eme1","6eme1031"],
    ["Talla","Anna","F","30/06/2013","Yaoundé","Abega Pierre","680124572","6eme1","6eme1032"],
    ["Nana","Luc","M","05/04/2012","Bertoua","Ngono Eva","677145820","6eme1","6eme1033"],
    ["Owona","Marie","F","29/09/2011","Limbe","Fokou Jean","690745210","6eme1","6eme1034"],
    ["Fokou","Paul","M","10/01/2013","Douala","Nana Marc","699874510","6eme1","6eme1035"],
    ["Kemajou","Sofia","F","13/08/2012","Yaoundé","Essomba Paul","675124598","6eme1","6eme1036"],
    ["Essomba","Jean","M","27/03/2011","Bafoussam","Owona Anna","699542178","6eme1","6eme1037"],
    ["Abega","Anna","F","08/06/2010","Kribi","Ndongo Pierre","690874512","6eme1","6eme1038"],
    ["Mbia","Pierre","M","22/12/2012","Douala","Kemajou Marie","699854120","6eme1","6eme1039"],
    ["Ndongo","Lina","F","01/05/2013","Limbe","Talla Marc","670152489","6eme1","6eme1040"],

    ["Ngono","Eva","F","03/11/2011","Yaoundé","Abega Luc","680145789","6eme1","6eme1041"],
    ["Talla","Marc","M","19/02/2012","Kribi","Mbia Marie","690874521","6eme1","6eme1042"],
    ["Nana","Sofia","F","07/04/2013","Douala","Ngono Anna","677854210","6eme1","6eme1043"],
    ["Owona","Jean","M","15/09/2011","Yaoundé","Ndongo Paul","690874530","6eme1","6eme1044"],
    ["Fokou","Marie","F","26/03/2010","Limbe","Talla Jean","680452178","6eme1","6eme1045"],
    ["Kemajou","Luc","M","24/07/2012","Douala","Nana Lina","695478210","6eme1","6eme1046"],
    ["Essomba","Anna","F","30/10/2011","Bertoua","Owona Pierre","699742510","6eme1","6eme1047"],
    ["Abega","Marc","M","01/06/2013","Yaoundé","Fokou Sofia","690215478","6eme1","6eme1048"],
    ["Mbia","Lina","F","12/01/2010","Douala","Kemajou Paul","677854120","6eme1","6eme1049"],
    ["Ndongo","Jean","M","23/08/2011","Kribi","Ngono Marie","699874210","6eme1","6eme1050"],

    ["Ngono","Paul","M","04/04/2012","Limbe","Abega Anna","650147895","6eme1","6eme1051"],
    ["Talla","Eva","F","09/12/2011","Yaoundé","Ndongo Marc","690854210","6eme1","6eme1052"],
    ["Nana","Marc","M","06/02/2012","Douala","Essomba Lina","680178952","6eme1","6eme1053"],
    ["Owona","Anna","F","28/07/2013","Kribi","Mbia Jean","699874520","6eme1","6eme1054"],
    ["Fokou","Jean","M","11/09/2010","Bafoussam","Nana Sofia","690874512","6eme1","6eme1055"],
    ["Kemajou","Marie","F","22/03/2011","Yaoundé","Talla Pierre","695412780","6eme1","6eme1056"],
    ["Essomba","Luc","M","17/10/2013","Douala","Fokou Eva","699841250","6eme1","6eme1057"],
    ["Abega","Sofia","F","02/08/2010","Limbe","Kemajou Luc","675412890","6eme1","6eme1058"],
    ["Mbia","Paul","M","26/06/2012","Yaoundé","Ngono Lina","690124587","6eme1","6eme1059"],
    ["Ndongo","Eva","F","15/01/2011","Kribi","Abega Pierre","677412589","6eme1","6eme1060"],

    ["Ngono","Pierre","M","03/05/2012","Bertoua","Talla Marie","699854710","6eme1","6eme1061"],
    ["Talla","Lina","F","21/11/2013","Douala","Ndongo Marc","690745214","6eme1","6eme1062"],
    ["Nana","Jean","M","12/02/2010","Limbe","Kemajou Anna","680124598","6eme1","6eme1063"],
    ["Owona","Luc","M","17/09/2011","Yaoundé","Nana Paul","699874210","6eme1","6eme1064"],
    ["Fokou","Anna","F","07/08/2012","Douala","Essomba Marc","675214890","6eme1","6eme1065"],
    ["Kemajou","Paul","M","10/04/2013","Kribi","Abega Lina","699854210","6eme1","6eme1066"],
    ["Essomba","Marie","F","25/01/2011","Yaoundé","Owona Luc","690874512","6eme1","6eme1067"],
    ["Abega","Jean","M","29/10/2012","Douala","Mbia Eva","674125890","6eme1","6eme1068"],
    ["Mbia","Marc","M","13/07/2011","Limbe","Nana Sofia","690147852","6eme1","6eme1069"],
    ["Ndongo","Sofia","F","08/09/2013","Kribi","Talla Paul","695412780","6eme1","6eme1070"],

    ["Ngono","Lina","F","05/02/2012","Yaoundé","Essomba Luc","680145789","6eme1","6eme1071"],
    ["Talla","Paul","M","27/12/2010","Bafoussam","Ngono Eva","690874521","6eme1","6eme1072"],
    ["Nana","Eva","F","19/06/2012","Douala","Fokou Marc","677854120","6eme1","6eme1073"],
    ["Owona","Pierre","M","16/03/2011","Kribi","Kemajou Marie","699874510","6eme1","6eme1074"],
    ["Fokou","Luc","M","02/11/2013","Yaoundé","Nana Jean","690874520","6eme1","6eme1075"],
    ["Kemajou","Anna","F","28/01/2011","Douala","Owona Marc","675214895","6eme1","6eme1076"],
    ["Essomba","Paul","M","07/10/2010","Bertoua","Ndongo Lina","695478210","6eme1","6eme1077"],
    ["Abega","Lina","F","23/04/2012","Limbe","Talla Jean","690857412","6eme1","6eme1078"],
    ["Mbia","Anna","F","09/07/2013","Yaoundé","Fokou Luc","677854210","6eme1","6eme1079"],
    ["Ndongo","Marc","M","31/05/2011","Douala","Kemajou Sofia","690875412","6eme1","6eme1080"],

    ["Ngono","Jean","M","11/08/2012","Kribi","Abega Marc","677415289","6eme1","6eme1081"],
    ["Talla","Marie","F","20/03/2010","Yaoundé","Owona Pierre","690145782","6eme1","6eme1082"],
    ["Nana","Luc","M","14/10/2013","Douala","Ndongo Eva","699874520","6eme1","6eme1083"],
    ["Owona","Eva","F","25/01/2011","Limbe","Kemajou Marc","680145236","6eme1","6eme1084"],
    ["Fokou","Marc","M","17/12/2012","Bertoua","Nana Lina","699874512","6eme1","6eme1085"],
    ["Kemajou","Jean","M","03/04/2010","Douala","Essomba Eva","675124589","6eme1","6eme1086"],
    ["Essomba","Sofia","F","29/09/2012","Yaoundé","Talla Paul","690874510","6eme1","6eme1087"],
    ["Abega","Paul","M","04/07/2013","Kribi","Ngono Marie","670154289","6eme1","6eme1088"],
    ["Mbia","Anna","F","18/05/2011","Douala","Fokou Pierre","699845120","6eme1","6eme1089"],
    ["Ndongo","Pierre","M","07/02/2012","Yaoundé","Abega Eva","695478214","6eme1","6eme1090"],

    ["Ngono","Luc","M","30/10/2010","Limbe","Nana Jean","680145782","6eme1","6eme1091"],
    ["Talla","Sofia","F","12/06/2011","Douala","Kemajou Paul","699854123","6eme1","6eme1092"],
    ["Nana","Marie","F","03/01/2013","Kribi","Mbia Marc","690854710","6eme1","6eme1093"],
    ["Owona","Jean","M","24/03/2010","Bafoussam","Ngono Eva","690124578","6eme1","6eme1094"],
    ["Fokou","Eva","F","10/09/2011","Douala","Ndongo Luc","675412589","6eme1","6eme1095"],
    ["Kemajou","Marc","M","05/02/2013","Yaoundé","Abega Lina","699745210","6eme1","6eme1096"],
    ["Essomba","Anna","F","22/08/2012","Limbe","Talla Pierre","690147852","6eme1","6eme1097"],
    ["Abega","Luc","M","19/12/2011","Douala","Fokou Marie","699854210","6eme1","6eme1098"],
    ["Mbia","Paul","M","27/11/2013","Kribi","Kemajou Jean","675412890","6eme1","6eme1099"],
    ["Ndongo","Lina","F","14/04/2010","Yaoundé","Nana Sofia","690875412","6eme1","6eme1100"]
]

export default function Form_eleve({
	desactive,nomEleve,prenomEleve,_id,idClasse,nomTuteur,phoneTuteur,genre,setOpen,dateNais,lieuxNais,matricule,idDossierEleve,idEleve
}){

	let [data,setDatas]=useState({
		nomEleve,prenomEleve,idClasse,nomTuteur,phoneTuteur,
		genre,lieuxNais,dateNais,matricule,idEleve,idDossierEleve,desactive,
		loader:true
	});
	let {setDataClasse,dataClasse,setDataEleve,dataEleve}=use_context();
	const setData=(att,value)=>setDatas(prev=>({...prev,[att]:value}));

	// gestion des erreurs
	const [error,setErrors]=useState('');
	const setError=(message)=>{
		setErrors(message);
		setData('loader',false);
		setTimeout(()=>setErrors(''),5000)
	}

	const handleSubmit=async (e)=>{
		e.preventDefault();
		setData('loader',true);
		await (new Promise((success)=>setTimeout(()=>success(true),2000)));
		if(!data['idClasse']) return setError('Veillez Choisir une classe');
		if(_id){
			const res=await Eleve_api.update_eleve(data);
			if(typeof res=='string') return setError(res);
			else setDataEleve('list_eleve',dataEleve['list_eleve'].map(e=>e._id==_id?res:e));
		}else{
			const res=await Eleve_api.create_eleve(data);
			if(typeof res=='string') return setError(res);
			else setDataEleve('list_eleve',[res,...(dataEleve['list_eleve'] || [])])
		}
		if(setOpen) setOpen(false);
		setData('loader',false);
	}

	useEffect(()=>{
		(async ()=>{
			if(!dataClasse['list_classe']) setDataClasse('list_classe',await Classe_api.read_all_classe(false))
			setData('loader',false)
		})()
	},[]);

	const [list_classe]=use_list_option(dataClasse['list_classe'],'nomClasse',data['idClasse'],
		(v)=>setData('idClasse',v),true
	)

	const [l_genre,setL_gen]=useState([{_id:'Masculin',value:'Masculin'},{_id:'Feminin',value:'Feminin'}])
	const [list_genre]=use_list_option(
		l_genre,
		'value',data['genre'],(v)=>setData('genre',v),false
	)

	const titres=['Nom','Prenom','Genre','Date.de.Nais','Lieux.de.nais','Tuteur','Tel.tuteur','Classe','Matricule']
	const [action,setAction]=useState({});
	const onExcel=async (event,reNewFile)=>{
		const data=await readExcel(event);
		setAction({
			open:true,
			data,
			reNewFile,
			name:event.target.value.split('\\').at(-1)
		})
	}
	const event=!_id?{onExcel}:{}
	return <>
		<Form
			{...event}
			className={`
				${data['click']?'pb-[100px]':''}
			`}
			label_submit={!_id?'Ajouter':'Modifier'}
			error={error}
			handleSubmit={handleSubmit}
			col_element={2}
			title={_id?nomEleve+' '+prenomEleve:''}
			title_submit={_id?'Modifier':'Ajouter'}
			champs={[
				{
					value:data['nomEleve'] || '',
					label:titres[0],
					icon:<FaRegUser className='text-xl'/>,
					setValue:(v)=>setData('nomEleve',v)
				},
				{
					value:data['prenomEleve'] || '',
					label:titres[1],
					icon:<FaRegUser className='text-xl'/>,
					setValue:(v)=>setData('prenomEleve',v)
				},
				{
					node:'select',
					value:data['genre'],
					label:titres[2],
					options:list_genre,
					icon:<BsGenderMale className='text-xl'/>,
					setValue:(v)=>setData('genre',v)
				},
				{
					value:data['dateNais'] || '',
					type:'date',
					label:titres[3],
					icon:<BsCalendarDate className='text-xl'/>,
					setValue:(v)=>setData('dateNais',v),
				},
				{
					value:data['lieuxNais'] || '',
					label:titres[4],
					icon:<GiPositionMarker className='text-xl'/>,
					setValue:(v)=>setData('lieuxNais',v)
				},
				{
					value:data['nomTuteur'] || '',
					label:titres[5],
					icon:<RiParentFill className='text-xl'/>,
					setValue:(v)=>setData('nomTuteur',v)
				},
				{
					value:data['phoneTuteur'] || '',
					type:'tel',
					label:titres[6],
					icon:<BsTelephone className='text-xl'/>,
					setValue:(v)=>setData('phoneTuteur',v)
				},
				{
					node:'select',
					label:titres[7],
					value:data['idClasse'],
					options:list_classe,
					icon:<SiGoogleclassroom className='text-xl'/>,
					setValue:(v)=>setData('idClasse',v),
					onClick:(a)=>setData('click',a)
				},
				{
					value:data['matricule'] || '',
					label:titres[8],
					icon:<PiNumberCircleNineLight className='text-xl'/>,
					setValue:(v)=>setData('matricule',v)
				},
			]}
		/>
		{!_id && <div className='text-start'><div className='inline-block'>
			<div 
				onClick={()=>{
					exportToExcel(list_eleve_6eme1,titres,'Liste des eleves')
				}}
				className='cursor-pointer bg-red-500 text-white my-2 flex items-center py-2 px-5 rounded-full'
			>
				<div className='pr-2'>
					T
				</div>
				<div>Telecharger le fichier excel</div>
			</div>
		</div></div>}
		<Popup titre={action.name} open={action.open} onClose={()=>{action.reNewFile();setAction({open:false})}}>
			<div className='lg:w-[800px] w-[90vw] p-2'>
				{action.open && <Save_excel_eleve close={()=>{setOpen(false);action.reNewFile();setAction({open:false})}} data={action.data} titres={titres}/>}
			</div>
		</Popup>
		{data['loader'] && <Loader/>}
	</>
}