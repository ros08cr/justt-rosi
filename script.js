const abrirMenu = document.getElementById("abrirMenu");
const cerrarMenu = document.getElementById("cerrarMenu");
const menuLateral = document.getElementById("menuLateral");
const fondoMenu = document.getElementById("fondoMenu");

function mostrarMenu() {
    menuLateral.classList.add("activo");
    fondoMenu.classList.add("activo");
}

function ocultarMenu() {
    menuLateral.classList.remove("activo");
    fondoMenu.classList.remove("activo");
}

abrirMenu.addEventListener("click", mostrarMenu);
cerrarMenu.addEventListener("click", ocultarMenu);
fondoMenu.addEventListener("click", ocultarMenu);