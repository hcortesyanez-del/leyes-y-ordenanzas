let idLeyEditando = null;

let chartBusquedas = null;
let chartResultados = null;

// VALIDAR ADMIN

async function esAdmin(){

if(!auth.currentUser) return false;

const docUser =
await db.collection('usuarios')
.doc(auth.currentUser.uid)
.get();

const data =
docUser.data();

return data && data.rol === 'admin';

}

// NORMALIZAR ENCABEZADOS DE EXCEL

function limpiarClaveExcel(clave){

return (clave || '')
.toString()
.toLowerCase()
.normalize("NFD")
.replace(/[\u0300-\u036f]/g,"")
.replace(/\s+/g,'')
.replace(/_/g,'')
.replace(/-/g,'');

}

function obtenerValorExcel(item, posiblesNombres){

const claves =
Object.keys(item);

for(const nombre of posiblesNombres){

const nombreLimpio =
limpiarClaveExcel(nombre);

for(const clave of claves){

if(limpiarClaveExcel(clave) === nombreLimpio){

return item[clave];

}

}

}

return '';

}

// OBTENER NOMBRE LEY AUTOMÁTICO

async function obtenerNombreLeyPorNumero(numeroLey){

const numeroNormalizado =
normalizarTexto(numeroLey);

if(!numeroNormalizado) return '';

const snapshot =
await db.collection('leyes')
.where('leyNormalizada','==',numeroNormalizado)
.limit(1)
.get();

if(!snapshot.empty){

const data =
snapshot.docs[0].data();

return data.nombreLey || '';

}

return '';

}

// ABRIR ADMIN

async function abrirAdmin(){

const permiso =
await esAdmin();

if(!permiso){

alert('No tienes permisos de administrador');
return;

}

abrirVista('vistaAdmin');

cargarLeyesAdmin();
cargarUsuarios();

}

// GUARDAR LEY

async function guardarLey(){

const permiso =
await esAdmin();

if(!permiso){

alert('No tienes permisos de administrador');
return;

}

if(
!numeroLey.value ||
!articulo.value ||
!contenido.value
){

alert('Completa número de ley, artículo y contenido');
return;

}

if(!nombreLey.value){

const nombreDetectado =
await obtenerNombreLeyPorNumero(
numeroLey.value
);

if(nombreDetectado){

nombreLey.value =
nombreDetectado;

}

}

const nuevaLey = {

nombreLey:
nombreLey.value.trim() || 'Sin nombre',

ley:
numeroLey.value.trim(),

leyNormalizada:
normalizarTexto(numeroLey.value),

articulo:
articulo.value.trim(),

articuloNormalizado:
normalizarTexto(articulo.value),

inciso:
inciso.value.trim() || '',

contenido:
contenido.value.trim(),

fecha:
new Date()

};

if(idLeyEditando){

await db.collection('leyes')
.doc(idLeyEditando)
.update(nuevaLey);

idLeyEditando = null;

alert('Ley actualizada correctamente');

}else{

await db.collection('leyes')
.add(nuevaLey);

alert('Ley guardada correctamente');

}

nombreLey.value = '';
numeroLey.value = '';
articulo.value = '';
inciso.value = '';
contenido.value = '';

cargarLeyesAdmin();

}

// AUTOCOMPLETAR NOMBRE EN FORMULARIO

async function autocompletarNombreLey(){

const numero =
numeroLey.value.trim();

if(numero === '') return;

if(nombreLey.value.trim() !== '') return;

const nombreDetectado =
await obtenerNombreLeyPorNumero(numero);

if(nombreDetectado){

nombreLey.value =
nombreDetectado;

}

}

// IMPORTAR EXCEL

async function importarExcel(){

const permiso =
await esAdmin();

if(!permiso){

alert('No tienes permisos de administrador');
return;

}

const archivo =
document.getElementById('excelFile')
.files[0];

if(!archivo){

alert('Selecciona un archivo Excel');
return;

}

const reader =
new FileReader();

reader.onload = async (e)=>{

const data =
new Uint8Array(e.target.result);

const workbook =
XLSX.read(data,{type:'array'});

const hoja =
workbook.Sheets[
workbook.SheetNames[0]
];

const json =
XLSX.utils.sheet_to_json(hoja);

let importados = 0;
let sinNombre = 0;

for(const item of json){

let nombreLeyExcel =
obtenerValorExcel(item,[

'nombreLey',
'NombreLey',
'nombreley',
'Nombreley',
'nombre ley',
'Nombre Ley',
'nombre de ley',
'Nombre de Ley',
'nombre de la ley',
'Nombre de la Ley',
'leyNombre',
'LeyNombre',
'ley nombre',
'Ley Nombre',
'nombre',
'Nombre',
'tituloLey',
'TituloLey',
'títuloLey',
'TítuloLey',
'titulo ley',
'Titulo Ley',
'título ley',
'Título Ley',
'tipoLey',
'TipoLey',
'denominacionLey',
'DenominacionLey',
'denominaciónLey',
'DenominaciónLey',
'denominacion ley',
'Denominacion Ley',
'denominación ley',
'Denominación Ley'

]);

const leyOriginal =
obtenerValorExcel(item,[

'ley',
'Ley',
'numeroLey',
'NumeroLey',
'NúmeroLey',
'numero ley',
'Numero Ley',
'Número Ley',
'numero de ley',
'Numero de Ley',
'Número de Ley',
'nroLey',
'NroLey',
'nro ley',
'Nro Ley',
'numLey',
'NumLey',
'num ley',
'Num Ley',
'codigoLey',
'CodigoLey',
'códigoLey',
'CódigoLey',
'codigo ley',
'Codigo Ley',
'código ley',
'Código Ley'

]);

if(!nombreLeyExcel){

nombreLeyExcel =
await obtenerNombreLeyPorNumero(
leyOriginal
);

}

const articuloOriginal =
obtenerValorExcel(item,[

'articulo',
'Articulo',
'Artículo',
'artículo',
'art',
'Art',
'articulo ley',
'Articulo Ley',
'Artículo Ley',
'nroArticulo',
'NroArticulo',
'nro articulo',
'Nro Articulo',
'número articulo',
'Número Articulo',
'numero articulo',
'Numero Articulo',
'numero de articulo',
'Numero de Articulo',
'número de artículo',
'Número de Artículo'

]);

const incisoOriginal =
obtenerValorExcel(item,[

'inciso',
'Inciso',
'inc',
'Inc',
'nroInciso',
'NroInciso',
'nro inciso',
'Nro Inciso',
'numero inciso',
'Numero Inciso',
'número inciso',
'Número Inciso',
'numero de inciso',
'Numero de Inciso',
'número de inciso',
'Número de Inciso'

]);

const contenidoOriginal =
obtenerValorExcel(item,[

'contenido',
'Contenido',
'texto',
'Texto',
'descripcion',
'Descripcion',
'Descripción',
'descripción',
'detalle',
'Detalle',
'cuerpo',
'Cuerpo',
'articulado',
'Articulado',
'textoArticulo',
'TextoArticulo',
'texto articulo',
'Texto Articulo',
'texto artículo',
'Texto Artículo',
'contenidoArticulo',
'ContenidoArticulo',
'contenido articulo',
'Contenido Articulo',
'contenido artículo',
'Contenido Artículo'

]);

if(!leyOriginal && !articuloOriginal && !contenidoOriginal){

continue;

}

if(!nombreLeyExcel){

sinNombre++;

}

const idDocumento =

normalizarTexto(leyOriginal) + '_' +
normalizarTexto(articuloOriginal) + '_' +
normalizarTexto(incisoOriginal);

await db.collection('leyes')
.doc(idDocumento)
.set({

nombreLey:
nombreLeyExcel || 'Sin nombre',

ley:
leyOriginal,

leyNormalizada:
normalizarTexto(leyOriginal),

articulo:
articuloOriginal,

articuloNormalizado:
normalizarTexto(articuloOriginal),

inciso:
incisoOriginal,

contenido:
contenidoOriginal,

fecha:
new Date()

});

importados++;

}

alert(
'Importación completada. Registros importados: ' +
importados +
'. Sin nombre detectado: ' +
sinNombre
);

cargarLeyesAdmin();

};

reader.readAsArrayBuffer(archivo);

}

// EXPORTAR EXCEL

async function exportarExcel(){

const permiso =
await esAdmin();

if(!permiso){

alert('No tienes permisos de administrador');
return;

}

const snapshot =
await db.collection('leyes').get();

const datos = [];

snapshot.forEach(doc=>{

datos.push(doc.data());

});

const ws =
XLSX.utils.json_to_sheet(datos);

const wb =
XLSX.utils.book_new();

XLSX.utils.book_append_sheet(
wb,
ws,
'Leyes'
);

XLSX.writeFile(
wb,
'leyes.xlsx'
);

}

// LISTAR LEYES ADMIN

async function cargarLeyesAdmin(){

listaAdminLeyes.innerHTML='';

const snapshot =
await db.collection('leyes').get();

let leyes = [];

snapshot.forEach(doc=>{

leyes.push({
id: doc.id,
...doc.data()
});

});

leyes.sort((a,b)=>{

return normalizarTexto(a.ley || '')
.localeCompare(
normalizarTexto(b.ley || ''),
'es',
{numeric:true}
);

});

if(leyes.length === 0){

listaAdminLeyes.innerHTML = `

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
(d.nombreLey && d.nombreLey.trim() !== '' && d.nombreLey !== 'Sin nombre')
? d.nombreLey
: 'Ley ' + (d.ley || '');

listaAdminLeyes.innerHTML += `

<div class="card">

<div class="card-title">

${titulo}

</div>

<div class="card-info">

Ley ${d.ley || ''}
· Artículo ${d.articulo || ''}
${d.inciso ? ' · Inciso ' + d.inciso : ''}

</div>

<p class="preview-text">

${d.contenido || 'Sin contenido disponible.'}

</p>

<div class="card-actions">

<button
class="secondary-btn"
onclick="editarLey('${d.id}')"
>

✏ Editar

</button>

<button
class="primary-btn"
onclick="eliminarLey('${d.id}')"
>

🗑 Eliminar

</button>

</div>

</div>

`;

});

}

// ELIMINAR LEY

async function eliminarLey(id){

const permiso =
await esAdmin();

if(!permiso){

alert('No tienes permisos');
return;

}

const confirmar =
confirm('¿Eliminar ley?');

if(!confirmar) return;

await db.collection('leyes')
.doc(id)
.delete();

alert('Ley eliminada');

cargarLeyesAdmin();

}

// EDITAR LEY

async function editarLey(id){

const permiso =
await esAdmin();

if(!permiso){

alert('No tienes permisos');
return;

}

const docRef =
await db.collection('leyes')
.doc(id)
.get();

const d =
docRef.data();

idLeyEditando =
id;

nombreLey.value =
d.nombreLey || '';

numeroLey.value =
d.ley || '';

articulo.value =
d.articulo || '';

inciso.value =
d.inciso || '';

contenido.value =
d.contenido || '';

window.scrollTo({
top:0,
behavior:'smooth'
});

}

// CARGAR USUARIOS

async function cargarUsuarios(){

const permiso =
await esAdmin();

if(!permiso) return;

listaUsuarios.innerHTML='';

const snapshot =
await db.collection('usuarios').get();

snapshot.forEach(doc=>{

const d =
doc.data();

listaUsuarios.innerHTML += `

<div class="card">

<div class="card-title">

${d.email || 'Usuario'}

</div>

<div class="card-info">

Rol:
${d.rol || 'user'}

</div>

<div class="card-actions">

<button
class="secondary-btn"
onclick="hacerAdmin('${doc.id}')"
>

👑 Admin

</button>

<button
class="primary-btn"
onclick="hacerUser('${doc.id}')"
>

👤 User

</button>

</div>

</div>

`;

});

}

// HACER ADMIN

async function hacerAdmin(uid){

const permiso =
await esAdmin();

if(!permiso){

alert('No tienes permisos');
return;

}

await db.collection('usuarios')
.doc(uid)
.update({

rol:'admin'

});

alert('Usuario actualizado');

cargarUsuarios();

}

// HACER USER

async function hacerUser(uid){

const permiso =
await esAdmin();

if(!permiso){

alert('No tienes permisos');
return;

}

await db.collection('usuarios')
.doc(uid)
.update({

rol:'user'

});

alert('Usuario actualizado');

cargarUsuarios();

}

// DASHBOARD

async function cargarDashboard(){

const permiso =
await esAdmin();

if(!permiso){

alert('No tienes permisos de administrador');
return;

}

const leyesSnap =
await db.collection('leyes').get();

const usuariosSnap =
await db.collection('usuarios').get();

const busquedasSnap =
await db.collection('busquedas').get();

document.getElementById('totalLeyes').innerText =
leyesSnap.size;

document.getElementById('totalUsuarios').innerText =
usuariosSnap.size;

document.getElementById('totalBusquedas').innerText =
busquedasSnap.size;

let conteoPalabras = {};
let resultadosBusqueda = [];

busquedasSnap.forEach(doc=>{

const d =
doc.data();

const texto =
d.texto || 'Sin texto';

conteoPalabras[texto] =
(conteoPalabras[texto] || 0) + 1;

resultadosBusqueda.push({

texto:
texto,

resultados:
d.resultados || 0,

fecha:
d.fecha || null

});

});

const palabrasOrdenadas =
Object.entries(conteoPalabras)
.sort((a,b)=>b[1]-a[1])
.slice(0,10);

const etiquetasPalabras =
palabrasOrdenadas.map(item=>item[0]);

const valoresPalabras =
palabrasOrdenadas.map(item=>item[1]);

const ultimasResultados =
resultadosBusqueda.slice(-10);

const etiquetasResultados =
ultimasResultados.map(item=>item.texto);

const valoresResultados =
ultimasResultados.map(item=>item.resultados);

if(chartBusquedas){

chartBusquedas.destroy();

}

if(chartResultados){

chartResultados.destroy();

}

const ctxBusquedas =
document.getElementById('graficoBusquedas');

chartBusquedas =
new Chart(ctxBusquedas,{

type:'bar',

data:{

labels:
etiquetasPalabras,

datasets:[{

label:'Cantidad de búsquedas',

data:
valoresPalabras

}]

},

options:{

responsive:true,

plugins:{

legend:{

display:false

}

}

}

});

const ctxResultados =
document.getElementById('graficoResultados');

chartResultados =
new Chart(ctxResultados,{

type:'line',

data:{

labels:
etiquetasResultados,

datasets:[{

label:'Resultados encontrados',

data:
valoresResultados,

tension:0.3

}]

},

options:{

responsive:true

}

});

}