function normalizarTexto(texto){

return (texto || '')
.toString()
.toLowerCase()
.normalize("NFD")
.replace(/[\u0300-\u036f]/g,"")
.replace(/^ley\s*/,'')
.replace(/[^a-z0-9]/g,'');

}

function obtenerTituloLey(d){

if(d.nombreLey && d.nombreLey.trim() !== ''){
return d.nombreLey;
}

if(d.ley && d.ley.toString().trim() !== ''){
return 'Ley ' + d.ley;
}

return 'Documento legal';

}

function escaparRegex(texto){

return texto.replace(
/[.*+?^${}()|[\]\\]/g,
'\\$&'
);

}

function resaltarPalabra(
texto,
busquedaTexto
){

if(!busquedaTexto || !texto)
return texto;

const palabra =
busquedaTexto.trim();

if(!palabra)
return texto;

const regex =
new RegExp(
`(${escaparRegex(palabra)})`,
'gi'
);

return texto.replace(
regex,
'<mark>$1</mark>'
);

}

function obtenerVistaPrevia(
texto,
busquedaTexto=''
){

if(!texto)
return 'Sin contenido disponible.';

const limpio =
texto.toString().trim();

if(!busquedaTexto){

return limpio.length > 220
? limpio.substring(0,220)+'...'
: limpio;

}

const textoMinuscula =
limpio.toLowerCase();

const palabra =
busquedaTexto.toLowerCase().trim();

const posicion =
textoMinuscula.indexOf(palabra);

let fragmento = '';

if(posicion === -1){

fragmento =
limpio.length > 220
? limpio.substring(0,220)+'...'
: limpio;

}else{

const inicio =
Math.max(0,posicion-90);

const fin =
Math.min(
limpio.length,
posicion + palabra.length + 140
);

fragmento =
(inicio>0?'...':'') +
limpio.substring(inicio,fin) +
(fin<limpio.length?'...':'');

}

return resaltarPalabra(
fragmento,
busquedaTexto
);

}

async function registrarBusqueda(
textoBuscado,
cantidadResultados
){

if(!auth.currentUser) return;

if(
!textoBuscado ||
textoBuscado.trim().length < 2
) return;

await db.collection('busquedas')
.add({

texto:
textoBuscado.trim(),

textoNormalizado:
normalizarTexto(textoBuscado),

resultados:
cantidadResultados,

uid:
auth.currentUser.uid,

email:
auth.currentUser.email || '',

fecha:
new Date()

});

}

function login(){

auth.signInWithEmailAndPassword(
email.value,
pass.value
)
.catch(e=>alert(e.message));

}

async function register(){

try{

const cred =
await auth.createUserWithEmailAndPassword(
email.value,
pass.value
);

await db.collection("usuarios")
.doc(cred.user.uid)
.set({

email: email.value,
rol: "user",
fecha: new Date()

});

alert("Cuenta creada correctamente");

}catch(e){

alert(e.message);

}

}

function logout(){

auth.signOut().then(()=>{
location.reload();
});

}

function ocultarTodasLasVistas(){

const vistas = [

'login',
'app',
'vistaLeyes',
'vistaAdmin',
'vistaUsuarios',
'vistaDashboard',
'vistaDocumento'

];

vistas.forEach(id=>{

const el =
document.getElementById(id);

if(el){

el.classList.add('hidden');

}

});

}

function ocultarElementosAdmin(){

document
.getElementById('btnAdmin')
.classList.add('hidden');

document
.getElementById('btnUsuarios')
.classList.add('hidden');

document
.getElementById('btnDashboard')
.classList.add('hidden');

document
.getElementById('navAdmin')
.classList.add('hidden');

document
.getElementById('fabAdmin')
.classList.add('hidden');

}

auth.onAuthStateChanged(async (user)=>{

ocultarTodasLasVistas();
ocultarElementosAdmin();

document
.getElementById('bottomNav')
.classList.add('hidden');

if(user){

document
.getElementById('app')
.classList.remove('hidden');

document
.getElementById('bottomNav')
.classList.remove('hidden');

const docUser =
await db.collection('usuarios')
.doc(user.uid)
.get();

const data =
docUser.data();

if(data && data.rol === 'admin'){

document
.getElementById('btnAdmin')
.classList.remove('hidden');

document
.getElementById('btnUsuarios')
.classList.remove('hidden');

document
.getElementById('btnDashboard')
.classList.remove('hidden');

document
.getElementById('navAdmin')
.classList.remove('hidden');

document
.getElementById('fabAdmin')
.classList.remove('hidden');

}

}else{

document
.getElementById('login')
.classList.remove('hidden');

}

});

function volverInicio(){

ocultarTodasLasVistas();

if(auth.currentUser){

document
.getElementById('app')
.classList.remove('hidden');

document
.getElementById('bottomNav')
.classList.remove('hidden');

}else{

document
.getElementById('login')
.classList.remove('hidden');

}

}

function abrirVista(id){

ocultarTodasLasVistas();

document
.getElementById(id)
.classList.remove('hidden');

if(auth.currentUser){

document
.getElementById('bottomNav')
.classList.remove('hidden');

}

if(id === 'vistaLeyes'){

cargarListadoLeyes();

}

if(id === 'vistaUsuarios'){

cargarUsuarios();

}

if(
id === 'vistaDashboard' &&
typeof cargarDashboard === 'function'
){

cargarDashboard();

}

}

async function buscar(){

const textoOriginal =
busqueda.value.trim();

const texto =
normalizarTexto(textoOriginal);

resultados.innerHTML='';

if(texto.length < 2){

resultados.innerHTML = `

<div class="card">

<div class="card-info">

Escribe al menos 2 caracteres.

</div>

</div>

`;

return;

}

const snapshot =
await db.collection('leyes').get();

let encontrados = 0;

snapshot.forEach(doc=>{

const d = doc.data();

const completo = (

(d.nombreLey || '') + ' ' +
(d.ley || '') + ' ' +
(d.articulo || '') + ' ' +
(d.inciso || '') + ' ' +
(d.contenido || '')

);

const textoNormalizado =
normalizarTexto(completo);

if(textoNormalizado.includes(texto)){

encontrados++;

const titulo =
obtenerTituloLey(d);

const vistaPrevia =
obtenerVistaPrevia(
d.contenido,
textoOriginal
);

resultados.innerHTML += `

<div class="card"
onclick='verDocumento(${JSON.stringify(d)})'>

<div class="card-title">

${titulo}

</div>

<div class="card-info">

Ley ${d.ley || ''}
· Artículo ${d.articulo || ''}
${d.inciso ? ' · Inciso ' + d.inciso : ''}

</div>

<p class="preview-text">

${vistaPrevia}

</p>

</div>

`;

}

});

await registrarBusqueda(
textoOriginal,
encontrados
);

if(encontrados === 0){

resultados.innerHTML = `

<div class="card">

<div class="card-info">

No se encontraron resultados.

</div>

</div>

`;

}

}

function verDocumento(d){

abrirVista('vistaDocumento');

const titulo =
obtenerTituloLey(d);

docContenido.innerHTML = `

<div class="doc-box">

<h2>${titulo}</h2>

<h3>Ley ${d.ley || ''}</h3>

<h4>Artículo ${d.articulo || ''}</h4>

${d.inciso
? `<h4>Inciso ${d.inciso}</h4>`
: ''}

<p>

${d.contenido || 'Sin contenido'}

</p>

</div>

`;

}

async function mostrarSugerencias(){

const textoOriginal =
busqueda.value.trim();

const texto =
normalizarTexto(textoOriginal);

sugerencias.innerHTML='';

if(texto.length < 2)return;

const snapshot =
await db.collection('leyes')
.limit(20)
.get();

let cantidad = 0;

snapshot.forEach(doc=>{

const d = doc.data();

const completo = (

(d.nombreLey || '') + ' ' +
(d.ley || '') + ' ' +
(d.articulo || '') + ' ' +
(d.contenido || '')

);

const textoNormalizado =
normalizarTexto(completo);

if(
textoNormalizado.includes(texto) &&
cantidad < 8
){

cantidad++;

const titulo =
obtenerTituloLey(d);

const vistaPrevia =
obtenerVistaPrevia(
d.contenido,
textoOriginal
);

sugerencias.innerHTML += `

<div class="sugerencia-item"
onclick='verDocumento(${JSON.stringify(d)})'>

<strong>${titulo}</strong><br>

Ley ${d.ley || ''}
· Artículo ${d.articulo || ''}

<p class="preview-text">

${vistaPrevia}

</p>

</div>

`;

}

});

}

async function cargarListadoLeyes(){

listaLeyes.innerHTML='';

const snapshot =
await db.collection('leyes').get();

let leyes = [];

snapshot.forEach(doc=>{

leyes.push(doc.data());

});

const orden =
document.getElementById('ordenLeyes')
.value;

leyes.sort((a,b)=>{

if(orden === 'ley'){

return normalizarTexto(a.ley || '')
.localeCompare(
normalizarTexto(b.ley || ''),
'es',
{numeric:true}
);

}

if(orden === 'articulo'){

return normalizarTexto(a.articulo || '')
.localeCompare(
normalizarTexto(b.articulo || ''),
'es',
{numeric:true}
);

}

return obtenerTituloLey(a)
.localeCompare(
obtenerTituloLey(b),
'es'
);

});

if(leyes.length === 0){

listaLeyes.innerHTML = `

<div class="card">

<div class="card-info">

No hay leyes registradas.

</div>

</div>

`;

return;

}

leyes.forEach(d=>{

const titulo =
obtenerTituloLey(d);

const vistaPrevia =
obtenerVistaPrevia(d.contenido);

listaLeyes.innerHTML += `

<div class="card"
onclick='verDocumento(${JSON.stringify(d)})'>

<div class="card-title">

${titulo}

</div>

<div class="card-info">

Ley ${d.ley || ''}
· Artículo ${d.articulo || ''}
${d.inciso ? ' · Inciso ' + d.inciso : ''}

</div>

<p class="preview-text">

${vistaPrevia}

</p>

</div>

`;

});

}

if('serviceWorker' in navigator){

window.addEventListener('load',()=>{

navigator.serviceWorker
.register('service-worker.js')
.catch(error=>
console.log(
'Service Worker error:',
error
)
);

});

}