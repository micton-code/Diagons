const WHATSAPP_VENDEDOR = '584125043105'; // Código de país + número (sin '+', espacios ni ceros iniciales)

function escaparHtml(valor = '') {
    return String(valor)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function normalizarTelefono(numero) {
    return String(numero || '').replace(/\D/g, '');
}

function construirUrlWhatsApp(producto, numero = WHATSAPP_VENDEDOR) {
    const destino = normalizarTelefono(numero) || WHATSAPP_VENDEDOR;
    const lineas = [
        'Hola, vi este producto en Diagons y me interesa comprarlo:',
        `• Producto: ${producto.titulo}`,
        producto.precio ? `• Precio: ${producto.precio}` : null,
        producto.descripcion ? `• Detalle: ${producto.descripcion}` : null,
        `• Página: ${window.location.href}`
    ].filter(Boolean);

    return `https://wa.me/${destino}?text=${encodeURIComponent(lineas.join('\n'))}`;
}

document.addEventListener('DOMContentLoaded', () => {
    const container = document.querySelector('.ventasDiagons-container-info');
    if (!container) {
        console.warn('No se encontró .ventasDiagons-container-info en esta vista.');
        return;
    }

    fetch('/json/vitrinaProductos.json', { cache: 'no-store' })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            return response.json();
        })
        .then(productosDiagons => {
            container.innerHTML = '';
            const mapaProductos = new Map();

            productosDiagons.forEach((producto, index) => {
                const idProducto = producto.id ?? `prod-${index}`;
                mapaProductos.set(idProducto, producto);

                const article = document.createElement('article');
                article.classList.add('producto');
                article.dataset.productoId = idProducto;

                const tituloSeguro = escaparHtml(producto.titulo);
                const precioSeguro = escaparHtml(producto.precio ?? '');
                const descSegura = escaparHtml(producto.descripcion ?? '');
                const img1Segura = escaparHtml(producto.imagen1 ?? '');
                const segundaImagen = producto.imagen2
                    ? `<img src="${escaparHtml(producto.imagen2)}" alt="${tituloSeguro}" loading="lazy">`
                    : '';

                article.innerHTML = `
                    <img src="${img1Segura}" alt="${tituloSeguro}" loading="lazy">
                    <div class="producto-comprar">
                        <h3>${tituloSeguro}</h3>
                        <button type="button" class="btn-comprar" data-producto-id="${escaparHtml(idProducto)}">Comprar</button>
                    </div>
                    <p>${precioSeguro}</p>
                    <p>${descSegura}</p>
                    ${segundaImagen}
                `;

                container.appendChild(article);
            });

            container.addEventListener('click', event => {
                const boton = event.target.closest('.btn-comprar');
                if (!boton) return;

                const producto = mapaProductos.get(boton.dataset.productoId);
                if (!producto) return;

                const url = construirUrlWhatsApp(producto, producto.whatsapp || WHATSAPP_VENDEDOR);
                window.open(url, '_blank', 'noopener,noreferrer');
            });
        })
        .catch(err => {
            console.error('Error cargando productos:', err);
            container.innerHTML = '<p>No se pudo cargar la vitrina en este momento.</p>';
        });
});