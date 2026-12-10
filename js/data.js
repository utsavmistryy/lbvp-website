// Product data pulled from labelbyvp.com (Shopify /products.json).
// Images are served from the Shopify CDN; `w` appends a width so HEIC files are converted to JPEG.
const STORE = 'https://www.labelbyvp.com';
const CDN = 'https://cdn.shopify.com/s/files/1/0663/2882/1871/files/';
const img = (file, w = 800) => `${CDN}${file}${file.includes('?') ? '&' : '?'}width=${w}`;

const PRODUCTS = [
  // [title, handle, price, compareAt, tag, image1, image2, type]
  ['Mirchi', 'mirchi', 1099, 1199, 'New Arrival', 'IMG_5464.heic?v=1789452954', 'IMG_5462.heic?v=1789452954'],
  ['KAT KAT', 'kat-kat-1', 1099, null, 'New Arrival', 'IMG_7930.heic?v=1792566976', 'IMG_7929.heic?v=1792566977'],
  ['69', '69', 1099, 1199, 'Best Seller', 'IMG_1859.jpg?v=1758906895', 'IMG_1858.jpg?v=1758906895'],
  ['Heat Wave', 'heat-wave', 1099, 1199, 'New Arrival', 'IMG_5490.heic?v=1789453377', 'IMG_5486.heic?v=1789453377'],
  ['Noir Wave', 'noir-wave', 1099, 1199, 'Best Seller', 'IMG_1562.jpg?v=1757599158', 'IMG_1561.jpg?v=1757599157'],
  ['Breeze', 'breeze', 1099, null, 'New Arrival', 'D3EF65B5-CB0A-4CC9-9E3A-388D3755BA6A.jpg?v=1792773655', '37F40A78-4753-4CEB-9478-D9BC80ADFE79.jpg?v=1792773656'],
  ['Pebble', 'pebble', 1099, null, 'New Arrival', 'IMG_0787.heic?v=1795201848', 'IMG_0798.heic?v=1795201848'],
  ['Blah Blah', 'blah-blah', 1099, null, 'New Arrival', '13D468D7-FB09-480D-B32E-C83BF8627D62.jpg?v=1791646510', '38DD10E4-CCAC-496C-8851-1B4AD622973B.jpg?v=1791646510'],
  ['Forever', 'forever', 1099, 1199, 'Best Seller', 'IMG_8854.jpg?v=1774537424', 'IMG_8856.jpg?v=1774537424'],
  ['Artistic', 'artistic', 1099, null, 'Best Seller', 'd8a5177d601431870399d64cac513d14.jpg?v=1756977613', 'dc0b37347b12de93f53236a1a71f922a.jpg?v=1756977613'],
  ['Sunny Diva', 'sunny-diva', 1099, null, 'Best Seller', '7dac9898fac07babae045ee3d1064e70.jpg?v=1756977566', '6b29d94b3933547c4c108b79b59089e4.jpg?v=1756977566'],
  ['Golden Bloom', 'golden-bloom', 1099, 1199, 'Best Seller', 'IMG_8875.jpg?v=1774538149', 'IMG_8876.jpg?v=1774538148'],
  ['Rusty', 'rusty', 999, 1199, 'Best Seller', 'IMG_1476.jpg?v=1779127986', 'IMG_1478.jpg?v=1779127986'],
  ['Fifth Avenue', 'fifth-avenue', 1099, null, 'New Arrival', 'IMG_9922.jpg?v=1793631918', 'IMG_9932.jpg?v=1793631915'],
  ['Miami Vice', 'miami-vice', 1099, null, 'New Arrival', 'IMG_7144.heic?v=1791956144', 'IMG_7145.heic?v=1791956144'],
  ['911 Turbo', '911-turbo', 1099, 1199, 'New Arrival', 'IMG_5474.heic?v=1789453129', 'IMG_5471.heic?v=1789453129'],
  ['Lucky Star', 'lucky-star', 1099, 1199, 'New Arrival', 'IMG_5440.heic?v=1789018752', 'IMG_5435.heic?v=1789018752'],
  ['Teddy Bear', 'teddy-bear', 1099, 1199, 'New Arrival', 'IMG_1072.jpg?v=1778303160', 'IMG_1074.jpg?v=1778303160'],
  ['Moonflower', 'moonflower', 799, 1199, 'Sale', 'IMG_1352.jpg?v=1779084807', 'IMG_1354.jpg?v=1779084807'],
  ['Juicebox', 'juicebox', 799, 1199, 'Sale', 'IMG_1468.jpg?v=1779128250', 'IMG_1470.jpg?v=1779128250'],
  ['Botanical', 'botanical', 799, 1199, 'Sale', 'IMG_1464.jpg?v=1779128318', 'IMG_1466.jpg?v=1779128318'],
  ['Kaalheer', 'kaalheer-1', 1099, 1199, 'Sale', '945D5091-CA63-4D26-9599-CA8A26619F8E.jpg?v=1789909885', 'C7E122C0-7094-4F4F-BD98-BF6946AD8197.jpg?v=1789909885'],
  ['Powder Blue', 'powder-blue', 1099, 1199, 'Sale', 'IMG_5418.heic?v=1789019180', 'IMG_5421.heic?v=1789019181'],
  ['Forest Pinstripe', 'forest-pinstripe', 999, null, 'Sale', 'F2E1C25C-2841-4AC0-BA1B-DB58040EDC1A.jpg?v=1792908750', '197467AD-2A65-4EEE-BE30-8867F02CF370.jpg?v=1792908750'],
  ['Noir Classic Trouser', 'noir-classic-trouser-9hnag', 1999, null, 'Trouser', '0E006ED5-9C79-42F0-9986-58F8E8BA4299.jpg?v=1791012155', '77E41BCC-2E41-4357-9754-2553C5CD98BB.jpg?v=1791012155'],
  ['Espresso Ease Trouser', 'espresso-ease-trouser-nioqo', 1999, null, 'Trouser', '036D77D9-D50E-4EFD-ADB5-C63815D7DF25.jpg?v=1791023097', '2EA62A02-0D56-489C-BBB6-D5F64692FE58.jpg?v=1791023097'],
  ['Classic Grey Trouser', 'classic-grey-trouser', 1999, null, 'Trouser', 'IMG_7001.heic?v=1791557680', 'IMG_6998.heic?v=1791557680'],
  ['Classic White Trouser', 'classic-white-trouser', 2399, null, 'Trouser', 'IMG_0633.jpg?v=1795676804', 'IMG_0617.jpg?v=1795676800'],
].map(([title, handle, price, compare, tag, a, b]) => ({
  title, handle, price, compare, tag,
  url: `${STORE}/products/${handle}`,
  // Local copies (img/) so the page works on hosts that block remote images.
  img: () => `img/${handle}-1.webp`,
  img2: () => `img/${handle}-2.webp`,
  cdn: (w) => img(a, w),
}));

// Sizes per product from the store: [size, variant id, in stock 1/0], plus sleeve type.
const SIZES = {"69":{"s":[["S",43675799584879,1],["M",43675799617647,1],["L",43675799650415,1],["XL",43675799683183,1]],"sl":"Full sleeve"},"mirchi":{"s":[["S",54294009938031,1],["M",54294009970799,1],["L",54294010003567,1],["XL",54294010036335,1]],"sl":"Full sleeve"},"kat-kat-1":{"s":[["S",67954413043823,1],["M",67954413076591,1],["L",67954413109359,1],["XL",67954413142127,1]],"sl":"Full sleeve"},"heat-wave":{"s":[["S",54294020554863,1],["M",54294020587631,1],["L",54294020620399,1],["XL",54294020653167,1]],"sl":"Full sleeve"},"noir-wave":{"s":[["S",43598181236847,1],["M",43598181269615,1],["L",43598181302383,1],["XL",43598181335151,0]],"sl":"Full sleeve"},"breeze":{"s":[["S",67984883646575,1],["M",67984883679343,1],["L",67984883712111,0],["XL",67984883744879,0]],"sl":"Full sleeve"},"pebble":{"s":[["S",68551121829999,1],["M",68551121862767,1],["L",68551121895535,1],["XL",68551121928303,0]],"sl":"Full sleeve"},"blah-blah":{"s":[["S",67720675917935,1],["M",67720675950703,1],["L",67720675983471,1],["XL",67720676016239,1]],"sl":"Full sleeve"},"forever":{"s":[["S",52851166052463,1],["M",52851166085231,1],["L",52851166117999,1],["XL",52851166150767,1]],"sl":"Full sleeve"},"artistic":{"s":[["S",43369867870319,1],["M",43369867903087,1],["L",43369867935855,1],["XL",43369867968623,1]],"sl":""},"sunny-diva":{"s":[["S",43369797550191,1],["M",43369797582959,1],["L",43369797615727,1],["XL",43369797648495,1]],"sl":""},"golden-bloom":{"s":[["S",52851181813871,1],["M",52851181846639,0],["L",52851181879407,0],["XL",52851181912175,0]],"sl":"Full sleeve"},"rusty":{"s":[["S",53121943732335,0],["M",53121943765103,1],["L",53121943797871,0],["XL",53121943830639,0]],"sl":"Half sleeve"},"fifth-avenue":{"s":[["S",68127636226159,0],["M",68127636258927,1],["L",68127636291695,0],["XL",68127636324463,0]],"sl":"Full sleeve"},"miami-vice":{"s":[["S",67767987634287,0],["M",67767987667055,1],["L",67767987699823,0],["XL",67767987732591,0]],"sl":"Full sleeve"},"911-turbo":{"s":[["S",54294014525551,1],["M",54294014558319,1],["L",54294014591087,1],["XL",54294014623855,1]],"sl":"Full sleeve"},"lucky-star":{"s":[["S",54262640279663,1],["M",54262640312431,0],["L",54262640345199,0],["XL",54262640377967,1]],"sl":"Full sleeve"},"teddy-bear":{"s":[["S",53069439271023,0],["M",53069439303791,0],["L",53069439336559,0],["XL",53069439369327,1]],"sl":"Full sleeve"},"moonflower":{"s":[["S",53117541482607,0],["M",53117541515375,1],["L",53117541548143,1],["XL",53117541580911,1]],"sl":"Full sleeve"},"juicebox":{"s":[["S",53121946484847,1],["M",53121946517615,1],["L",53121946550383,1],["XL",53121946583151,0]],"sl":"Half sleeve"},"botanical":{"s":[["S",53121946746991,1],["M",53121946779759,1],["L",53121946812527,1],["XL",53121946845295,0]],"sl":"Half sleeve"},"kaalheer-1":{"s":[["S",54346901717103,0],["M",54346901749871,1],["L",54346901782639,1],["XL",54346901815407,0]],"sl":"Full sleeve"},"powder-blue":{"s":[["S",54262649061487,0],["M",54262649094255,1],["L",54262649127023,0],["XL",54262649159791,0]],"sl":"Full sleeve"},"forest-pinstripe":{"s":[["S",68001571962991,0],["M",68001571995759,1],["L",68001572028527,1],["XL",68001572061295,0]],"sl":"Full sleeve"},"noir-classic-trouser-9hnag":{"s":[["28",43370881417327,1],["30",43370881450095,1],["32",43370881482863,1],["34",43370881515631,1],["36",43370881548399,1]],"sl":""},"espresso-ease-trouser-nioqo":{"s":[["28",43370849501295,1],["30",43370849534063,1],["32",43370849566831,1],["34",43370849599599,1],["36",43370849632367,1]],"sl":""},"classic-grey-trouser":{"s":[["28",67710785093743,1],["30",67710785126511,1],["32",67710785159279,1],["34",67710785192047,1],["36",67710785224815,1]],"sl":""},"classic-white-trouser":{"s":[["28",67663380643951,1],["30",67663380676719,1],["32",67663380709487,1],["34",67663380742255,1],["36",67663380775023,1]],"sl":""}};
PRODUCTS.forEach((p) => { const z = SIZES[p.handle] || { s: [], sl: '' }; p.sizes = z.s.map(([label, id, ok]) => ({ label, id, ok: !!ok })); p.sleeve = z.sl; });
const addUrl = (id) => `${STORE}/cart/add?id=${id}&quantity=1`;

const byHandle = (h) => PRODUCTS.find((p) => p.handle === h);
const rs = (n) => 'Rs. ' + n.toLocaleString('en-IN');
