const productos = [
    { nombre: "Brownie Clásico", precio: 23000, descripcion: "Dulce 100%, disponible en varios sabores.", imagen: "https://dcdn-us.mitiendanube.com/stores/604/496/products/pic_20191112_182203-5ecee0e7d83a3ce63015735941618977-480-0.webp" },
    { nombre: "Tarta de Frutilla", precio: 18900, descripcion: "Sabor exquisito para compartir", imagen: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQzJr5rrpQP4Do3jN_6SIvM7rGMMmErQW5KaTaj3GA00KKh_QrEk1jgkred&s=10" },
    { nombre: "Tarta de Manzana", precio: 7400, descripcion: "Promo de proporción 2x1", imagen: "https://dcdn-us.mitiendanube.com/stores/536/593/products/marcada161-50c304a05989228ea715603866509515-1024-1024.webp" },
    { nombre: "CheeseCake Frutos Rojos", precio: 16000, descripcion: "Sabor único y destacado", imagen: "https://dcdn-us.mitiendanube.com/stores/536/593/products/image000581-76befcd960bebb377115604488566855-1024-1024.webp" },
    { nombre: "Budín Entero", precio: 5100, descripcion: "El perfecto tamaño para algo tan delicado", imagen: "https://dcdn-us.mitiendanube.com/stores/536/593/products/marcada121-95d3cf3397dc94f38e15619384772932-1024-1024.webp" },
    { nombre: "Alfajor sablée", precio: 8500, descripcion: "Pequeño pero rico, bañado en chocolate", imagen: "https://dcdn-us.mitiendanube.com/stores/536/593/products/marcada791-1cd3c374111b87a5ca16189726380026-1024-1024.webp" },
    { nombre: "Chocotorta Grande", precio: 23000, descripcion: "Hasta 14 porciones para toda la familia", imagen: "https://dcdn-us.mitiendanube.com/stores/536/593/products/whatsapp-image-2024-02-19-at-15-18-15-1-364eec01f5df86f54d17084419593570-1024-1024.webp" },
    { nombre: "Torta Matilda", precio: 30200, descripcion: "La famosa de la casa, la destacada", imagen: "https://dcdn-us.mitiendanube.com/stores/536/593/products/whatsapp-image-2024-04-19-at-12-02-54-1c5fa4a4b97faab04e17135391032513-1024-1024.webp" }
];

let cuantasVeVisible = window.innerWidth <= 600 ? 1 : window.innerWidth <= 900 ? 2 : 4;
let posicion = 0;
let resizeTimer;

function ajustarCarrusel() {
    let nuevaCantidad = window.innerWidth <= 600 ? 1 : window.innerWidth <= 900 ? 2 : 4;
    if (nuevaCantidad !== cuantasVeVisible) {
        cuantasVeVisible = nuevaCantidad;
        posicion = 0;
        let track = document.getElementById('carrusel-track');
        if (track) {
            track.style.setProperty('--items', cuantasVeVisible);
            renderizarIndicadores();
            setTimeout(aplicarDesplazamiento, 50);
        }
    }
}

window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(ajustarCarrusel, 100);
});

function renderizarProductos() {
    let track = document.getElementById('carrusel-track');
    if (!track) return;
    track.style.setProperty('--items', cuantasVeVisible);
    track.innerHTML = '';
    productos.forEach(function(producto, i) {
        let precioFormateado = producto.precio.toLocaleString('es-AR');
        let tarjeta = document.createElement('div');
        tarjeta.classList.add('producto-card');
        tarjeta.innerHTML = `
            <img src="${producto.imagen}" alt="${producto.nombre}">
            <div class="producto-info">
                <p class="producto-nombre">${producto.nombre}</p>
                <p class="producto-descripcion">${producto.descripcion}</p>
                <p class="producto-precio">$${precioFormateado}</p>
                <button class="btn-agregar" onclick="agregarAlCarrito(${i})">🛒 Agregar</button>
            </div>
        `;
        track.appendChild(tarjeta);
    });
    renderizarIndicadores();
    aplicarDesplazamiento();
}

function renderizarIndicadores() {
    let contenedor = document.getElementById('indicadores');
    if (!contenedor) return;
    contenedor.innerHTML = '';
    let totalPaginas = Math.ceil(productos.length / cuantasVeVisible);
    for (let i = 0; i < totalPaginas; i++) {
        let punto = document.createElement('button');
        punto.classList.add('punto');
        if (i === Math.floor(posicion / cuantasVeVisible)) punto.classList.add('activo');
        punto.onclick = function() {
            posicion = i * cuantasVeVisible;
            aplicarDesplazamiento();
        };
        contenedor.appendChild(punto);
    }
}

function moverCarrusel(direccion) {
    let maxPosicion = productos.length - cuantasVeVisible;
    if (maxPosicion < 0) maxPosicion = 0;
    posicion = posicion + (direccion * cuantasVeVisible);
    if (posicion < 0) posicion = 0;
    if (posicion > maxPosicion) posicion = maxPosicion;
    aplicarDesplazamiento();
}

function aplicarDesplazamiento() {
    let track = document.getElementById('carrusel-track');
    if (!track) return;
    let card = track.querySelector('.producto-card');
    if (!card) return;
    
    let cardWidth = card.offsetWidth;
    let style = window.getComputedStyle(track);
    let gap = parseFloat(style.gap) || 0;
    let moveAmount = posicion * (cardWidth + gap);
    
    track.style.transform = `translateX(-${moveAmount}px)`;
    actualizarFlechas();
    actualizarPuntos();
}

function actualizarFlechas() {
    let btnAnterior = document.getElementById('btn-anterior');
    let btnSiguiente = document.getElementById('btn-siguiente');
    if (btnAnterior) btnAnterior.disabled = (posicion === 0);
    if (btnSiguiente) btnSiguiente.disabled = (posicion >= productos.length - cuantasVeVisible);
}

function actualizarPuntos() {
    let puntos = document.querySelectorAll('.punto');
    let paginaActual = Math.floor(posicion / cuantasVeVisible);
    puntos.forEach(function(punto, i) {
        punto.classList.toggle('activo', i === paginaActual);
    });
}

let carrito = [];

function agregarAlCarrito(indiceProducto) {
    let producto = productos[indiceProducto];
    carrito.push({ nombre: producto.nombre, precio: producto.precio });
    actualizarBotonCarrito();
    
    let botonFlotante = document.getElementById('carrito-flotante');
    if (botonFlotante) {
        botonFlotante.classList.remove('rebote');
        void botonFlotante.offsetWidth;
        botonFlotante.classList.add('rebote');
        setTimeout(() => botonFlotante.classList.remove('rebote'), 400);
    }
}

function actualizarBotonCarrito() {
    let botonFlotante = document.getElementById('carrito-flotante');
    let contador = document.getElementById('contador-carrito');
    if (botonFlotante && contador) {
        contador.textContent = carrito.length;
        botonFlotante.style.display = carrito.length > 0 ? 'inline-flex' : 'none';
    }
}

function calcularTotalCarrito() {
    return carrito.reduce((total, item) => total + item.precio, 0);
}

function renderizarCarrito() {
    let lista = document.getElementById('checkout-lista');
    let totalElemento = document.getElementById('checkout-total');
    if (!lista || !totalElemento) return;
    
    lista.innerHTML = '';
    if (carrito.length === 0) {
        lista.innerHTML = '<p class="checkout-vacio">Todavía no agregaste productos.</p>';
    } else {
        carrito.forEach(function(item, indice) {
            let fila = document.createElement('div');
            fila.classList.add('checkout-item');
            fila.innerHTML = `
                <span class="checkout-item-nombre">${item.nombre}</span>
                <span class="checkout-item-precio">$${item.precio.toLocaleString('es-AR')}</span>
                <button class="checkout-quitar" type="button" aria-label="Quitar ${item.nombre}">Quitar</button>
            `;
            fila.querySelector('.checkout-quitar').addEventListener('click', () => {
                carrito.splice(indice, 1);
                actualizarBotonCarrito();
                renderizarCarrito();
            });
            lista.appendChild(fila);
        });
    }
    totalElemento.textContent = '$' + calcularTotalCarrito().toLocaleString('es-AR');
}

function verCarrito() {
    let overlay = document.getElementById('checkout-overlay');
    if (!overlay) return;
    renderizarCarrito();
    overlay.classList.add('abierto');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    let cerrarBtn = document.getElementById('checkout-cerrar');
    if (cerrarBtn) cerrarBtn.focus();
}

function cerrarCarrito() {
    let overlay = document.getElementById('checkout-overlay');
    if (!overlay) return;
    overlay.classList.remove('abierto');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
}

function mostrarMetodoPago() {
    let metodo = document.querySelector('input[name="medio-pago"]:checked');
    if (!metodo) return;
    let val = metodo.value;
    let panelTransferencia = document.getElementById('panel-transferencia');
    let panelTarjeta = document.getElementById('panel-tarjeta');
    let mensaje = document.getElementById('checkout-mensaje');
    
    if (panelTransferencia) panelTransferencia.classList.toggle('activo', val === 'transferencia');
    if (panelTarjeta) panelTarjeta.classList.toggle('activo', val === 'tarjeta');
    if (mensaje) {
        mensaje.textContent = '';
        mensaje.className = 'checkout-mensaje';
    }
}

function copiarTexto(texto, mensajeExito) {
    let salida = document.getElementById('checkout-mensaje');
    if (!salida) return;
    if (!navigator.clipboard) {
        salida.textContent = 'Tu navegador no permite copiar automáticamente.';
        salida.className = 'checkout-mensaje error';
        return;
    }
    navigator.clipboard.writeText(texto).then(() => {
        salida.textContent = mensajeExito;
        salida.className = 'checkout-mensaje ok';
    }).catch(() => {
        salida.textContent = 'No se pudo copiar. Seleccioná el texto manualmente.';
        salida.className = 'checkout-mensaje error';
    });
}

function copiarResumenPedido() {
    if (carrito.length === 0) {
        let msg = document.getElementById('checkout-mensaje');
        if (msg) {
            msg.textContent = 'Tu carrito está vacío.';
            msg.className = 'checkout-mensaje error';
        }
        return;
    }
    let resumen = 'PEDIDO - PASTELERÍA PAPATOLIO\n--------------------------------\n';
    carrito.forEach((item, i) => {
        resumen += `${i + 1}. ${item.nombre} - $${item.precio.toLocaleString('es-AR')}\n`;
    });
    let metodo = document.querySelector('input[name="medio-pago"]:checked');
    resumen += `--------------------------------\nTOTAL: $${calcularTotalCarrito().toLocaleString('es-AR')}\n`;
    resumen += `Medio de pago: ${metodo ? metodo.value : 'No seleccionado'}`;
    
    copiarTexto(resumen, 'Resumen copiado. Enviáselo al comercio por Instagram o WhatsApp.');
}

const DATOS_TRANSFERENCIA = {
    alias: 'angeles.rom67',
    titular: 'Romero Ángeles'
};

function cambiarTema() {
    document.body.classList.toggle('oscuro');
    let boton = document.getElementById('btn-tema');
    if (boton) {
        boton.textContent = document.body.classList.contains('oscuro') ? '☀️ Modo Claro' : '🌙 Modo Oscuro';
    }
}

document.addEventListener('DOMContentLoaded', function() {
    renderizarProductos();
    
    let aliasEl = document.getElementById('checkout-alias');
    let titularEl = document.getElementById('checkout-titular');
    if (aliasEl) aliasEl.textContent = DATOS_TRANSFERENCIA.alias;
    if (titularEl) titularEl.textContent = DATOS_TRANSFERENCIA.titular;

    let cerrarBtn = document.getElementById('checkout-cerrar');
    let seguirBtn = document.getElementById('seguir-comprando');
    let copiarResumenBtn = document.getElementById('copiar-resumen');
    let copiarAliasBtn = document.getElementById('copiar-alias');
    let overlay = document.getElementById('checkout-overlay');

    if (cerrarBtn) cerrarBtn.addEventListener('click', cerrarCarrito);
    if (seguirBtn) seguirBtn.addEventListener('click', cerrarCarrito);
    if (copiarResumenBtn) copiarResumenBtn.addEventListener('click', copiarResumenPedido);
    if (copiarAliasBtn) copiarAliasBtn.addEventListener('click', () => copiarTexto(DATOS_TRANSFERENCIA.alias, 'Alias copiado.'));
    
    document.querySelectorAll('input[name="medio-pago"]').forEach(input => {
        input.addEventListener('change', mostrarMetodoPago);
    });

    if (overlay) {
        overlay.addEventListener('click', function(e) {
            if (e.target === this) cerrarCarrito();
        });
    }

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') cerrarCarrito();
    });

    const observador = new IntersectionObserver((entradas) => {
        entradas.forEach(entrada => {
            if (entrada.isIntersecting) {
                entrada.target.classList.add('visible');
            }
        });
    }, { threshold: 0.15 });

    document.querySelectorAll('.seccion-animada').forEach(seccion => {
        observador.observe(seccion);
    });
});
