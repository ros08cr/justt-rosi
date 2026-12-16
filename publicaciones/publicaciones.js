
import { supabase } from '../supabase.js';

// =====================================
// FORMATEAR FECHA Y HORA
// =====================================

function formatearFechaHora(fecha) {

    if (!fecha) return 'Fecha no disponible';

    return new Date(fecha).toLocaleString('es-PE', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
        timeZone: 'America/Lima'
    });
}


// =====================================
// OBTENER CONTENEDORES
// =====================================

const contenedorDestacadas = document.getElementById(
    'publicacionesDestacadas'
);

const contenedorRecientes = document.getElementById(
    'publicacionesRecientes'
);


// =====================================
// CARGAR PUBLICACIONES DESTACADAS
// =====================================

async function cargarDestacadas() {

    if (!contenedorDestacadas) return;

    console.time('Consulta destacados');

    const { data, error } = await supabase
        .from('publicaciones')
        .select('id, titulo, contenido, imagen_url, created_at, seccion, categoria')
        .eq('publicada', true)
        .eq('destacada', true)
        .order('created_at', { ascending: false });

    console.timeEnd('Consulta destacados');

    if (error) {
        console.error('Error al cargar destacadas:', error);
        return;
    }

    console.log('Destacados recibidos:', data);

    contenedorDestacadas.innerHTML = '';

    if (!data || data.length === 0) {
        mostrarMensaje(
            contenedorDestacadas,
            'Pronto habrá publicaciones destacadas 🌷'
        );
        return;
    }

    data.forEach(publicacion => {
        contenedorDestacadas.appendChild(
            crearTarjeta(publicacion)
        );
    });
}


// =====================================
// CARGAR PUBLICACIONES RECIENTES
// =====================================

async function cargarRecientes() {

    if (!contenedorRecientes) return;

    const { data, error } = await supabase
        .from('publicaciones')
        .select('id, titulo, contenido, imagen_url, created_at, seccion, categoria')
        .eq('publicada', true)
        .order('created_at', { ascending: false })
        .limit(4);

    if (error) {

        console.error('Error al cargar recientes:', error);

        mostrarMensaje(
            contenedorRecientes,
            'No se pudieron cargar las publicaciones recientes.'
        );

        return;
    }

    contenedorRecientes.innerHTML = '';

    if (!data || data.length === 0) {

        mostrarMensaje(
            contenedorRecientes,
            'Todavía no hay publicaciones. ¡Pronto habrá novedades! 💜'
        );

        return;
    }

    data.forEach(publicacion => {

        contenedorRecientes.appendChild(
            crearTarjeta(publicacion)
        );

    });
}


// =====================================
// CARGAR PUBLICACIONES POR CATEGORÍA
// =====================================

async function cargarCategorias() {

    const espacios = document.querySelectorAll('[data-categoria]');

    if (espacios.length === 0) return;

    const { data, error } = await supabase
        .from('publicaciones')
        .select('id, titulo, contenido, imagen_url, created_at, seccion, categoria')
        .eq('publicada', true)
        .order('created_at', { ascending: false });

    if (error) {

        console.error('Error al cargar categorías:', error);

        return;
    }

    document.querySelectorAll('.lista-publicaciones')
        .forEach(espacio => {
            espacio.innerHTML = '';
        });

    const mapaCategorias = new Map();

    espacios.forEach(elemento => {

        const clave =
            normalizar(elemento.dataset.seccion || '') + '|' +
            normalizar(elemento.dataset.categoria || '');

        mapaCategorias.set(clave, elemento);

    });

    (data || []).forEach(publicacion => {

        const clave =
            normalizar(publicacion.seccion) + '|' +
            normalizar(publicacion.categoria);

        const elemento = mapaCategorias.get(clave);

        if (!elemento) return;

        const espacio = elemento.querySelector(
            '.lista-publicaciones'
        );

        if (!espacio) return;

        espacio.appendChild(
            crearTarjeta(publicacion)
        );

    });
}


// =====================================
// CREAR TARJETA DE PUBLICACIÓN
// =====================================

function crearTarjeta(publicacion) {

    const articulo = document.createElement('article');

    articulo.classList.add('publicacion');

    // Imagen
    if (publicacion.imagen_url) {

        const imagen = document.createElement('img');

        imagen.src = publicacion.imagen_url;
        imagen.alt = publicacion.titulo;
        imagen.loading = 'lazy';
        imagen.decoding = 'async';

        articulo.appendChild(imagen);
    }

    // Título
    const titulo = document.createElement('h3');

    titulo.textContent = publicacion.titulo;

    // Fecha y hora
    const fecha = document.createElement('small');

    fecha.textContent =
        '📅 ' + formatearFechaHora(publicacion.created_at);

    fecha.classList.add('fecha-publicacion');

    // Contenido
    const contenido = document.createElement('p');

    const texto = publicacion.contenido || '';

    contenido.textContent = texto.length > 160
        ? texto.substring(0, 160) + '...'
        : texto;

    // Botón
    const botonLeer = document.createElement('a');

    botonLeer.textContent = 'Leer más →';

    botonLeer.href =
        'publicacion.html?id=' + encodeURIComponent(publicacion.id);

    botonLeer.classList.add('boton-leer-mas');

    articulo.append(
        titulo,
        fecha,
        contenido,
        botonLeer
    );

    return articulo;
}


// =====================================
// MOSTRAR MENSAJES
// =====================================

function mostrarMensaje(contenedor, texto) {

    contenedor.innerHTML = '';

    const mensaje = document.createElement('p');

    mensaje.classList.add('mensaje-vacio');

    mensaje.textContent = texto;

    contenedor.appendChild(mensaje);
}


// =====================================
// NORMALIZAR TEXTOS
// =====================================

function normalizar(texto) {

    return String(texto || '')
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

}


// =====================================
// INICIAR CARGAS INDEPENDIENTES
// =====================================

// Los destacados comienzan a cargarse inmediatamente.
cargarDestacadas();

// Las recientes y categorías no bloquean los destacados.
cargarRecientes();
cargarCategorias();
