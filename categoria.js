
import { supabase } from './supabase.js';

// ======================================
// OBTENER LOS DATOS DE LA URL
// ======================================

const parametros = new URLSearchParams(window.location.search);

const nombreSeccion = parametros.get("seccion");
const nombreCategoria = parametros.get("categoria");

// Elementos HTML
const titulo = document.getElementById("tituloCategoria");
const descripcion = document.getElementById("descripcionCategoria");
const lista = document.getElementById("listaPublicaciones");
const volverSeccion = document.getElementById("volverSeccion");

// ======================================
// FORMATEAR FECHA Y HORA
// ======================================

function formatearFechaHora(fecha) {

    if (!fecha) return "Fecha no disponible";

    return new Date(fecha).toLocaleString("es-PE", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone: "America/Lima"
    });

}

// ======================================
// MOSTRAR EL NOMBRE DE LA CATEGORÍA
// ======================================

if (!nombreSeccion || !nombreCategoria) {

    titulo.textContent = "Categoría no encontrada 🌷";
    descripcion.textContent = "No se ha seleccionado una categoría.";
    lista.textContent = "Regresa a la portada y selecciona una categoría.";

} else {

    titulo.textContent = nombreCategoria;
    descripcion.textContent = `Descubre las publicaciones de ${nombreCategoria}.`;

    volverSeccion.href =
        `seccion.html?seccion=${encodeURIComponent(nombreSeccion)}`;

    // ======================================
    // CONSULTAR PUBLICACIONES EN SUPABASE
    // ======================================

    async function cargarPublicaciones() {

        lista.textContent = "Cargando publicaciones... 🌷";

        const { data, error } = await supabase
            .from("publicaciones")
            .select("id, titulo, contenido, imagen_url, created_at")
            .eq("seccion", nombreSeccion)
            .eq("categoria", nombreCategoria)
            .eq("publicada", true)
            .order("created_at", { ascending: false });

        if (error) {

            console.error("Error al cargar publicaciones:", error);

            lista.textContent =
                "No se pudieron cargar las publicaciones. Inténtalo más tarde.";

            return;
        }

        lista.innerHTML = "";

        // Si todavía no hay publicaciones
        if (!data || data.length === 0) {

            lista.textContent =
                "Todavía no hay publicaciones en esta categoría. ¡Pronto habrá novedades! 💜";

            return;
        }

        // ======================================
        // CREAR LAS TARJETAS
        // ======================================

        data.forEach(publicacion => {

            const tarjeta = document.createElement("article");
            tarjeta.className = "tarjeta publicacion-card";

            // Imagen
            if (publicacion.imagen_url) {

                const imagen = document.createElement("img");

                imagen.src = publicacion.imagen_url;
                imagen.alt = publicacion.titulo;

                tarjeta.appendChild(imagen);
            }

            // Título
            const tituloPublicacion = document.createElement("h3");

            tituloPublicacion.textContent = publicacion.titulo;

            tarjeta.appendChild(tituloPublicacion);

            // Fecha y hora
            const fecha = document.createElement("small");

            fecha.className = "fecha-publicacion";

            fecha.textContent =
                "📅 " + formatearFechaHora(publicacion.created_at);

            tarjeta.appendChild(fecha);

            // Resumen del contenido
            const contenido = document.createElement("p");

            const texto = publicacion.contenido || "";

            contenido.textContent = texto.length > 160
                ? texto.substring(0, 160) + "..."
                : texto;

            tarjeta.appendChild(contenido);

            // Botón LEER MÁS
            const botonLeer = document.createElement("a");

            botonLeer.textContent = "Leer más →";

            botonLeer.href =
                `publicacion.html?id=${encodeURIComponent(publicacion.id)}`;

            botonLeer.className = "boton-leer-mas";

            tarjeta.appendChild(botonLeer);

            lista.appendChild(tarjeta);

        });

    }

    cargarPublicaciones();

}
