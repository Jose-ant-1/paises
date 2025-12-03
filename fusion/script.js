import { datosUE } from "./data/JA_uecountries.js";

const datosUEProcesados = datosUE.map(pais => ({
    ...pais, idiomas: {
        oficial: pais.idiomas.oficial
            ? pais.idiomas.oficial.split(",").map(i => i.trim().toLowerCase())
            : [],
        otros_idiomas: pais.idiomas.otros_idiomas
            ? pais.idiomas.otros_idiomas.split(",").map(i => i.trim().toLowerCase())
            : []
    }
}));
console.log(datosUEProcesados)
const ESTILO_BOOSTRAP = `d-inline-flex align-items-center gap-1 border border-secondary rounded px-2 py-1 me-1 mb-1`;
const mediaTotal = mediaPoblacion(datosUE);
const totalPaieses = datosUE.length;

function obtenerIdiomas(listaPaises = datosUEProcesados, tipo = "todos") {
    const idiomas = new Set();

    listaPaises.forEach(pais => {
        if (tipo === "todos" || tipo === "oficiales") {
            pais.idiomas.oficial.forEach(id => idiomas.add(id));
        }
        if (tipo === "todos" || tipo === "otros") {
            pais.idiomas.otros_idiomas.forEach(id => idiomas.add(id));
        }
    });

    return [...idiomas].sort();
}

function convertirFecha(fechaStr) {
    let [anio, mes, dia] = fechaStr.split("-");
    return `${dia.padStart(2, "0")}/${mes.padStart(2, "0")}/${anio}`;
}

function mediaPoblacion(listaPaises = datosUEProcesados) {
    return listaPaises.reduce((sum, p) => sum + p.poblacion_nacional, 0) / listaPaises.length;
}

function crearRadios(listaPaises = datosUE) {
    const idiomas = obtenerIdiomas(listaPaises);

    let html = `
        <div class="${ESTILO_BOOSTRAP}">
            <input type="radio" value="todos" id="todos" name="idioma">
            <label for="todos">todos</label>
        </div>
    `;

    html += idiomas
        .map(id => `
            <div class="${ESTILO_BOOSTRAP}">
                <input type="radio" name="idioma" value="${id}" id="${id}">
                <label for="${id}">${id}</label>
            </div>
        `)
        .join("");

    return html;
}

function crearTabla(lista) {
    const ordenados = [...lista].sort((a, b) => b.poblacion_nacional - a.poblacion_nacional);

    return `
        <p>Mostrando ${lista.length} paieses de ${totalPaieses}</p>
        <tr>
            <th>País</th>
            <th>Capital</th>
            <th>Población<br>${mediaTotal.toLocaleString()}</th>
            <th>Fecha adhesión</th>
        </tr>
        ${ordenados
        .map(p => {
            const esMonarquia = p.regimen_politico.tipo.includes("Monarquía");
            const esMayorMedia = p.poblacion_nacional > mediaTotal;

            return `
                <tr>
                    <td style="${esMayorMedia ? "font-weight:bold;" : ""}">
                        ${p.pais} ${esMonarquia ? "👑" : ""}
                    </td>
                    <td>${p.capital}</td>
                    <td>${p.poblacion_nacional.toLocaleString()}</td>
                    <td>${convertirFecha(p.fecha_adhesion)}</td>
                </tr>`;
        })
        .join("")}
    `;
}

function filtrarPorIdioma(idioma, esOficial = true, lista = datosUEProcesados) {
    if (idioma === "todos") return [...lista];

    const campo = esOficial ? "oficial" : "otros_idiomas";
    return lista.filter(pais => pais.idiomas[campo].includes(idioma));
}

document.addEventListener("DOMContentLoaded", () => {
    const tabla = document.getElementById("tabla");
    tabla.innerHTML = crearTabla(datosUEProcesados);

    const radio = document.getElementById("radio-contendor");
    radio.innerHTML = crearRadios(datosUEProcesados);

    radio.addEventListener("change", e => {
        const idioma = e.target.value;
        const soloOficiales = document.getElementById("idiomaOficial").checked;
        tabla.innerHTML = crearTabla(
            filtrarPorIdioma(idioma, soloOficiales, datosUEProcesados)
        );
    });

    document.getElementById("idiomaOficial").addEventListener("change", e => {
        const seleccionado = document.querySelector('input[name="idioma"]:checked');
        if (seleccionado) {
            tabla.innerHTML = crearTabla(
                filtrarPorIdioma(seleccionado.value, e.target.checked, datosUEProcesados)
            );
        }
    });
});
