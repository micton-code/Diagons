// fetch('../json/vitrinaProductos.json')
//         // Manejar la respuesta de la solicitud
//         .then(response => response.json())
//         // Procesar los datos de los productos
//         .then(productosDiagons => {
//             const container = document.querySelector('.ventasDiagons-container-info');

//             productosDiagons.forEach(producto => {
//                 // Crear un artículo para cada producto
//                 const article = document.createElement('article');
//                 // Agregar la clase 'producto' al artículo
//                 article.classList.add('producto');
                
//                 // Agregar el contenido del producto al artículo
//                 article.innerHTML = `
//                     <img src="${producto.imagen1}" alt="${producto.titulo}" loading="lazy">
//                     <div class="producto-comprar">
//                         <h3>${producto.titulo}</h3>
//                         <button class="btn-comprar">Comprar</button>
//                     </div>
//                     <p>${producto.precio}</p>
//                     <p>${producto.descripcion}</p>
//                 `;
                
//                 // Agregar la segunda imagen si existe
//                 if (producto.imagen2) {
//                     article.innerHTML += `<img src="${producto.imagen2}" alt="${producto.titulo}" loading="lazy">`;
//                 }
//                 // Agregar el artículo al contenedor
//                 container.appendChild(article);
//             });
//         })
// // Manejar errores en la solicitud
// .catch(err => console.error('Error cargando productos:', err));



//PRUEBA DE CODIGO PARA ENVIAR MENSAJE POR WHATSAPP CON INFORMACION DEL PRODUCTO
const WHATSAPP_VENDEDOR = '584125043105'; // Reemplaza con código de país + número (sin '+', espacios ni ceros iniciales)

function construirUrlWhatsApp(producto, numero = WHATSAPP_VENDEDOR) {
    const lineas = [
        'Hola, vi este producto en Diagons y me interesa comprarlo:',
        `• Producto: ${producto.titulo}`,
        producto.precio ? `• Precio: ${producto.precio}` : null,
        producto.descripcion ? `• Detalle: ${producto.descripcion}` : null,
        `• Página: ${window.location.href}`
    ].filter(Boolean);

    return `https://wa.me/${numero}?text=${encodeURIComponent(lineas.join('\n'))}`;
}

fetch('../json/vitrinaProductos.json')
    .then(response => {
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        return response.json();
    })
    .then(productosDiagons => {
        const container = document.querySelector('.ventasDiagons-container-info');
        if (!container) return;

        container.innerHTML = '';
        const mapaProductos = new Map();

        productosDiagons.forEach((producto, index) => {
            const idProducto = producto.id ?? `prod-${index}`;
            mapaProductos.set(idProducto, producto);

            const article = document.createElement('article');
            article.classList.add('producto');
            article.dataset.productoId = idProducto;

            const segundaImagen = producto.imagen2
                ? `<img src="${producto.imagen2}" alt="${producto.titulo}" loading="lazy">`
                : '';

            article.innerHTML = `
                <img src="${producto.imagen1}" alt="${producto.titulo}" loading="lazy">
                <div class="producto-comprar">
                    <h3>${producto.titulo}</h3>
                    <button type="button" class="btn-comprar" data-producto-id="${idProducto}">Comprar</button>
                </div>
                <p>${producto.precio}</p>
                <p>${producto.descripcion}</p>
                ${segundaImagen}
            `;

            container.appendChild(article);
        });

        // Un solo listener para todos los botones "Comprar" (incluso si recargas la vitrina)
        container.addEventListener('click', event => {
            const boton = event.target.closest('.btn-comprar');
            if (!boton) return;

            const idProducto = boton.dataset.productoId;
            const producto = mapaProductos.get(idProducto);
            if (!producto) return;

            const numeroDestino = producto.whatsapp || WHATSAPP_VENDEDOR;
            const url = construirUrlWhatsApp(producto, numeroDestino);
            window.open(url, '_blank', 'noopener,noreferrer');
        });
    })
    .catch(err => console.error('Error cargando productos:', err));