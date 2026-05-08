const firebaseConfig = {
apiKey: "AIzaSyCRUbGPmaoaWXD1-nxsl5ImhOtc0iUpXHo",
authDomain: "leyesyordenanzas-3f390.firebaseapp.com",
projectId: "leyesyordenanzas-3f390",
storageBucket: "leyesyordenanzas-3f390.firebasestorage.app",
messagingSenderId: "160155203280",
appId: "1:160155203280:web:09b0933956f25d163b90d5",
measurementId: "G-RD794JF7LV"
};

firebase.initializeApp(firebaseConfig);

const db = firebase.firestore();
const auth = firebase.auth();

auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);