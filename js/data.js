// =========================================================
// DATOS DE LA TIENDA
// Un arreglo de objetos: cada objeto es un sabor de la carta.
// Si quieres agregar un sabor nuevo, copia un objeto y cambia sus datos.
// =========================================================

const PRODUCTOS = [
  {
    id: 'navideno',                // sabor de temporada: quitar este objeto al terminar la Navidad
    nombre: 'Navideño',
    categoria: 'Especiales',
    descripcion: 'Crema de panetón con fruta confitada y pasas. Solo por temporada navideña.',
    precio: 15,
    imagen: 'img/helado-navidad.jpg',
    etiqueta: 'Navidad'
  },
  {
    id: 'pistacho',
    nombre: 'Pistacho siciliano',
    categoria: 'Cremas',
    descripcion: 'Pistacho tostado, leche fresca y nada más.',
    precio: 14,
    imagen: 'img/pistacho.jpg',
    etiqueta: 'Más vendido'
  },
  {
    id: 'chocolate',
    nombre: 'Chocolate de origen',
    categoria: 'Cremas',
    descripcion: 'Cacao peruano al 70 % y un final inolvidable.',
    precio: 13,
    imagen: 'img/chocolate.jpg',
    etiqueta: ''
  },
  {
    id: 'mango',
    nombre: 'Mango & maracuyá',
    categoria: 'Frutales',
    descripcion: 'Fruta de temporada. Fresco, tropical y vegano.',
    precio: 12,
    imagen: 'img/mango.jpg',
    etiqueta: 'Vegano'
  },
  {
    id: 'vainilla',
    nombre: 'Vainilla de Madagascar',
    categoria: 'Sin azúcar',
    descripcion: 'Vainilla natural en una crema suave y delicada.',
    precio: 13,
    imagen: 'img/vainilla.jpg',
    etiqueta: ''
  },
  {
    id: 'limon',
    nombre: 'Limón de la huerta',
    categoria: 'Frutales',
    descripcion: 'El equilibrio perfecto entre cítrico y dulce.',
    precio: 11,
    imagen: 'img/limon.jpg',
    etiqueta: 'Vegano'
  },
  {
    id: 'caramelo',
    nombre: 'Caramelo & nuez',
    categoria: 'Especiales',
    descripcion: 'Caramelo artesanal, nueces y un toque de sal.',
    precio: 15,
    imagen: 'img/caramelo.jpg',
    etiqueta: 'Nuevo'
  }
];

// Número de WhatsApp de la tienda (código de país 51 + número, sin espacios)
const WHATSAPP = '51900000000';   // ← reemplazar por el número real
