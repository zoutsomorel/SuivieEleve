import axios from 'axios'

const api=axios.create({
	// baseURL: 'http://147.79.117.216:3000/suivieEleve'
	baseURL: 'http://localhost:3000/suivieEleve'
	// baseURL: 'https://api.mysfirst.com/suivieEleve'
	// baseURL: 'http://192.168.1.133:3000/suivieEleve'
});


export default api;