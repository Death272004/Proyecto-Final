// Seleccionamos los elementos del DOM
const button = document.querySelector('.btn-buscar');
const input = document.querySelector('.input-text');
const pokemonInfo = document.getElementById('pokemon-info');
const modal = document.getElementById('pokemon-modal');
const btnFavoritos = document.querySelector('.btn-favoritos');
const btnHistorico = document.querySelector('.btn-historico');
const btnVs = document.querySelector('.btn-vs');
const selectTipoBusqueda = document.getElementById('tipo-busqueda');

// Elementos de la interfaz VS
const batallaVsContainer = document.querySelector('.batalla-vs-container');
const linea2 = document.querySelector('.linea2');
const inputPokemon1 = document.getElementById('input-pokemon1');
const inputPokemon2 = document.getElementById('input-pokemon2');
const btnBuscarVs = document.querySelectorAll('.btn-buscar-vs');
const btnBatalla = document.getElementById('btn-batalla');

// Capturamos el botón y el input
button.addEventListener('click', () => {
    const tipoBusqueda = selectTipoBusqueda.value;
    if (tipoBusqueda === 'pokemon') {
        buscarPokemon();
    } else if (tipoBusqueda === 'habilidad') {
        buscarPorHabilidad();
    }
});
btnFavoritos.addEventListener('click', mostrarFavoritos);
btnHistorico.addEventListener('click', mostrarHistorico);
btnVs.addEventListener('click', mostrarInterfazVs);

input.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') {
        const tipoBusqueda = selectTipoBusqueda.value;
        if (tipoBusqueda === 'pokemon') {
            buscarPokemon();
        } else if (tipoBusqueda === 'habilidad') {
            buscarPorHabilidad();
        }
    }
});

// Actualizar placeholder según tipo de búsqueda
selectTipoBusqueda.addEventListener('change', (e) => {
    if (e.target.value === 'pokemon') {
        input.placeholder = 'NOMBRE O ID...';
    } else {
        input.placeholder = 'NOMBRE DE HABILIDAD...';
    }
});

// Funciones para manejar favoritos
function obtenerFavoritos() {
    try {
        const favoritos = localStorage.getItem('favoritos');
        return favoritos ? JSON.parse(favoritos) : [];
    } catch (error) {
        console.log('Error al obtener favoritos:', error);
        return [];
    }
}

function guardarFavorito(pokemon, sprite) {
    try {
        let favoritos = obtenerFavoritos();
        // Verificar si ya está en favoritos
        if (!favoritos.find(fav => fav.id === pokemon.id)) {
            favoritos.push({
                id: pokemon.id,
                nombre: pokemon.name,
                sprite: sprite
            });
            localStorage.setItem('favoritos', JSON.stringify(favoritos));
            return true;
        }
        return false;
    } catch (error) {
        console.log('Error al guardar favorito:', error);
        return false;
    }
}

function eliminarFavorito(pokemonId) {
    try {
        let favoritos = obtenerFavoritos();
        favoritos = favoritos.filter(fav => fav.id !== pokemonId);
        localStorage.setItem('favoritos', JSON.stringify(favoritos));
        return true;
    } catch (error) {
        console.log('Error al eliminar favorito:', error);
        return false;
    }
}

function esFavorito(pokemonId) {
    const favoritos = obtenerFavoritos();
    return favoritos.some(fav => fav.id === pokemonId);
}

async function mostrarFavoritos() {
    const favoritos = obtenerFavoritos();
    
    if (favoritos.length === 0) {
        pokemonInfo.innerHTML = `
            <h2>Favoritos</h2>
            <p>No tienes pokémon favoritos aún.</p>
            <p>Busca un pokémon y agrégalo a favoritos con el botón ♥</p>
        `;
    } else {
        let favoritosHTML = '<h2>Mis Pokémon Favoritos</h2><div class="lista-favoritos">';
        
        // Obtener información completa de cada favorito para mostrar tipos
        for (let fav of favoritos) {
            // Intentar obtener del cache primero
            const datosCache = obtenerPokemonDeCache(fav.id);
            let tipos = '';
            
            if (datosCache) {
                // Obtener tipos del cache
                tipos = datosCache.pokemon.types.map(tipo => `<span class="tipo-badge">${tipo.type.name}</span>`).join('');
            } else {
                // Si no está en cache, solo mostrar sin tipos
                tipos = '';
            }
            
            favoritosHTML += `
                <div class="favorito-card">
                    <img src="${fav.sprite}" alt="${fav.nombre}" class="sprite-favorito-card">
                    <div class="favorito-info">
                        <div class="favorito-numero">#${fav.id} ${fav.nombre.toUpperCase()}</div>
                        <div class="favorito-tipos">${tipos}</div>
                    </div>
                    <button class="btn-corazon-favorito" data-id="${fav.id}">♥</button>
                </div>
            `;
        }
        
        favoritosHTML += '</div>';
        favoritosHTML += '<button class="btn-limpiar-favoritos" id="btn-limpiar-todo">🗑️ LIMPIAR TODO</button>';
        pokemonInfo.innerHTML = favoritosHTML;
        
        // Agregar event listeners a los botones de corazón
        document.querySelectorAll('.btn-corazon-favorito').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const pokemonId = parseInt(e.target.getAttribute('data-id'));
                eliminarFavorito(pokemonId);
                mostrarFavoritos();
            });
        });
        
        // Agregar event listener al botón de limpiar todo
        document.getElementById('btn-limpiar-todo').addEventListener('click', () => {
            if (confirm('¿Seguro que quieres eliminar TODOS los pokémon de favoritos?')) {
                localStorage.removeItem('favoritos');
                mostrarFavoritos();
            }
        });
    }
    
    modal.style.display = 'block';
}

// Función para mostrar el histórico de pokémon buscados
function mostrarHistorico() {
    const keys = Object.keys(localStorage);
    const pokemonCache = [];
    
    // Obtener todos los pokémon del caché
    for (let key of keys) {
        if (key.startsWith('pokemon_')) {
            try {
                const datos = JSON.parse(localStorage.getItem(key));
                pokemonCache.push({
                    id: datos.pokemon.id,
                    nombre: datos.pokemon.name,
                    sprite: datos.pokemon.sprites.front_default,
                    tipos: datos.pokemon.types,
                    timestamp: datos.timestamp || 0
                });
            } catch (error) {
                console.log('Error al leer pokémon del caché:', error);
            }
        }
    }
    
    // Ordenar por timestamp (más recientes primero)
    pokemonCache.sort((a, b) => b.timestamp - a.timestamp);
    
    if (pokemonCache.length === 0) {
        pokemonInfo.innerHTML = `
            <h2>Histórico</h2>
            <p>No hay pokémon en el histórico aún.</p>
            <p>Busca un pokémon y aparecerá aquí automáticamente.</p>
        `;
    } else {
        let historicoHTML = '<h2>Histórico de Búsquedas</h2>';
        historicoHTML += `<p class="total-resultados">Total: ${pokemonCache.length} pokémon</p>`;
        historicoHTML += '<div class="lista-favoritos">';
        
        for (let poke of pokemonCache) {
            // Obtener nombres de tipos
            const tipos = poke.tipos.map(tipo => `<span class="tipo-badge">${tipo.type.name}</span>`).join('');
            
            historicoHTML += `
                <div class="favorito-card historico-card" data-pokemon="${poke.nombre}">
                    <img src="${poke.sprite}" alt="${poke.nombre}" class="sprite-favorito-card">
                    <div class="favorito-info">
                        <div class="favorito-numero">#${poke.id} ${poke.nombre.toUpperCase()}</div>
                        <div class="favorito-tipos">${tipos}</div>
                    </div>
                    <button class="btn-ver-detalle" data-nombre="${poke.nombre}">👁️ VER</button>
                </div>
            `;
        }
        
        historicoHTML += '</div>';
        historicoHTML += '<button class="btn-limpiar-favoritos" id="btn-limpiar-historico">🗑️ LIMPIAR HISTÓRICO</button>';
        pokemonInfo.innerHTML = historicoHTML;
        
        // Agregar event listeners a los botones de ver
        document.querySelectorAll('.btn-ver-detalle').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const pokemonNombre = e.target.getAttribute('data-nombre');
                input.value = pokemonNombre;
                selectTipoBusqueda.value = 'pokemon';
                input.placeholder = 'NOMBRE O ID...';
                await buscarPokemon();
            });
        });
        
        // Agregar event listener a las cards para ver detalles
        document.querySelectorAll('.historico-card').forEach(card => {
            card.addEventListener('click', async (e) => {
                if (!e.target.classList.contains('btn-ver-detalle')) {
                    const pokemonNombre = card.getAttribute('data-pokemon');
                    input.value = pokemonNombre;
                    selectTipoBusqueda.value = 'pokemon';
                    input.placeholder = 'NOMBRE O ID...';
                    await buscarPokemon();
                }
            });
        });
        
        // Agregar event listener al botón de limpiar histórico
        document.getElementById('btn-limpiar-historico').addEventListener('click', () => {
            if (confirm('¿Seguro que quieres eliminar TODO el histórico de búsquedas?')) {
                // Eliminar solo las claves de pokémon del caché
                const keys = Object.keys(localStorage);
                for (let key of keys) {
                    if (key.startsWith('pokemon_')) {
                        localStorage.removeItem(key);
                    }
                }
                mostrarHistorico();
            }
        });
    }
    
    modal.style.display = 'block';
}

// Función para guardar pokemon en localStorage
function guardarPokemonEnCache(pokemon, speciesData, evolutionData) {
    try {
        const cacheKey = `pokemon_${pokemon.id}`;
        const datosCache = {
            pokemon: pokemon,
            speciesData: speciesData,
            evolutionData: evolutionData,
            timestamp: Date.now()
        };
        localStorage.setItem(cacheKey, JSON.stringify(datosCache));
    } catch (error) {
        console.log('Error al guardar en caché:', error);
    }
}

// Función para obtener pokemon desde localStorage
function obtenerPokemonDeCache(nombreOId) {
    try {
        // Primero intentamos buscar por todas las claves si es un nombre
        const keys = Object.keys(localStorage);
        for (let key of keys) {
            if (key.startsWith('pokemon_')) {
                const datos = JSON.parse(localStorage.getItem(key));
                if (datos.pokemon.name === nombreOId.toLowerCase() || datos.pokemon.id == nombreOId) {
                    return datos;
                }
            }
        }
        return null;
    } catch (error) {
        console.log('Error al leer desde caché:', error);
        return null;
    }
}

async function buscarPokemon() {
    const entrada = input.value.trim();
    const NombrePokemon = isNaN(entrada) ? entrada.toLowerCase() : parseInt(entrada, 10);

    if (!NombrePokemon) {
        alert('Por favor, ingresa el nombre de un Pokémon');
        return;
    }
    try {
        pokemonInfo.innerHTML = '<p>Buscando...</p>';
        modal.style.display = 'block';
        
        const datosCache = obtenerPokemonDeCache(NombrePokemon);
        
        if (datosCache) {
            await MostrarPokemon(datosCache.pokemon, datosCache.speciesData, datosCache.evolutionData, 'cache');
        } else {
            const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${NombrePokemon}`);
            
            if (!response.ok) {
                throw new Error('Pokémon no encontrado');
            }
            
            const pokemon = await response.json();
            const buscarEspecie = await fetch(pokemon.species.url);
            const speciesData = await buscarEspecie.json();
            const buscarEvoluciones = await fetch(speciesData.evolution_chain.url);
            const evolutionData = await buscarEvoluciones.json();
            
            guardarPokemonEnCache(pokemon, speciesData, evolutionData);
            await MostrarPokemon(pokemon, speciesData, evolutionData, 'api');
        }
        
    } catch (error) {
        pokemonInfo.innerHTML = `
            <h2>Error</h2>
            <p>No se pudo encontrar el Pokémon "${NombrePokemon}"</p>
            <p>Por favor, verifica el nombre o Numero e intenta nuevamente.</p>
        `;
    }
}

async function getSpanishName(url) {
    try {
        const respuesta = await fetch(url);
        const datos = await respuesta.json();
        const traducion = datos.names.find(nombre => nombre.language.name === 'es');
        return traducion ? traducion.name : datos.name;
    } catch {
        return null;
    }
}

async function MostrarPokemon(pokemon, speciesData, evolutionData, fuente = 'api') {
    // Obtenemos el nombre en español del Pokémon desde speciesData
    const nombreEspanol = speciesData.names.find(n => n.language.name === 'es')?.name || pokemon.name;
    
    // Obtenemos los nombres en español de los tipos usando getSpanishName
    let tiposPromesas = pokemon.types.map(async (tipo) => {
        const nombreEsp = await getSpanishName(tipo.type.url);
        return nombreEsp || tipo.type.name;
    });
    let tipos = (await Promise.all(tiposPromesas)).join(', ');
    
    // Obtenemos nombres en español de las habilidades usando getSpanishName
    let habilidadesPromesas = pokemon.abilities.map(async (habilidad) => {
        const nombreEsp = await getSpanishName(habilidad.ability.url);
        const nombreHabilidad = nombreEsp || habilidad.ability.name;
        const esOculta = habilidad.is_hidden;
        return `<span class="habilidad-badge ${esOculta ? 'habilidad-oculta' : ''}">${nombreHabilidad}${esOculta ? ' (Oculta)' : ''}</span>`;
    });
    let habilidades = (await Promise.all(habilidadesPromesas)).join('');
    
    // Obtenemos nombres en español de las estadísticas usando getSpanishName con barras de progreso
    let estadisticasPromesas = pokemon.stats.map(async (stat) => {
        const nombreEsp = await getSpanishName(stat.stat.url);
        const porcentaje = Math.min((stat.base_stat / 255) * 100, 100); // Máximo stat es ~255
        return `
            <div class="stat-row">
                <div class="stat-nombre">${(nombreEsp || stat.stat.name).toUpperCase()}:</div>
                <div class="stat-barra-container">
                    <div class="stat-barra" style="width: ${porcentaje}%"></div>
                </div>
                <div class="stat-valor">${stat.base_stat}</div>
            </div>`;
    });
    let estadisticas = (await Promise.all(estadisticasPromesas)).join('');
    
    // Función recursiva para obtener todas las evoluciones (incluyendo ramificaciones)
    function obtenerTodasLasEvoluciones(chain) {
        let evoluciones = [];
        
        function recorrer(nodo) {
            evoluciones.push(nodo.species.name);
            // Recorrer TODAS las evoluciones posibles (para Eevee y otros con múltiples evoluciones)
            if (nodo.evolves_to && nodo.evolves_to.length > 0) {
                nodo.evolves_to.forEach(evo => recorrer(evo));
            }
        }
        
        recorrer(chain);
        
        // CASO ESPECIAL PARA ROCKRUFF: Agregar manualmente todas las formas de Lycanroc
        // La PokeAPI tiene un bug donde solo muestra lycanroc-midday en la cadena evolutiva
        if (evoluciones.includes('rockruff')) {
            // Verificar si ya tiene alguna forma de Lycanroc
            const tieneLycanroc = evoluciones.some(e => e.includes('lycanroc'));
            if (tieneLycanroc) {
                // Asegurar que están todas las formas
                if (!evoluciones.includes('lycanroc-midday')) {
                    evoluciones.push('lycanroc-midday');
                }
                if (!evoluciones.includes('lycanroc-midnight')) {
                    evoluciones.push('lycanroc-midnight');
                }
                if (!evoluciones.includes('lycanroc-dusk')) {
                    evoluciones.push('lycanroc-dusk');
                }
            }
        }
        
        return evoluciones;
    }
    
    let evoluciones = obtenerTodasLasEvoluciones(evolutionData.chain);
    
    // Obtenemos los sprites de cada pokémon de la cadena evolutiva
    let spritesPromesas = evoluciones.map(async (evoNombre) => {
        try {
            const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${evoNombre}`);
            const data = await response.json();
            return {
                nombre: evoNombre,
                sprite: data.sprites.front_default,
                id: data.id
            };
        } catch (error) {
            return {
                nombre: evoNombre,
                sprite: null,
                id: null
            };
        }
    });
    
    let evolucionesConSprites = await Promise.all(spritesPromesas);
    
    // Función para encontrar dónde ocurre la ramificación
    function encontrarNodoDeRamificacion(chain, nivel = 0) {
        if (chain.evolves_to.length > 1) {
            return { nodo: chain, nivel: nivel };
        }
        if (chain.evolves_to.length === 1) {
            return encontrarNodoDeRamificacion(chain.evolves_to[0], nivel + 1);
        }
        return null;
    }
    
    // Verificar si hay ramificaciones
    function tieneRamificacionesMultiples(chain) {
        if (chain.evolves_to.length > 1) return true;
        for (let evo of chain.evolves_to) {
            if (tieneRamificacionesMultiples(evo)) return true;
        }
        return false;
    }
    
    // Detectar si es Rockruff (caso especial con formas de Lycanroc)
    const esRockruff = evoluciones.includes('rockruff') && evoluciones.some(e => e.includes('lycanroc'));
    
    const esRamificado = tieneRamificacionesMultiples(evolutionData.chain) || esRockruff;
    const nodoRamificacion = esRamificado ? encontrarNodoDeRamificacion(evolutionData.chain) : null;
    
    // Construimos el HTML de evoluciones
    let evolucionesHTML = '';
    
    if (evolucionesConSprites.length === 1) {
        // Si solo hay un pokémon (no tiene evoluciones)
        evolucionesHTML = '<p>Este Pokémon no tiene evoluciones.</p>';
    } else if (esRockruff) {
        // CASO ESPECIAL ROCKRUFF: Mostrar Rockruff → Grid con las 3 formas
        const rockruffData = evolucionesConSprites.find(e => e.nombre === 'rockruff');
        // Filtrar solo las formas válidas de Lycanroc (con sufijo y que tengan sprite)
        const formasLycanroc = evolucionesConSprites.filter(e => 
            e.nombre.includes('lycanroc-') && e.sprite !== null
        );
        
        evolucionesHTML += '<div class="linea-pre-ramificacion">';
        
        // Mostrar Rockruff
        if (rockruffData) {
            const esActual = rockruffData.nombre === pokemon.name;
            evolucionesHTML += `
                <div class="card-evolucion-lineal ${esActual ? 'evolucion-actual' : ''}" data-pokemon="${rockruffData.nombre}">
                    ${rockruffData.sprite ? `<img src="${rockruffData.sprite}" alt="${rockruffData.nombre}" class="sprite-evolucion-lineal">` : ''}
                    <div class="nombre-evolucion-lineal">${rockruffData.nombre.toUpperCase()}</div>
                </div>`;
            evolucionesHTML += '<span class="flecha-evolucion">→</span>';
        }
        
        evolucionesHTML += '</div>';
        
        // Mostrar grid solo con las 3 formas de Lycanroc (sin cuadro genérico)
        evolucionesHTML += '<div class="grid-evoluciones">';
        
        // Agregar las 3 formas con sprites
        formasLycanroc.forEach(evoData => {
            const esActual = evoData.nombre === pokemon.name;
            evolucionesHTML += `
                <div class="card-evolucion ${esActual ? 'evolucion-actual' : ''}" data-pokemon="${evoData.nombre}">
                    ${evoData.sprite ? `<img src="${evoData.sprite}" alt="${evoData.nombre}" class="sprite-evolucion-card">` : ''}
                    <div class="nombre-evolucion">${evoData.nombre.toUpperCase()}</div>
                </div>`;
        });
        evolucionesHTML += '</div>';
    } else if (esRamificado && nodoRamificacion) {
        // CASO RAMIFICADO: Mostrar línea hasta el punto de ramificación + grid
        
        // Obtener la cadena lineal hasta el punto de ramificación
        const cadenaLineal = [];
        let nodoActual = evolutionData.chain;
        for (let i = 0; i <= nodoRamificacion.nivel; i++) {
            cadenaLineal.push(nodoActual.species.name);
            if (nodoActual.evolves_to.length > 0 && i < nodoRamificacion.nivel) {
                nodoActual = nodoActual.evolves_to[0];
            }
        }
        
        // Obtener las ramificaciones
        const ramificaciones = nodoRamificacion.nodo.evolves_to.map(evo => evo.species.name);
        
        // Mostrar la línea hasta el punto de ramificación
        evolucionesHTML += '<div class="linea-pre-ramificacion">';
        cadenaLineal.forEach((nombrePoke, index) => {
            const evoData = evolucionesConSprites.find(e => e.nombre === nombrePoke);
            if (evoData) {
                const esActual = evoData.nombre === pokemon.name;
                evolucionesHTML += `
                    <div class="card-evolucion-lineal ${esActual ? 'evolucion-actual' : ''}" data-pokemon="${evoData.nombre}">
                        ${evoData.sprite ? `<img src="${evoData.sprite}" alt="${evoData.nombre}" class="sprite-evolucion-lineal">` : ''}
                        <div class="nombre-evolucion-lineal">${evoData.nombre.toUpperCase()}</div>
                    </div>`;
                
                if (index < cadenaLineal.length - 1) {
                    evolucionesHTML += '<span class="flecha-evolucion">→</span>';
                }
            }
        });
        evolucionesHTML += '<span class="flecha-evolucion">→</span>';
        evolucionesHTML += '</div>';
        
        // Mostrar las ramificaciones en grid
        evolucionesHTML += '<div class="grid-evoluciones">';
        ramificaciones.forEach(nombreRama => {
            const evoData = evolucionesConSprites.find(e => e.nombre === nombreRama);
            if (evoData) {
                const esActual = evoData.nombre === pokemon.name;
                evolucionesHTML += `
                    <div class="card-evolucion ${esActual ? 'evolucion-actual' : ''}" data-pokemon="${evoData.nombre}">
                        ${evoData.sprite ? `<img src="${evoData.sprite}" alt="${evoData.nombre}" class="sprite-evolucion-card">` : ''}
                        <div class="nombre-evolucion">${evoData.nombre.toUpperCase()}</div>
                    </div>`;
            }
        });
        evolucionesHTML += '</div>';
    } else {
        // CASO LINEAL (Deerling, Charmander): Línea horizontal con flechas
        evolucionesHTML += '<div class="evoluciones-lineales">';
        evolucionesConSprites.forEach((evo, index) => {
            const esActual = evo.nombre === pokemon.name;
            evolucionesHTML += `
                <div class="card-evolucion-lineal ${esActual ? 'evolucion-actual' : ''}" data-pokemon="${evo.nombre}">
                    ${evo.sprite ? `<img src="${evo.sprite}" alt="${evo.nombre}" class="sprite-evolucion-lineal">` : ''}
                    <div class="nombre-evolucion-lineal">${evo.nombre.toUpperCase()}</div>
                </div>`;
            
            if (index < evolucionesConSprites.length - 1) {
                evolucionesHTML += '<span class="flecha-evolucion">→</span>';
            }
        });
        evolucionesHTML += '</div>';
    }
    
    // Agregamos todos los sprites disponibles (mostramos el primer sprite que es front_default)
    const sprite = pokemon.sprites.front_default || pokemon.sprites.other['official-artwork'].front_default;
    
    // Verificamos si está en favoritos
    const estaEnFavoritos = esFavorito(pokemon.id);
    
    // Mostramos la información en el modal
    pokemonInfo.innerHTML = `
        <span class="indicador-label">POKEMON_DATA</span>
        <span class="indicador-badge ${fuente === 'cache' ? 'desde-cache' : 'desde-api'}">
            ${fuente === 'cache' ? 'DESDE CACHE' : 'DESDE API'}
        </span>
        <h2>${nombreEspanol} (N° ${pokemon.id})</h2>
        <img src="${sprite}" alt="${nombreEspanol}" class="sprite-pokemon-principal">
        <button class="btn-favorito ${estaEnFavoritos ? 'favorito-activo' : ''}" id="btn-toggle-favorito">
            ${estaEnFavoritos ? '♥' : '♡'}
        </button>
        <div class="seccion-info">
            <h3>HABILIDADES</h3>
            <div class="habilidades-container">${habilidades}</div>
        </div>
        <div class="seccion-info">
            <h3>HP:</h3>
            ${estadisticas}
        </div>
        <div class="seccion-info">
            <h3>CADENA DE EVOLUCIÓN</h3>
            ${evolucionesHTML}
        </div>
    `;
    
    // Agregar evento al botón de favorito
    document.getElementById('btn-toggle-favorito').addEventListener('click', () => {
        if (esFavorito(pokemon.id)) {
            eliminarFavorito(pokemon.id);
            alert(`${nombreEspanol} eliminado de favoritos`);
        } else {
            guardarFavorito(pokemon, sprite);
            alert(`${nombreEspanol} agregado a favoritos!`);
        }
        // Refrescar la visualización
        MostrarPokemon(pokemon, speciesData, evolutionData, fuente);
    });
    
    // Función para manejar el click en las cards de evolución
    const manejarClickEvolucion = async (pokemonNombre) => {
        try {
            // Mostrar mensaje de carga
            pokemonInfo.innerHTML = '<p>Cargando evolución...</p>';
            
            // Verificar si está en caché
            const datosCache = obtenerPokemonDeCache(pokemonNombre);
            
            if (datosCache) {
                // Actualizar el timestamp aunque esté en caché para reflejar que fue visto recientemente
                guardarPokemonEnCache(datosCache.pokemon, datosCache.speciesData, datosCache.evolutionData);
                await MostrarPokemon(datosCache.pokemon, datosCache.speciesData, datosCache.evolutionData, 'cache');
            } else {
                // Consultar la API
                const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemonNombre}`);
                if (!response.ok) throw new Error('Pokémon no encontrado');
                
                const pokemonData = await response.json();
                const buscarEspecie = await fetch(pokemonData.species.url);
                const speciesData = await buscarEspecie.json();
                const buscarEvoluciones = await fetch(speciesData.evolution_chain.url);
                const evolutionData = await buscarEvoluciones.json();
                
                // Guardar en caché con timestamp actual
                guardarPokemonEnCache(pokemonData, speciesData, evolutionData);
                await MostrarPokemon(pokemonData, speciesData, evolutionData, 'api');
            }
            
            // Actualizar el input con el nombre
            input.value = pokemonNombre;
        } catch (error) {
            pokemonInfo.innerHTML = `
                <h2>Error</h2>
                <p>No se pudo cargar la información de ${pokemonNombre}</p>
            `;
        }
    };
    
    // Agregamos event listeners a la forma base
    document.querySelectorAll('.card-forma-base').forEach(card => {
        if (!card.classList.contains('evolucion-actual')) {
            card.addEventListener('click', (e) => {
                e.preventDefault();
                const pokemonNombre = card.getAttribute('data-pokemon');
                manejarClickEvolucion(pokemonNombre);
            });
        }
    });
    
    // Agregamos event listeners a las cards de evolución en grid
    document.querySelectorAll('.card-evolucion').forEach(card => {
        if (!card.classList.contains('evolucion-actual')) {
            card.addEventListener('click', (e) => {
                e.preventDefault();
                const pokemonNombre = card.getAttribute('data-pokemon');
                manejarClickEvolucion(pokemonNombre);
            });
        }
    });
    
    // Agregamos event listeners a las cards de evolución lineal
    document.querySelectorAll('.card-evolucion-lineal').forEach(card => {
        if (!card.classList.contains('evolucion-actual')) {
            card.addEventListener('click', (e) => {
                e.preventDefault();
                const pokemonNombre = card.getAttribute('data-pokemon');
                manejarClickEvolucion(pokemonNombre);
            });
        }
    });
}

// Función para buscar pokémon por habilidad
async function buscarPorHabilidad() {
    const entrada = input.value.trim().toLowerCase();

    if (!entrada) {
        alert('Por favor, ingresa el nombre de una habilidad');
        return;
    }

    try {
        pokemonInfo.innerHTML = '<p>Buscando pokémon con esta habilidad...</p>';
        modal.style.display = 'block';

        // Consultar la API de habilidades
        const response = await fetch(`https://pokeapi.co/api/v2/ability/${entrada}`);
        
        if (!response.ok) {
            throw new Error('Habilidad no encontrada');
        }
        
        const abilityData = await response.json();
        
        // Obtener nombre en español de la habilidad
        const nombreHabilidadEsp = await getSpanishName(abilityData.url) || abilityData.name;
        
        // Obtener lista de pokémon que tienen esta habilidad
        const pokemonList = abilityData.pokemon;
        
        if (pokemonList.length === 0) {
            pokemonInfo.innerHTML = `
                <h2>Sin resultados</h2>
                <p>No se encontraron pokémon con la habilidad "${nombreHabilidadEsp}"</p>
            `;
            return;
        }
        
        // Mostrar resultados en grid
        let resultadosHTML = `
            <h2>Pokémon con la habilidad: ${nombreHabilidadEsp}</h2>
            <p class="total-resultados">Total: ${pokemonList.length} pokémon</p>
            <div class="grid-habilidades">
        `;
        
        // Obtener sprites de cada pokémon (limitamos a los primeros 150 para no saturar)
        const limitePokemon = Math.min(pokemonList.length, 150);
        
        for (let i = 0; i < limitePokemon; i++) {
            const poke = pokemonList[i].pokemon;
            try {
                // Extraer ID del URL
                const idMatch = poke.url.match(/\/pokemon\/(\d+)\//);
                const pokemonId = idMatch ? idMatch[1] : null;
                
                // Intentar obtener del caché primero
                let datosCache = obtenerPokemonDeCache(poke.name);
                let sprite = null;
                
                if (datosCache) {
                    sprite = datosCache.pokemon.sprites.front_default;
                } else if (pokemonId) {
                    // Si no está en caché, usar el ID para construir la URL del sprite
                    sprite = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemonId}.png`;
                }
                
                if (sprite) {
                    resultadosHTML += `
                        <div class="pokemon-card-habilidad" data-pokemon="${poke.name}">
                            <img src="${sprite}" alt="${poke.name}" class="sprite-habilidad">
                            <p class="nombre-pokemon-habilidad">${poke.name}</p>
                            <p class="id-pokemon-habilidad">#${pokemonId || '???'}</p>
                        </div>
                    `;
                }
            } catch (error) {
                console.log(`Error al cargar ${poke.name}:`, error);
            }
        }
        
        if (pokemonList.length > 150) {
            resultadosHTML += `
                <div class="pokemon-card-habilidad mensaje-limite">
                    <p>... y ${pokemonList.length - 150} más</p>
                </div>
            `;
        }
        
        resultadosHTML += '</div>';
        pokemonInfo.innerHTML = resultadosHTML;
        
        // Agregar event listeners a las cards
        document.querySelectorAll('.pokemon-card-habilidad[data-pokemon]').forEach(card => {
            card.addEventListener('click', async (e) => {
                const pokemonNombre = e.currentTarget.getAttribute('data-pokemon');
                input.value = pokemonNombre;
                selectTipoBusqueda.value = 'pokemon';
                input.placeholder = 'NOMBRE O ID...';
                await buscarPokemon();
            });
        });
        
    } catch (error) {
        pokemonInfo.innerHTML = `
            <h2>Error</h2>
            <p>No se pudo encontrar la habilidad "${entrada}"</p>
            <p>Por favor, verifica el nombre e intenta nuevamente.</p>
            <p class="ayuda-habilidades">Ejemplos: overgrow, blaze, torrent, chlorophyll, speed-boost</p>
        `;
    }
}

// ===== FUNCIONES PARA LA INTERFAZ VS =====
function mostrarInterfazVs() {
    // Cambiar título principal
    const tituloPrincipal = document.getElementById('titulo-principal');
    if (tituloPrincipal) {
        tituloPrincipal.textContent = '⚔️ POKEMON VS ⚔️';
    }
    
    // Ocultar interfaz normal y mostrar interfaz VS
    linea2.style.display = 'none';
    modal.style.display = 'none';
    batallaVsContainer.style.display = 'flex';
    
    // Limpiar resultados anteriores
    const pokemon1Card = document.getElementById('pokemon1-card');
    const pokemon2Card = document.getElementById('pokemon2-card');
    
    pokemon1Card.innerHTML = `<span class="interrogacion">?</span>`;
    pokemon1Card.dataset.statsTotal = '';
    pokemon1Card.style.backgroundColor = '#ffffff';
    
    pokemon2Card.innerHTML = `<span class="interrogacion">?</span>`;
    pokemon2Card.dataset.statsTotal = '';
    pokemon2Card.style.backgroundColor = '#ffffff';
    
    // Limpiar inputs
    inputPokemon1.value = '';
    inputPokemon2.value = '';
    
    // Deshabilitar botón de batalla
    if (btnBatalla) {
        btnBatalla.disabled = true;
    }
}

// Agregar event listeners para los botones de búsqueda VS
btnBuscarVs.forEach(btn => {
    btn.addEventListener('click', async (e) => {
        const player = e.currentTarget.getAttribute('data-player');
        const inputElement = player === '1' ? inputPokemon1 : inputPokemon2;
        const cardElement = document.getElementById(`pokemon${player}-card`);
        
        await buscarPokemonVs(inputElement.value.toLowerCase().trim(), cardElement);
    });
});

// Event listeners para Enter en los inputs VS
inputPokemon1.addEventListener('keyup', async (e) => {
    if (e.key === 'Enter') {
        const cardElement = document.getElementById('pokemon1-card');
        await buscarPokemonVs(inputPokemon1.value.toLowerCase().trim(), cardElement);
    }
});

inputPokemon2.addEventListener('keyup', async (e) => {
    if (e.key === 'Enter') {
        const cardElement = document.getElementById('pokemon2-card');
        await buscarPokemonVs(inputPokemon2.value.toLowerCase().trim(), cardElement);
    }
});

async function buscarPokemonVs(entrada, cardElement) {
    if (!entrada) {
        cardElement.innerHTML = `
            <span class="interrogacion">?</span>
        `;
        verificarHabilitarBotonBatalla();
        return;
    }
    
    try {
        let pokemon = obtenerPokemonDeCache(entrada);
        const enCache = !!pokemon;
        
        if (!pokemon) {
            const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${entrada}`);
            if (!response.ok) throw new Error('Pokémon no encontrado');
            pokemon = await response.json();
        }
        
        // Calcular estadísticas totales para la batalla
        const statsTotal = pokemon.stats.reduce((sum, stat) => sum + stat.base_stat, 0);
        cardElement.dataset.statsTotal = statsTotal;
        
        const tiposBadges = pokemon.types.map(type => 
            `<span class="tipo-badge">${type.type.name}</span>`
        ).join('');
        
        // Verificar si está en favoritos
        const favoritos = obtenerFavoritos();
        const esFavorito = favoritos.includes(pokemon.id.toString());
        
        // Guardar datos completos del Pokémon
        cardElement.dataset.pokemonData = JSON.stringify(pokemon);
        
        // Mostrar información del Pokémon en la card
        cardElement.innerHTML = `
            ${enCache ? '<div class="badge-cache">CACHÉ</div>' : '<span class="indicador-badge desde-api">DESDE API</span>'}
            <img src="${pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default}" 
                 alt="${pokemon.name}" 
                 class="pokemon-batalla-img">
            <div class="pokemon-batalla-info">
                <div class="pokemon-batalla-numero">#${pokemon.id}</div>
                <div class="pokemon-batalla-nombre">${pokemon.name}</div>
                <div class="pokemon-tipos">
                    ${tiposBadges}
                </div>
            </div>
            <button class="btn-favorito-batalla ${esFavorito ? 'favorito' : ''}" data-pokemon-id="${pokemon.id}">
                ${esFavorito ? '♥' : '♡'}
            </button>
        `;
        
        // Agregar event listener al botón de favorito
        const btnFav = cardElement.querySelector('.btn-favorito-batalla');
        btnFav.addEventListener('click', (e) => {
            e.stopPropagation();
            const pokemonId = parseInt(btnFav.getAttribute('data-pokemon-id'));
            const esFav = btnFav.classList.contains('favorito');
            
            if (esFav) {
                // Eliminar de favoritos
                eliminarFavorito(pokemonId);
                btnFav.classList.remove('favorito');
                btnFav.textContent = '♡';
            } else {
                // Agregar a favoritos
                const sprite = pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default;
                guardarFavorito(pokemon, sprite);
                btnFav.classList.add('favorito');
                btnFav.textContent = '♥';
            }
        });
        
        verificarHabilitarBotonBatalla();
        
    } catch (error) {
        cardElement.innerHTML = `
            <span class="interrogacion">?</span>
            <p style="color: red; font-size: 0.8rem; margin: 10px 0;">No encontrado</p>
        `;
        cardElement.dataset.statsTotal = '';
        verificarHabilitarBotonBatalla();
    }
}

// Función para verificar y habilitar el botón de batalla
function verificarHabilitarBotonBatalla() {
    const pokemon1Card = document.getElementById('pokemon1-card');
    const pokemon2Card = document.getElementById('pokemon2-card');
    
    const pokemon1Loaded = pokemon1Card.dataset.statsTotal && pokemon1Card.dataset.statsTotal !== '';
    const pokemon2Loaded = pokemon2Card.dataset.statsTotal && pokemon2Card.dataset.statsTotal !== '';
    
    if (btnBatalla) {
        btnBatalla.disabled = !(pokemon1Loaded && pokemon2Loaded);
    }
}

// Función para volver a la interfaz normal desde VS
function volverAInterfazNormal() {
    // Restaurar título principal
    const tituloPrincipal = document.getElementById('titulo-principal');
    if (tituloPrincipal) {
        tituloPrincipal.textContent = 'POKEMON FINDER';
    }
    
    linea2.style.display = 'flex';
    batallaVsContainer.style.display = 'none';
}

// Agregar funcionalidad al botón BUSCAR para volver a la interfaz normal
document.querySelector('.btn-buscard').addEventListener('click', volverAInterfazNormal);

// Tabla de efectividad de tipos
const tipoEfectividad = {
    normal: { fighting: 2, ghost: 0 },
    fighting: { flying: 2, rock: 0.5, bug: 0.5, psychic: 2, dark: 0.5, fairy: 2 },
    flying: { fighting: 0.5, bug: 0.5, grass: 0.5, rock: 2, electric: 2, ice: 2 },
    poison: { fighting: 0.5, poison: 0.5, ground: 2, psychic: 2, bug: 0.5, grass: 0.5, fairy: 0.5 },
    ground: { poison: 0.5, rock: 0.5, water: 2, grass: 2, ice: 2 },
    rock: { normal: 0.5, flying: 0.5, poison: 0.5, fire: 0.5, fighting: 2, ground: 2, steel: 2, water: 2, grass: 2 },
    bug: { fighting: 0.5, flying: 2, ground: 0.5, rock: 2, fire: 2, grass: 0.5 },
    ghost: { normal: 0, fighting: 0, poison: 0.5, bug: 0.5, ghost: 2, dark: 2 },
    steel: { normal: 0.5, flying: 0.5, poison: 0, rock: 0.5, bug: 0.5, steel: 0.5, grass: 0.5, psychic: 0.5, ice: 0.5, dragon: 0.5, fairy: 0.5, fighting: 2, ground: 2, fire: 2 },
    fire: { bug: 0.5, steel: 0.5, fire: 0.5, grass: 0.5, ice: 0.5, fairy: 0.5, ground: 2, rock: 2, water: 2 },
    water: { steel: 0.5, fire: 0.5, water: 0.5, ice: 0.5, grass: 2, electric: 2 },
    grass: { flying: 2, poison: 2, ground: 0.5, bug: 2, fire: 2, grass: 0.5, water: 0.5, electric: 0.5, ice: 2 },
    electric: { flying: 0.5, steel: 0.5, electric: 0.5, ground: 2 },
    psychic: { fighting: 0.5, psychic: 0.5, bug: 2, ghost: 2, dark: 2 },
    ice: { ice: 0.5, fighting: 2, rock: 2, steel: 2, fire: 2 },
    dragon: { fire: 0.5, water: 0.5, grass: 0.5, electric: 0.5, ice: 2, dragon: 2, fairy: 2 },
    dark: { fighting: 2, psychic: 0, ghost: 0.5, dark: 0.5, bug: 2, fairy: 2 },
    fairy: { fighting: 0.5, bug: 0.5, dragon: 0, dark: 0.5, poison: 2, steel: 2 }
};

// Calcular multiplicador de efectividad
function calcularEfectividad(tiposAtacante, tiposDefensor) {
    let multiplicador = 1;
    let detalles = [];
    
    tiposAtacante.forEach(tipoAtk => {
        tiposDefensor.forEach(tipoDef => {
            const efectividad = tipoEfectividad[tipoDef.toLowerCase()];
            if (efectividad && efectividad[tipoAtk.toLowerCase()] !== undefined) {
                const valor = efectividad[tipoAtk.toLowerCase()];
                multiplicador *= valor;
                if (valor !== 1) {
                    detalles.push({
                        tipo: tipoAtk,
                        multiplicador: valor,
                        esEfectivo: valor > 1,
                        contraDefensa: tipoDef
                    });
                }
            }
        });
    });
    
    return { multiplicador, detalles };
}

// Mostrar pantalla de resultados de batalla
function mostrarResultadosBatalla(pokemon1Data, pokemon2Data) {
    const batallaContainer = document.querySelector('.batalla-vs-container');
    const resultadosDiv = document.getElementById('resultados-batalla');
    
    // Ocultar interfaz VS y mostrar resultados
    batallaContainer.style.display = 'none';
    resultadosDiv.style.display = 'block';
    
    // Obtener tipos
    const tipos1 = pokemon1Data.types.map(t => t.type.name);
    const tipos2 = pokemon2Data.types.map(t => t.type.name);
    
    // Calcular efectividad
    const efectividad1vs2 = calcularEfectividad(tipos1, tipos2);
    const efectividad2vs1 = calcularEfectividad(tipos2, tipos1);
    
    // Calcular stats totales
    const statsBase1 = pokemon1Data.stats.reduce((sum, stat) => sum + stat.base_stat, 0);
    const statsBase2 = pokemon2Data.stats.reduce((sum, stat) => sum + stat.base_stat, 0);
    
    // Aplicar multiplicador de tipo
    const puntaje1 = statsBase1 * efectividad1vs2.multiplicador;
    const puntaje2 = statsBase2 * efectividad2vs1.multiplicador;
    
    // Determinar ganador
    let ganador = null;
    if (puntaje1 > puntaje2) ganador = 1;
    else if (puntaje2 > puntaje1) ganador = 2;
    
    // Renderizar tarjetas de resultados
    const card1 = document.getElementById('resultado-pokemon1');
    const card2 = document.getElementById('resultado-pokemon2');
    
    card1.className = `resultado-card ${ganador === 1 ? 'ganador' : ganador === 2 ? 'perdedor' : 'empate'}`;
    card2.className = `resultado-card ${ganador === 2 ? 'ganador' : ganador === 1 ? 'perdedor' : 'empate'}`;
    
    card1.innerHTML = `
        ${ganador === 1 ? '<div class="badge-ganador">🏆 GANADOR</div>' : ''}
        <img src="${pokemon1Data.sprites.front_default}" alt="${pokemon1Data.name}" class="resultado-pokemon-img">
        <div class="resultado-pokemon-nombre">${pokemon1Data.name.toUpperCase()}</div>
        <div class="resultado-pokemon-tipos">
            ${tipos1.map(tipo => `<span class="tipo-badge">${tipo}</span>`).join('')}
        </div>
        <div class="resultado-pokemon-stats">${puntaje1.toFixed(1)} pts</div>
    `;
    
    card2.innerHTML = `
        ${ganador === 2 ? '<div class="badge-ganador">🏆 GANADOR</div>' : ''}
        <img src="${pokemon2Data.sprites.front_default}" alt="${pokemon2Data.name}" class="resultado-pokemon-img">
        <div class="resultado-pokemon-nombre">${pokemon2Data.name.toUpperCase()}</div>
        <div class="resultado-pokemon-tipos">
            ${tipos2.map(tipo => `<span class="tipo-badge">${tipo}</span>`).join('')}
        </div>
        <div class="resultado-pokemon-stats">${puntaje2.toFixed(1)} pts</div>
    `;
    
    // Renderizar ventajas de tipo
    const ventajasDiv = document.getElementById('ventajas-tipo-contenido');
    let ventajasHTML = '';
    
    if (efectividad1vs2.multiplicador !== 1) {
        const esEfectivo = efectividad1vs2.multiplicador > 1;
        ventajasHTML += `
            <div class="ventaja-item ${esEfectivo ? 'ventaja' : 'desventaja'}">
                <strong>${pokemon1Data.name}</strong> vs <strong>${pokemon2Data.name}</strong>: 
                <span class="ventaja-multiplicador">x${efectividad1vs2.multiplicador.toFixed(2)}</span>
                <div class="ventaja-descripcion">${tipos1.join(', ')} es ${esEfectivo ? 'súper efectivo' : 'poco efectivo'} contra ${tipos2.join(', ')}</div>
            </div>
        `;
    }
    
    if (efectividad2vs1.multiplicador !== 1) {
        const esEfectivo = efectividad2vs1.multiplicador > 1;
        ventajasHTML += `
            <div class="ventaja-item ${esEfectivo ? 'ventaja' : 'desventaja'}">
                <strong>${pokemon2Data.name}</strong> vs <strong>${pokemon1Data.name}</strong>: 
                <span class="ventaja-multiplicador">x${efectividad2vs1.multiplicador.toFixed(2)}</span>
                <div class="ventaja-descripcion">${tipos2.join(', ')} es ${esEfectivo ? 'súper efectivo' : 'poco efectivo'} contra ${tipos1.join(', ')}</div>
            </div>
        `;
    }
    
    if (!ventajasHTML) {
        ventajasHTML = '<div class="ventaja-item">No hay ventajas de tipo en esta batalla</div>';
    }
    
    ventajasDiv.innerHTML = ventajasHTML;
    
    // Renderizar comparación de stats
    const statsDiv = document.getElementById('comparacion-stats-contenido');
    const statsNames = ['HP', 'ATK', 'DEF', 'SP.ATK', 'SP.DEF', 'SPD'];
    let statsHTML = '';
    
    pokemon1Data.stats.forEach((stat, index) => {
        const valor1 = stat.base_stat;
        const valor2 = pokemon2Data.stats[index].base_stat;
        const maxValor = Math.max(valor1, valor2);
        const porcentaje1 = (valor1 / maxValor) * 50;
        const porcentaje2 = (valor2 / maxValor) * 50;
        
        statsHTML += `
            <div class="stat-comparacion">
                <div class="stat-valor-izq">${valor1}</div>
                <div class="stat-barra-comparacion">
                    <div class="stat-barra-izq" style="width: ${porcentaje1}%"></div>
                    <div class="stat-barra-der" style="width: ${porcentaje2}%; margin-left: auto;"></div>
                    <div class="stat-nombre-centro">${statsNames[index]}</div>
                </div>
                <div class="stat-valor-der">${valor2}</div>
            </div>
        `;
    });
    
    statsDiv.innerHTML = statsHTML;
    
    // Renderizar cálculo de puntaje
    const calculoDiv = document.getElementById('calculo-puntaje-contenido');
    calculoDiv.innerHTML = `
        <div class="calculo-item">
            <strong>Stats Base Total:</strong> 
            ${pokemon1Data.name}: <span class="calculo-valor">${statsBase1}</span> | 
            ${pokemon2Data.name}: <span class="calculo-valor">${statsBase2}</span>
        </div>
        <div class="calculo-item">
            <strong>Multiplicador de Tipo:</strong> 
            ${pokemon1Data.name}: <span class="calculo-valor">x${efectividad1vs2.multiplicador.toFixed(2)}</span> | 
            ${pokemon2Data.name}: <span class="calculo-valor">x${efectividad2vs1.multiplicador.toFixed(2)}</span>
        </div>
        <div class="puntaje-final">
            <strong>Puntaje Final:</strong> 
            ${pokemon1Data.name}: <span class="calculo-valor">${puntaje1.toFixed(1)}</span> | 
            ${pokemon2Data.name}: <span class="calculo-valor">${puntaje2.toFixed(1)}</span>
        </div>
    `;
}

// Funcionalidad del botón BATALLA
if (btnBatalla) {
    btnBatalla.addEventListener('click', () => {
        const pokemon1Card = document.getElementById('pokemon1-card');
        const pokemon2Card = document.getElementById('pokemon2-card');
        
        const pokemon1Data = JSON.parse(pokemon1Card.dataset.pokemonData);
        const pokemon2Data = JSON.parse(pokemon2Card.dataset.pokemonData);
        
        mostrarResultadosBatalla(pokemon1Data, pokemon2Data);
    });
}

// Botón volver de resultados
const btnVolverResultados = document.getElementById('btn-volver-resultados');
if (btnVolverResultados) {
    btnVolverResultados.addEventListener('click', () => {
        document.getElementById('resultados-batalla').style.display = 'none';
        document.querySelector('.batalla-vs-container').style.display = 'flex';
    });
}

// Cerramos el modal al hacer clic fuera de él
window.onclick = function(event) {
    if (event.target == modal) {
        modal.style.display = "none";
    }
}