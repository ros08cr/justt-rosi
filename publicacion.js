import { supabase } from './supabase.js';

// =====================================
// OBTENER ID
// =====================================

const parametros = new URLSearchParams(window.location.search);
const id = parametros.get('id');

const contenedor = document.getElementById('detallePublicacion');


// =====================================
// SANITIZAR HTML
// =====================================

function sanitizarHTML(html) {

    const documento = new DOMParser().parseFromString(
        `<div>${html || ''}</div>`,
        'text/html'
    );

    const permitidas = [
        'B', 'STRONG', 'I', 'EM', 'U', 'S', 'STRIKE',
        'P', 'DIV', 'BR', 'UL', 'OL', 'LI',
        'SPAN', 'A', 'H2', 'H3', 'BLOCKQUOTE', 'FONT'
    ];

    function limpiar(nodo) {

        const fragmento = document.createDocumentFragment();

        nodo.childNodes.forEach(hijo => {

            if (hijo.nodeType === Node.TEXT_NODE) {
                fragmento.appendChild(
                    document.createTextNode(hijo.textContent)
                );
                return;
            }

            if (hijo.nodeType !== Node.ELEMENT_NODE) return;

            const etiqueta = hijo.tagName;

            if (!permitidas.includes(etiqueta)) {
                fragmento.appendChild(limpiar(hijo));
                return;
            }

            const nuevo = document.createElement(etiqueta.toLowerCase());

            if (etiqueta === 'A') {

                const href = hijo.getAttribute('href') || '';

                if (/^(https?:|mailto:)/i.test(href)) {
                    nuevo.setAttribute('href', href);
                    nuevo.setAttribute('target', '_blank');
                    nuevo.setAttribute('rel', 'noopener noreferrer');
                }
            }

            if (etiqueta === 'FONT') {

                const color = hijo.getAttribute('color') || '';

                if (/^#[0-9a-f]{3,8}$/i.test(color)) {
                    nuevo.style.color = color;
                }
            }

            const estilo = hijo.getAttribute('style') || '';

            const color = estilo.match(
                /(?:^|;)\s*color\s*:\s*(#[0-9a-f]{3,8}|[a-z]+|rgb\([0-9,\s]+\))\s*;?/i
            );

            const tamano = estilo.match(
                /(?:^|;)\s*font-size\s*:\s*(\d{1,2})px\s*;?/i
            );

            const alineacion = estilo.match(
                /(?:^|;)\s*text-align\s*:\s*(left|center|right|justify)\s*;?/i
            );

            if (color) nuevo.style.color = color[1];

            if (tamano) {
                const valor = Number(tamano[1]);

                if (valor >= 10 && valor <= 48) {
                    nuevo.style.fontSize = valor + 'px';
                }
            }

            if (alineacion) {
                nuevo.style.textAlign = alineacion[1];
            }

            nuevo.appendChild(limpiar(hijo));
            fragmento.appendChild(nuevo);

        });

        return fragmento;
    }

    const resultado = document.createElement('div');
    resultado.appendChild(limpiar(documento.body.firstElementChild));

    return resultado.innerHTML;
}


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
// CARGAR PUBLICACIÓN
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

    // Sección y categoría
    const seccion = document.createElement('p');

    seccion.classList.add('detalle-seccion');

    seccion.textContent =
        data.seccion + ' · ' + data.categoria;

    // Título
    const titulo = document.createElement('h1');

    titulo.textContent = data.titulo;

    // Fecha y hora
    const fecha = document.createElement('small');

    fecha.textContent =
        '📅 ' + formatearFechaHora(data.created_at);

    fecha.classList.add('fecha-publicacion');

    contenedor.append(seccion, titulo, fecha);

    // Imagen
    if (data.imagen_url) {

        const imagen = document.createElement('img');

        imagen.src = data.imagen_url;
        imagen.alt = data.titulo;
        imagen.classList.add('imagen-detalle');

        contenedor.appendChild(imagen);
    }

    // Contenido con formato
    const contenido = document.createElement('div');

    contenido.classList.add('texto-detalle');

    contenido.innerHTML = sanitizarHTML(data.contenido || '');

    contenedor.appendChild(contenido);

    // Volver a categoría
    const volverCategoria = document.createElement('a');

    volverCategoria.textContent =
        '← Volver a ' + data.categoria;

    volverCategoria.href =
        `categoria.html?seccion=${encodeURIComponent(data.seccion)}&categoria=${encodeURIComponent(data.categoria)}`;

    volverCategoria.classList.add('volver-inicio');

    // Navegación entre publicaciones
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

            anterior.textContent =
                '← ' + publicaciones[indice + 1].titulo;

            anterior.href =
                'publicacion.html?id=' +
                encodeURIComponent(publicaciones[indice + 1].id);

            navegacion.appendChild(anterior);
        }

        // Publicación siguiente
        if (indice > 0) {

            const siguiente = document.createElement('a');

            siguiente.textContent =
                publicaciones[indice - 1].titulo + ' →';

            siguiente.href =
                'publicacion.html?id=' +
                encodeURIComponent(publicaciones[indice - 1].id);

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