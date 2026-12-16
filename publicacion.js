
import { supabase } from './supabase.js';

// =====================================
// OBTENER ID DE LA PUBLICACIÓN
// =====================================

const parametros = new URLSearchParams(window.location.search);
const id = parametros.get('id');

const contenedor = document.getElementById('detallePublicacion');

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
// CARGAR PUBLICACIÓN COMPLETA
// =====================================

async function cargarPublicacion() {

    if (!id) {
        mostrarMensaje('No se encontró la publicación.');
        return;
    }

    const { data, error } = await supabase
        .from('publicaciones')
        .select('*')
        .eq('id', id)
        .eq('publicada', true)
        .single();

    if (error || !data) {
        console.error(error);
        mostrarMensaje('Esta publicación no está disponible. 💜');
        return;
    }

    document.title = data.titulo + ' | Justt Rosi';

    contenedor.innerHTML = '';

    // =====================================
    // SECCIÓN Y CATEGORÍA
    // =====================================

    const seccion = document.createElement('p');
    seccion.classList.add('detalle-seccion');
    seccion.textContent = data.seccion + ' · ' + data.categoria;

    // =====================================
    // TÍTULO
    // =====================================

    const titulo = document.createElement('h1');
    titulo.textContent = data.titulo;

    // =====================================
    // FECHA Y HORA
    // =====================================

    const fecha = document.createElement('small');

        console.log("Fecha original:", data.created_at);
    console.log("Fecha formateada:", formatearFechaHora(data.created_at));

    fecha.textContent =
    '📅 ' + formatearFechaHora(data.created_at);

    fecha.classList.add('fecha-publicacion');

    contenedor.append(seccion, titulo, fecha);

    // =====================================
    // IMAGEN
    // =====================================

    if (data.imagen_url) {

        const imagen = document.createElement('img');

        imagen.src = data.imagen_url;
        imagen.alt = data.titulo;
        imagen.classList.add('imagen-detalle');

        contenedor.appendChild(imagen);
    }

    // =====================================
    // CONTENIDO
    // =====================================

    const contenido = document.createElement('div');
    contenido.classList.add('texto-detalle');
    contenido.textContent = data.contenido;

    contenedor.appendChild(contenido);

    // =====================================
    // VOLVER A LA CATEGORÍA
    // =====================================

    const volverCategoria = document.createElement('a');

    volverCategoria.textContent = '← Volver a ' + data.categoria;

    volverCategoria.href =
        `categoria.html?seccion=${encodeURIComponent(data.seccion)}&categoria=${encodeURIComponent(data.categoria)}`;

    volverCategoria.classList.add('volver-inicio');

    // =====================================
    // NAVEGACIÓN ENTRE PUBLICACIONES
    // =====================================

    const { data: publicaciones, error: errorLista } = await supabase
        .from('publicaciones')
        .select('id, titulo, created_at')
        .eq('seccion', data.seccion)
        .eq('categoria', data.categoria)
        .eq('publicada', true)
        .order('created_at', { ascending: false });

    if (errorLista) {
        console.error('Error al cargar navegación:', errorLista);
    }

    const navegacion = document.createElement('div');
    navegacion.classList.add('navegacion-articulos');

    if (!errorLista && publicaciones) {

        const indice = publicaciones.findIndex(
            publicacion => String(publicacion.id) === String(id)
        );

        // Publicación anterior
        if (indice >= 0 && indice < publicaciones.length - 1) {

            const anterior = document.createElement('a');

            anterior.textContent = '← ' + publicaciones[indice + 1].titulo;

            anterior.href =
                'publicacion.html?id=' + encodeURIComponent(publicaciones[indice + 1].id);

            navegacion.appendChild(anterior);
        }

        // Publicación siguiente
        if (indice > 0) {

            const siguiente = document.createElement('a');

            siguiente.textContent = publicaciones[indice - 1].titulo + ' →';

            siguiente.href =
                'publicacion.html?id=' + encodeURIComponent(publicaciones[indice - 1].id);

            navegacion.appendChild(siguiente);
        }
    }

    contenedor.appendChild(navegacion);
    contenedor.appendChild(volverCategoria);
}

// =====================================
// MENSAJE DE ERROR
// =====================================

function mostrarMensaje(texto) {

    contenedor.innerHTML = '';

    const mensaje = document.createElement('p');
    mensaje.textContent = texto;

    contenedor.appendChild(mensaje);
}

// =====================================
// INICIAR
// =====================================

cargarPublicacion();
