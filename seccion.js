
// ======================================
// CATEGORÍAS DE JUSTT ROSI
// ======================================

const secciones = {

    "Universidad": {
        titulo: "🎓 Mi vida universitaria",
        descripcion: "Un nuevo capítulo lleno de aprendizajes, experiencias y nuevos sueños.",
        categorias: [
            {
                nombre: "Mi universidad",
                descripcion: "Mi experiencia, mis estudios y todo sobre mi vida universitaria.",
                imagen: "imagen-1/campus.png"
            },
            {
                nombre: "Lo que aprendo",
                descripcion: "Conocimientos, clases y cosas nuevas que descubro.",
                imagen: "imagen-1/estudiando.png"
            },
            {
                nombre: "Mi día a día",
                descripcion: "Rutinas, actividades y momentos de mi vida universitaria.",
                imagen: "imagen-1/escribiendo.png"
            },
            {
                nombre: "Mis recuerdos",
                descripcion: "Experiencias y momentos especiales que quiero conservar.",
                imagen: "Imagenes/posts/clases-compañeros.png"
            }
        ]
    },

    "Crecimiento personal": {
        titulo: "🌱 Crecimiento personal",
        descripcion: "Un espacio para compartir mis reflexiones, metas y aprendizajes.",
        categorias: [
            {
                nombre: "Mis metas",
                descripcion: "Los objetivos que quiero alcanzar.",
                imagen: "Imagenes/posts/logro.png"
            },
            {
                nombre: "Reflexiones",
                descripcion: "Pensamientos y experiencias que me dejan enseñanzas.",
                imagen: "Imagenes/posts/reflexion.png"
            },
            {
                nombre: "Hábitos y aprendizajes",
                descripcion: "Pequeños cambios y lecciones que forman parte de mi crecimiento.",
                imagen: "Imagenes/posts/habito.png"
            }
        ]
    },

    "Experiencias": {
        titulo: "🦋 Mis experiencias",
        descripcion: "Historias, aventuras y momentos que forman parte de mi vida.",
        categorias: [
            {
                nombre: "Momentos especiales",
                descripcion: "Días y acontecimientos que siempre recordaré.",
                imagen: "Imagenes/posts/recuerdos.png"
            },
            {
                nombre: "Nuevos lugares",
                descripcion: "Lugares que conozco y experiencias que descubro.",
                imagen: "Imagenes/posts/viajes.png"
            },
            {
                nombre: "Recuerdos",
                descripcion: "Pequeños momentos que merecen quedarse conmigo.",
                imagen: "Imagenes/posts/pequeño-recuerdo.png"
            }
        ]
    },

    "Sobre mí": {
        titulo: "🌷 Sobre mí",
        descripcion: "Un pequeño rincón para conocer quién soy, qué me gusta y qué sueño.",
        categorias: [
            {
                nombre: "Mi historia",
                descripcion: "Mi camino, mis experiencias y las etapas que me han formado.",
                imagen: "Imagenes/posts/historia.png"
            },
            {
                nombre: "Mis gustos",
                descripcion: "Mis pasatiempos, intereses y cosas favoritas.",
                imagen: "Imagenes/posts/gustos.png"
            },
            {
                nombre: "Mis sueños",
                descripcion: "Mis metas, proyectos e ideas para el futuro.",
                imagen: "Imagenes/posts/sueños.png"
            }
        ]
    }

};


// ======================================
// IDENTIFICAR LA SECCIÓN SELECCIONADA
// ======================================

const parametros = new URLSearchParams(window.location.search);

const nombreSeccion = parametros.get("seccion");

const seccion = secciones[nombreSeccion];

const titulo = document.getElementById("tituloSeccion");
const descripcion = document.getElementById("descripcionSeccion");
const contenedor = document.getElementById("contenedorCategorias");


// ======================================
// MOSTRAR LAS CATEGORÍAS
// ======================================

if (seccion) {

    document.title = `${nombreSeccion} | Justt Rosi`;

    titulo.textContent = seccion.titulo;
    descripcion.textContent = seccion.descripcion;

    seccion.categorias.forEach(categoria => {

        const tarjeta = document.createElement("article");

        tarjeta.className = "tarjeta tarjeta-seccion";

        tarjeta.innerHTML = `
            <img src="${categoria.imagen}" alt="${categoria.nombre}">

            <h3>${categoria.nombre}</h3>

            <p>${categoria.descripcion}</p>

            <a href="categoria.html?seccion=${encodeURIComponent(nombreSeccion)}&categoria=${encodeURIComponent(categoria.nombre)}">
                Explorar categoría →
            </a>
        `;

        contenedor.appendChild(tarjeta);

    });

} else {

    titulo.textContent = "Sección no encontrada 🌷";

    descripcion.textContent = "La sección que buscas no existe.";

    contenedor.innerHTML = `
        <p>
            Puedes regresar a la portada y elegir otra sección.
        </p>

        <a href="index.html">Volver al inicio</a>
    `;

}
