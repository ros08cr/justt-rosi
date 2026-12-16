import { supabase } from '../supabase.js';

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

    const { data, error } = await supabase
        .from('publicaciones')
        .select('id, titulo, contenido, imagen_url, created_at, seccion, categoria')
        .eq('publicada', true)
        .eq('destacada', true)
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error al cargar destacadas:', error);
        return;
    }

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

    // Contenido con formato
    const contenido = document.createElement('div');

    contenido.classList.add(
        'resumen-contenido',
        'contenido-publicacion'
    );

    contenido.innerHTML = sanitizarHTML(
        publicacion.contenido || ''
    );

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
// INICIAR CARGAS
// =====================================

cargarDestacadas();
cargarRecientes();
cargarCategorias();