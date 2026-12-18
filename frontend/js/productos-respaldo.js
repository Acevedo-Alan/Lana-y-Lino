// Catalogo de respaldo: se usa solo si la API no responde.
// Regenerar con GET /api/obtenerProductos cuando cambie el catalogo.
const PRODUCTOS_RESPALDO = [
 {
  "idProducto": 1,
  "producto": "Remera Aero Glass",
  "descripcion": "Remera de algodón premium con estampado translúcido estilo glass morphism. Diseño inspirado en las interfaces acuosas de los 2000.",
  "precio": 5900,
  "genero": "unisex",
  "ulrImagen": "https://cdn.shopify.com/s/files/1/0560/2138/5274/files/webglossshirt.webp?v=1757879600%27",
  "idCategoria": 1,
  "categoria": "Remeras"
 },
 {
  "idProducto": 2,
  "producto": "Remera Liquid Sky",
  "descripcion": "Corte recto con estampado de cielo celeste y nubes translúcidas. Tela jersey suave, ideal para el día a día.",
  "precio": 4800,
  "genero": "femenino",
  "ulrImagen": "https://i.pinimg.com/1200x/34/2d/04/342d048aa00c2f01adb103531a0cd5ca.jpg",
  "idCategoria": 1,
  "categoria": "Remeras"
 },
 {
  "idProducto": 3,
  "producto": "Remera Orb Gradient",
  "descripcion": "Estampado de esferas con gradiente azul→verde, efecto tridimensional. 100% algodón ringspun.",
  "precio": 5200,
  "genero": "masculino",
  "ulrImagen": "https://vapor95.com/cdn/shop/files/PersonalTechTEEfw_990778b3-9f7a-418f-9ebe-327ab05c4962.png?v=1753476314&width=960%27",
  "idCategoria": 1,
  "categoria": "Remeras"
 },
 {
  "idProducto": 4,
  "producto": "Remera Nature Bloom",
  "descripcion": "Estampado botánico con flores vectoriales en tonos verde esmeralda. 100% algodón orgánico.",
  "precio": 5500,
  "genero": "femenino",
  "ulrImagen": "https://i.pinimg.com/736x/33/0c/34/330c34f90c23afc8729de61484ac6e20.jpg",
  "idCategoria": 1,
  "categoria": "Remeras"
 },
 {
  "idProducto": 21,
  "producto": "Remera negra",
  "descripcion": "Remera negra",
  "precio": 300,
  "genero": "unisex",
  "ulrImagen": "https://i.etsystatic.com/64303838/r/il/85fa3f/8130186035/il_1588xN.8130186035_2r3i.jpg",
  "idCategoria": 1,
  "categoria": "Remeras"
 },
 {
  "idProducto": 5,
  "producto": "Buzo Vista Premium",
  "descripcion": "Buzo oversize con capucha, interior frisado y estampado de interfaz holográfica. El favorito de la temporada.",
  "precio": 12900,
  "genero": "unisex",
  "ulrImagen": "https://i.etsystatic.com/31670762/r/il/268525/7651417236/il_794xN.7651417236_9wpy.jpg",
  "idCategoria": 2,
  "categoria": "Buzos"
 },
 {
  "idProducto": 6,
  "producto": "Buzo Aqua Fleece",
  "descripcion": "Hoodie de polar suave con degradé acuático en mangas. Bolsillo canguro con liner satinado.",
  "precio": 13500,
  "genero": "unisex",
  "ulrImagen": "https://cdn.shopify.com/s/files/1/0560/2138/5274/files/nostalgicspaceLSstripe1.webp?v=1757465576%27",
  "idCategoria": 2,
  "categoria": "Buzos"
 },
 {
  "idProducto": 7,
  "producto": "Buzo Bubble Crew",
  "descripcion": "Cuello redondo con bordado de burbujas en relieve 3D. Tela french terry de alta calidad.",
  "precio": 11200,
  "genero": "femenino",
  "ulrImagen": "https://i.etsystatic.com/11436401/r/il/d4bbdd/7073276168/il_1588xN.7073276168_fafw.jpg",
  "idCategoria": 2,
  "categoria": "Buzos"
 },
 {
  "idProducto": 20,
  "producto": "Sweater Retro Aero",
  "descripcion": "Sweater blanco retro con diseño Frutiger Aero. Estética Y2K, colores vibrantes y estilo único para destacar.",
  "precio": 32000,
  "genero": "unisex",
  "ulrImagen": "https://i.etsystatic.com/56841488/r/il/2f2dcd/7436778500/il_1588xN.7436778500_2agz.jpg",
  "idCategoria": 2,
  "categoria": "Buzos"
 },
 {
  "idProducto": 8,
  "producto": "Campera Glass Windbreaker",
  "descripcion": "Rompevientos con efecto cristal semitransparente. Capucha desmontable, bolsillos con cierre YKK.",
  "precio": 24900,
  "genero": "unisex",
  "ulrImagen": "https://i.pinimg.com/1200x/23/df/ab/23dfab5dc86d62814a3245387fb0a9dd.jpg",
  "idCategoria": 3,
  "categoria": "Camperas"
 },
 {
  "idProducto": 9,
  "producto": "Campera Aero Shell",
  "descripcion": "Shell impermeable con estampado de gradiente cyan→verde. Costuras selladas, capucha ajustable.",
  "precio": 28500,
  "genero": "masculino",
  "ulrImagen": "https://i.pinimg.com/1200x/bf/3f/b4/bf3fb4abc5cb2bd93cb8161031b3c9eb.jpg",
  "idCategoria": 3,
  "categoria": "Camperas"
 },
 {
  "idProducto": 10,
  "producto": "Campera Meadow Puffer",
  "descripcion": "Inflada liviana con relleno sintético reciclado. Diseño con parches botánicos bordados.",
  "precio": 31000,
  "genero": "femenino",
  "ulrImagen": "https://i.pinimg.com/1200x/2f/a3/77/2fa37772b40c07af110d35f0f7b16059.jpg",
  "idCategoria": 3,
  "categoria": "Camperas"
 },
 {
  "idProducto": 11,
  "producto": "Pantalón Cargo Aqua",
  "descripcion": "Cargo con 6 bolsillos y tela ripstop tratada. Detalle de ribete color agua en costuras.",
  "precio": 15900,
  "genero": "masculino",
  "ulrImagen": "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&q=80%27",
  "idCategoria": 4,
  "categoria": "Pantalones"
 },
 {
  "idProducto": 12,
  "producto": "Jean Slim Sky Wash",
  "descripcion": "Jean de corte slim con lavado cielo azul claro. Stretch 2% elastano para mayor comodidad.",
  "precio": 17500,
  "genero": "unisex",
  "ulrImagen": "https://i.pinimg.com/1200x/f6/8f/d6/f68fd63ff4cd7c59f7c23f02075848b1.jpg",
  "idCategoria": 4,
  "categoria": "Pantalones"
 },
 {
  "idProducto": 13,
  "producto": "Pantalón Jogger Orb",
  "descripcion": "Jogging con puños en tobillo y estampado de orbes al costado. Tela french terry liviana.",
  "precio": 13200,
  "genero": "unisex",
  "ulrImagen": "https://vapor95.com/cdn/shop/files/trashec-2.png?v=1690217432&width=960%27",
  "idCategoria": 4,
  "categoria": "Pantalones"
 },
 {
  "idProducto": 14,
  "producto": "Bermuda Splash",
  "descripcion": "Short deportivo con estampado de agua y burbujas. Tela secado rápido, interior de malla.",
  "precio": 8900,
  "genero": "masculino",
  "ulrImagen": "https://i.pinimg.com/736x/90/03/1b/90031b5de45608644d151ea5974f89d9.jpg",
  "idCategoria": 5,
  "categoria": "Bermudas"
 },
 {
  "idProducto": 15,
  "producto": "Bermuda Vista Linen",
  "descripcion": "Bermuda de lino con bolsillos laterales. Fresca y elegante para el verano.",
  "precio": 9500,
  "genero": "femenino",
  "ulrImagen": "https://images.unsplash.com/photo-1675633114944-5d221b534491?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MjR8fGJlcm11ZGFzJTIwc2hvcnRzJTIwYWVzdGhldGljfGVufDB8fDB8fHww%27",
  "idCategoria": 5,
  "categoria": "Bermudas"
 },
 {
  "idProducto": 16,
  "producto": "Zapatillas Aero Foam",
  "descripcion": "Zapatilla con suela EVA foam y capellada de mesh translúcido. Suela con destellos internos.",
  "precio": 29900,
  "genero": "unisex",
  "ulrImagen": "https://i.pinimg.com/736x/06/2c/d2/062cd21967f3544ae0eee73cbb260b7b.jpg",
  "idCategoria": 6,
  "categoria": "Calzado"
 },
 {
  "idProducto": 17,
  "producto": "Sandalia Glass Strap",
  "descripcion": "Sandalia con tiras de PVC cristal y plantilla acolchada. Hebilla metálica dorada.",
  "precio": 14500,
  "genero": "femenino",
  "ulrImagen": "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600&q=80%27",
  "idCategoria": 6,
  "categoria": "Calzado"
 },
 {
  "idProducto": 18,
  "producto": "Gorra Bubble Cap",
  "descripcion": "Gorra 5 paneles con bordado de burbuja 3D en frente. Interior de satén suave.",
  "precio": 6900,
  "genero": "unisex",
  "ulrImagen": "https://i.pinimg.com/736x/90/ad/68/90ad68f99c5dd770fe6352ed440f4e2a.jpg",
  "idCategoria": 7,
  "categoria": "Accesorios"
 },
 {
  "idProducto": 19,
  "producto": "Bolso Aero Tote",
  "descripcion": "Tote bag de lona resistente con estampado de gradiente. Asa reforzada. 15L de capacidad.",
  "precio": 8500,
  "genero": "unisex",
  "ulrImagen": "https://i.pinimg.com/1200x/77/32/23/773223ce06a0520e12c5a579b2498330.jpg",
  "idCategoria": 7,
  "categoria": "Accesorios"
 }
];
