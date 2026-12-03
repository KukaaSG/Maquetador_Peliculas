/*--------------------------\
|   ELEMENTOS Y VARIABLES   |
\--------------------------*/
// ELEMENTOS HTML
window.addEventListener("scroll",verificarScroll);
var buscador = document.getElementById("buscador");
buscador.addEventListener("keyup", peticionAjax)
var catalogo = document.getElementById("catalogo");
var favoritos = document.getElementById("favoritos");
var detallesPopUp = document.getElementById("detalles");
detallesPopUp.addEventListener("click", (e) => {
    if (e.target === detallesPopUp) {
        detallesPopUp.style.display = "none";
    }
});

// BOTONES
var btnBuscar = document.getElementById("buscar");
btnBuscar.addEventListener("click",peticionAjax);
var btnCerrar = document.getElementById("btnCerrar");
btnCerrar.addEventListener("click", () => {detallesPopUp.style.display = "none"});
var btnFav = document.getElementById("btnFav");
btnFav.addEventListener("click", () => {toggleFav(btnFav.dataset.id)});
var btnMostrar = document.getElementById("btnMostrar");
btnMostrar.addEventListener("click",mostrarFav);

// VARIABLES
const IMAGEN_DEFAULT = "movie_clipper.webp";
var favs = JSON.parse(localStorage.getItem("favoritos")) ?? [];
let page = 2;
let cargando = false;


/*--------------\
|    METODOS    |
\--------------*/
function verificarScroll(){
    if(cargando) return;

    let alturaScroll = window.innerHeight + window.scrollY;

    if(alturaScroll >= (document.body.offsetHeight - 100))
        cargarMas();
}

function peticionAjax(){
    if(buscador.value.length >= 3){
    catalogo.innerHTML = "";

    let filtroTipo = document.getElementById("tipo").value;
    fetch('https://www.omdbapi.com/?s=' + buscador.value + '&type=' + filtroTipo + '&apikey=ce25cd38')
        .then(response => response.json())
        .then(data => {
            console.log(data);
            maquetar(data);
        });
    }
    else
        catalogo.innerHTML = "";
}


function cargarMas(){
    if(cargando) return;
    cargando = true;
    var filtroTipo = document.getElementById("tipo").value;
    fetch('https://www.omdbapi.com/?s=' + buscador.value + '&type=' + filtroTipo + '&apikey=ce25cd38&page='+ page)
        .then(response => response.json())
        .then(data => {
            console.log(data);
            maquetar(data);
            page++;
        })
        .catch(err => {
            console.error("Error cargando más películas:", err);
        })
        .finally(() => {
            cargando = false;
        });
}

function maquetar(pelis){
    for(let pelicula of pelis.Search){
        let tarjeta = document.createElement("div");

        let poster = document.createElement("img");
        var tieneUrlValida = pelicula.Poster && pelicula.Poster !== "N/A";
        poster.src = tieneUrlValida ? pelicula.Poster : IMAGEN_DEFAULT;
        poster.alt = `Póster de ${pelicula.Title}`;
        poster.onerror = function () {
            this.onerror = null;
            this.src = IMAGEN_DEFAULT;
        };
        tarjeta.appendChild(poster);
        
        let titulo = document.createElement("h2");
        titulo.textContent = pelicula.Title;
        tarjeta.appendChild(titulo);
        
        let info = document.createElement("div");
        info.classList.add("info");

            let anio = document.createElement("h3");
            anio.textContent = pelicula.Year;
            info.appendChild(anio);

            let tipo = document.createElement("p");
            tipo.textContent = "Tipo: "+pelicula.Type;
            info.appendChild(tipo);

        tarjeta.appendChild(info);
        tarjeta.addEventListener("click", () => verDetalles(pelicula.imdbID));
            
        catalogo.appendChild(tarjeta);
    }
}

function verDetalles(imdbID){
    detallesPopUp.style.display = "flex";

    fetch(`https://www.omdbapi.com/?i=${encodeURIComponent(imdbID)}&plot=short&apikey=ce25cd38`)
        .then(response => response.json())
        .then(peli => {
            if (peli.Response !== "True") {
                detallesPopUp.innerHTML = `<p>No se pudieron cargar los detalles.</p>`;
                detallesPopUp.appendChild(btnCerrar);
                return;
            }

            const posterUrl = (peli.Poster && peli.Poster !== "N/A") ? peli.Poster : IMAGEN_DEFAULT;
            btnFav.dataset.id = imdbID;

            detallesPopUp.innerHTML = `
                <div class="tarjeta-detalle">
                    <img src="${posterUrl}" alt="Póster de ${peli.Title}">
                    <div class="detalle-datos">
                        <h2>${peli.Title}</h2>
                        <p><strong>Año:</strong> ${peli.Year}</p>
                        <p><strong>Director:</strong> ${peli.Director}</p>
                        <p><strong>Actores:</strong> ${peli.Actors}</p>
                        <p><strong>Sinópsis:</strong> ${peli.Plot}</p>
                        <p><strong>Metacritic Rating:</strong> ${peli.Metascore}</p>
                        <p><strong>IMDB Rating:</strong> ${peli.imdbRating}</p>
                    </div>
                </div>
            `;
            detallesPopUp.appendChild(btnFav);
            detallesPopUp.appendChild(btnCerrar);
        });
}


/*----------------\
|    FAVORITOS    |
\----------------*/
function toggleFav(imdbID){
    if(!favs.includes(imdbID)){
        favs.push(imdbID);
    }
    else{
        favs.splice(favs.indexOf(imdbID),1);
    }

    localStorage.setItem("favoritos", JSON.stringify(favs));
}

function mostrarFav(){
    let arrayFavs = JSON.parse(localStorage.getItem("favoritos"));
    buscador.value = "";
    catalogo.innerHTML = "";

    for(let fav of arrayFavs){
    fetch(`https://www.omdbapi.com/?i=${encodeURIComponent(fav)}&plot=short&apikey=ce25cd38`)
        .then(response => response.json())
        .then(data => {
                console.log(data);
                maquetarFavs(data);
            });
    }
}

function maquetarFavs(pelicula){
    let tarjeta = document.createElement("div");

    let poster = document.createElement("img");
    var tieneUrlValida = pelicula.Poster && pelicula.Poster !== "N/A";
    poster.src = tieneUrlValida ? pelicula.Poster : IMAGEN_DEFAULT;
    poster.alt = `Póster de ${pelicula.Title}`;
    poster.onerror = function () {
        this.onerror = null;
        this.src = IMAGEN_DEFAULT;
    };
    tarjeta.appendChild(poster);
    
    let titulo = document.createElement("h2");
    titulo.textContent = pelicula.Title;
    tarjeta.appendChild(titulo);
    
    let info = document.createElement("div");
    info.classList.add("info");

        let anio = document.createElement("h3");
        anio.textContent = pelicula.Year;
        info.appendChild(anio);

        let tipo = document.createElement("p");
        tipo.textContent = "Tipo: "+pelicula.Type;
        info.appendChild(tipo);

    tarjeta.appendChild(info);
    tarjeta.addEventListener("click", () => verDetalles(pelicula.imdbID));
        
    catalogo.appendChild(tarjeta);
}