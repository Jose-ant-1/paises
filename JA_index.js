import { datosUE } from "./data/JA_uecountries.js";

function tomarIdiomas(idiomasAMostrar) {
    let idiomasTotales = [];
    idiomasAMostrar.map(idioma => {
        if (idioma.idiomas.oficial !== null && idioma.idiomas.otros_idiomas !== null) {
            let idiomasPrincipales = idioma.idiomas.oficial.toLowerCase().trimEnd().trimStart().split(', ');
            let idiomasSecundarios = idioma.idiomas.otros_idiomas.toLowerCase().trimEnd().trimStart().split(', ');
            idiomasPrincipales.forEach(i => {
                if (!idiomasTotales.includes(i)) {
                    idiomasTotales.push(i);
                }
            });
            idiomasSecundarios.forEach(i => {
                if (!idiomasTotales.includes(i)) {
                    idiomasTotales.push(i);
                }
            })
        }
    });
    return idiomasTotales;
}

function mostrarIdiomasSeleccionables(idiomasAMostrar) {
    let clases = `
        d-inline-flex
        align-items-center
        gap-1
        border
        border-secondary
        rounded
        px-2
        py-1
        me-1
        mb-1
    `;
    let idiomasADevolver = `
    
        <span class="${clases}">
            <input type="radio" value="todos" id="todos" name="paises">
            <label for="todos">todos</label>
        </span>
    `;

    idiomasADevolver += idiomasAMostrar.map(idioma => `
    <span class="${clases}">    
        <input type="radio" value="${idioma}" id="${idioma}" name="paises">
        <label for="${idioma}">${idioma}</label>
    </span>
        `
    ).join("");
    return idiomasADevolver;
}

function mostrarDatosPais(paisesAMostrar) {
    return `
        <tr>
            <th>País</th>
            <th>Capital</th>
            <th>Población <br> ${paisesAMostrar.reduce((acumulador,pais) => acumulador + pais.poblacion_nacional,0)}</th>
            <th>Fecha adhesión</th>
        </tr>
    ${paisesAMostrar.map(pais => {
        let fecha = new Date(pais.fecha_adhesion);
        
        return `
        <tr>
            <td style="${pais.regimen_politico.tipo.startsWith("Monarquía") ? "color: blue;" : ""}">${pais.pais}</td>
            <td>${pais.capital}</td>
            <td>${pais.poblacion_nacional}</td>
            <td>${fecha.toLocaleDateString()}</td>
        </tr>
        `
    }).join('')}
`
}

function tomarPaisPorIdioma(idiomaABuscar, idiomasOficiales) {
    let paisConIdiomaABuscar = [];
    if (idiomaABuscar.toLowerCase() === "todos") {
        datosUE.forEach(pais => {
            paisConIdiomaABuscar.push(pais);
        })
    } else if (idiomasOficiales.checked) {
        datosUE.forEach(pais => {
            if (pais.idiomas.oficial !== null && pais.idiomas.oficial.toLowerCase().includes(idiomaABuscar.toLowerCase())) {
                paisConIdiomaABuscar.push(pais);
            }
        })
    } else {
        datosUE.forEach(pais => {

            if (pais.idiomas.otros_idiomas !== null && pais.idiomas.otros_idiomas.toLowerCase().includes(idiomaABuscar.toLowerCase())) {
                paisConIdiomaABuscar.push(pais);
            }
        })
    }
    return paisConIdiomaABuscar;
}

document.addEventListener("DOMContentLoaded", () => {
    const mosrtarIdioma = document.getElementById("idioma");
    mosrtarIdioma.innerHTML += mostrarIdiomasSeleccionables(tomarIdiomas(datosUE));
    const tabla = document.getElementById("paises");
    tabla.innerHTML += mostrarDatosPais(datosUE);

    function cambioIdioma() {
        const todos = document.getElementById("todos");
        const idiomas = [...(document.querySelectorAll('input[name="paises"]'))];
        const idiomasOficiales = document.getElementById('idiomaOficial');
        todos.addEventListener('change', () => {
            tabla.innerHTML += mostrarDatosPais(tomarPaisPorIdioma(todos.value, datosUE));
        })
        idiomas.forEach(idioma => {
            idioma.addEventListener('change', () => {
                tabla.innerHTML = mostrarDatosPais(tomarPaisPorIdioma(idioma.value, idiomasOficiales))
            });
        })
    }
    cambioIdioma()

})
