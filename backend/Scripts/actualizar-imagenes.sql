-- ============================================================
-- Lana & Lino — Actualizar imágenes de productos (TiDB / producción)
-- 1) Reemplaza las URLs del seed original (dos de Unsplash ya no existen)
--    por las imágenes elegidas para la tienda.
-- 2) Agrega los productos Sweater Retro Aero y Remera negra con su stock.
-- Se puede correr más de una vez sin duplicar nada.
-- ============================================================

USE lanaylino;

UPDATE producto SET imagen = 'https://cdn.shopify.com/s/files/1/0560/2138/5274/files/webglossshirt.webp?v=1757879600' WHERE id_producto = 1 AND nombre = 'Remera Aero Glass';
UPDATE producto SET imagen = 'https://i.pinimg.com/1200x/34/2d/04/342d048aa00c2f01adb103531a0cd5ca.jpg' WHERE id_producto = 2 AND nombre = 'Remera Liquid Sky';
UPDATE producto SET imagen = 'https://vapor95.com/cdn/shop/files/PersonalTechTEEfw_990778b3-9f7a-418f-9ebe-327ab05c4962.png?v=1753476314&width=960' WHERE id_producto = 3 AND nombre = 'Remera Orb Gradient';
UPDATE producto SET imagen = 'https://i.pinimg.com/736x/33/0c/34/330c34f90c23afc8729de61484ac6e20.jpg' WHERE id_producto = 4 AND nombre = 'Remera Nature Bloom';
UPDATE producto SET imagen = 'https://i.etsystatic.com/31670762/r/il/268525/7651417236/il_794xN.7651417236_9wpy.jpg' WHERE id_producto = 5 AND nombre = 'Buzo Vista Premium';
UPDATE producto SET imagen = 'https://cdn.shopify.com/s/files/1/0560/2138/5274/files/nostalgicspaceLSstripe1.webp?v=1757465576' WHERE id_producto = 6 AND nombre = 'Buzo Aqua Fleece';
UPDATE producto SET imagen = 'https://i.etsystatic.com/11436401/r/il/d4bbdd/7073276168/il_1588xN.7073276168_fafw.jpg' WHERE id_producto = 7 AND nombre = 'Buzo Bubble Crew';
UPDATE producto SET imagen = 'https://i.pinimg.com/1200x/23/df/ab/23dfab5dc86d62814a3245387fb0a9dd.jpg' WHERE id_producto = 8 AND nombre = 'Campera Glass Windbreaker';
UPDATE producto SET imagen = 'https://i.pinimg.com/1200x/bf/3f/b4/bf3fb4abc5cb2bd93cb8161031b3c9eb.jpg' WHERE id_producto = 9 AND nombre = 'Campera Aero Shell';
UPDATE producto SET imagen = 'https://i.pinimg.com/1200x/2f/a3/77/2fa37772b40c07af110d35f0f7b16059.jpg' WHERE id_producto = 10 AND nombre = 'Campera Meadow Puffer';
UPDATE producto SET imagen = 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&q=80' WHERE id_producto = 11 AND nombre = 'Pantalón Cargo Aqua';
UPDATE producto SET imagen = 'https://i.pinimg.com/1200x/f6/8f/d6/f68fd63ff4cd7c59f7c23f02075848b1.jpg' WHERE id_producto = 12 AND nombre = 'Jean Slim Sky Wash';
UPDATE producto SET imagen = 'https://vapor95.com/cdn/shop/files/trashec-2.png?v=1690217432&width=960' WHERE id_producto = 13 AND nombre = 'Pantalón Jogger Orb';
UPDATE producto SET imagen = 'https://i.pinimg.com/736x/90/03/1b/90031b5de45608644d151ea5974f89d9.jpg' WHERE id_producto = 14 AND nombre = 'Bermuda Splash';
UPDATE producto SET imagen = 'https://images.unsplash.com/photo-1675633114944-5d221b534491?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MjR8fGJlcm11ZGFzJTIwc2hvcnRzJTIwYWVzdGhldGljfGVufDB8fDB8fHww' WHERE id_producto = 15 AND nombre = 'Bermuda Vista Linen';
UPDATE producto SET imagen = 'https://i.pinimg.com/736x/06/2c/d2/062cd21967f3544ae0eee73cbb260b7b.jpg' WHERE id_producto = 16 AND nombre = 'Zapatillas Aero Foam';
UPDATE producto SET imagen = 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600&q=80' WHERE id_producto = 17 AND nombre = 'Sandalia Glass Strap';
UPDATE producto SET imagen = 'https://i.pinimg.com/736x/90/ad/68/90ad68f99c5dd770fe6352ed440f4e2a.jpg' WHERE id_producto = 18 AND nombre = 'Gorra Bubble Cap';
UPDATE producto SET imagen = 'https://i.pinimg.com/1200x/77/32/23/773223ce06a0520e12c5a579b2498330.jpg' WHERE id_producto = 19 AND nombre = 'Bolso Aero Tote';


-- ------------------------------------------------------------
-- Productos nuevos (cargados desde el panel de admin en local).
-- Solo se insertan si todavía no existen.
-- ------------------------------------------------------------

INSERT INTO producto (nombre, descripcion, precio, genero, id_categoria, imagen)
SELECT 'Sweater Retro Aero', 'Sweater blanco retro con diseño Frutiger Aero. Estética Y2K, colores vibrantes y estilo único para destacar.', 32000.00, 'unisex',
       (SELECT id_categoria FROM categoria WHERE nombre = 'Buzos' LIMIT 1),
       'https://i.etsystatic.com/56841488/r/il/2f2dcd/7436778500/il_1588xN.7436778500_2agz.jpg'
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM producto WHERE nombre = 'Sweater Retro Aero');

INSERT INTO inventario (talle, color, stock, id_producto)
SELECT 'S', 'Blanco', 1, p.id_producto FROM producto p
WHERE p.nombre = 'Sweater Retro Aero'
  AND NOT EXISTS (SELECT 1 FROM inventario i WHERE i.id_producto = p.id_producto);

INSERT INTO producto (nombre, descripcion, precio, genero, id_categoria, imagen)
SELECT 'Remera negra', 'Remera negra', 300.00, 'unisex',
       (SELECT id_categoria FROM categoria WHERE nombre = 'Remeras' LIMIT 1),
       'https://i.etsystatic.com/64303838/r/il/85fa3f/8130186035/il_1588xN.8130186035_2r3i.jpg'
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM producto WHERE nombre = 'Remera negra');

INSERT INTO inventario (talle, color, stock, id_producto)
SELECT 'S', 'Negro', 1, p.id_producto FROM producto p
WHERE p.nombre = 'Remera negra'
  AND NOT EXISTS (SELECT 1 FROM inventario i WHERE i.id_producto = p.id_producto);

SELECT id_producto, nombre, imagen FROM producto ORDER BY id_producto;
