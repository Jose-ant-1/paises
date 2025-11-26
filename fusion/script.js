import { datosUE } from "./data/JA_uecountries.js";

const ESTILO_BOOSTRAP = `        d-inline-flex
        align-items-center
        gap-1
        border
        border-secondary
        rounded
        px-2
        py-1
        me-1
        mb-1`;

function obtenerIdiomas(listaPaises = datosUE,tipo = 'todos') {
    let todosLosIdiomas = new Set;
    listaPaises.forEach(pais => {
        if (tipo === 'todos' || tipo === 'oficiales') {
            pais.idiomas.oficial.split(',').forEach(idioma => {
                todosLosIdiomas.add(idioma.trim().toLowerCase());
            });
        }
        if ((tipo === 'todos' || tipo === 'otros') && pais.idiomas.otros_idiomas) {
            pais.idiomas.otros_idiomas.split(',').forEach(idioma => {
                todosLosIdiomas.add(idioma.trim().toLowerCase());
            });
        }
    });
    return [...(todosLosIdiomas)].sort();
}

function convertirFecha(fechaStr) {
    let [anio, mes, dia] = fechaStr.split("-");
    return `${dia.padStart(2,"0")}/${mes.padStart(2,"0")}/${anio}`;
}

function mediaPoblacion(listaPaises = datosUE) {
    return listaPaises.reduce((accum, p) => accum + p.poblacion_nacional, 0) / listaPaises.length
}

function crearRadios(listaIdiomas) {
    let htmlRadioButtoms = "";
    let idiomas = obtenerIdiomas(listaIdiomas);

    htmlRadioButtoms += `
        <div class="${ESTILO_BOOSTRAP}">
            <input type="radio" value="todos" id="todos" name="idioma">
            <label for="todos">todos</label>
        </div>
    `;
    idiomas.map(idioma => {
        htmlRadioButtoms += `
            <div class="${ESTILO_BOOSTRAP}">
                <input type="radio" name="idioma" value="${idioma}" id="${idioma}">
                <label for="${idioma}">${idioma}</label>
            </div>
        `});

    return htmlRadioButtoms;
}

function crearTabla (lista) {
    let media = mediaPoblacion(lista);
    let paisesOrdenados = [...lista].sort((a,b) => a.poblacion_nacional - b.poblacion_nacional);
    let htmlTabla = "";
    htmlTabla += `
        <tr>
            <th>País</th>
            <th>Capital</th>
            <th>Población<br>${media.toLocaleString()}</th>
            <th>Fecha adhesión</th>
        </tr>
        ${paisesOrdenados.map(p => {
            let esMonarquia = p.regimen_politico.tipo.includes("Monarquía");
            let esMayorMedia = p.poblacion_nacional > media;
            return `
                    <tr>
                        <td style="${esMayorMedia ? "font-weight:bold;" : ""}">
                            ${p.pais} ${esMonarquia ? "👑" : ""}
                        </td>
                        <td>${p.capital}</td>
                        <td>${p.poblacion_nacional.toLocaleString()}</td>
                        <td>${convertirFecha(p.fecha_adhesion)}</td>
                    </tr>
                `;
        }).join("")
    }
    `;
    return htmlTabla;
}

function filtrarPorIdioma(idioma, esOficial = false,listaAFiltrar)  {
    if (idioma === "todos") return listaAFiltrar;

    return listaAFiltrar.filter(pais => {
        if (esOficial) {
            let idiomasOficiales = pais.idiomas.oficial
                .split(",")
                .map(i => i.trim().toLowerCase());
            return idiomasOficiales.includes(idioma);
        } else {
            if (pais.idiomas.otros_idiomas == null) return false;

            let otrosIdiomas = pais.idiomas.otros_idiomas
                .split(",")
                .map(i => i.trim().toLowerCase());

            return otrosIdiomas.includes(idioma);
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    const tabla = document.getElementById("tabla");
    tabla.innerHTML = crearTabla(datosUE);

    const radio = document.getElementById("radio-contendor");
    radio.innerHTML = crearRadios(datosUE);

    radio.addEventListener("change", e => {
        let idioma = e.target.value;
        const esOficial = document.getElementById("idiomaOficial").checked;
        tabla.innerHTML = crearTabla(filtrarPorIdioma(idioma, esOficial, datosUE));
    });

    document.getElementById("idiomaOficial").addEventListener("change", e => {
        const idiomaSeleccionado = document.querySelector('input[name="idioma"]:checked');
        if (idiomaSeleccionado) {
            const idioma = idiomaSeleccionado.value;
            const soloOficiales = e.target.checked;
            tabla.innerHTML = crearTabla(filtrarPorIdioma(idioma, soloOficiales, datosUE));
        }
    });
});
