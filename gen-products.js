const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'images', 'products');

const CATEGORY_LABEL = {
  electronics: 'Electronics',
  fashion: 'Fashion',
  footwear: 'Footwear',
  accessories: 'Accessories'
};

// slug -> [display name, price, oldPrice or null]
const META = {
  // Electronics
  'wireless-headphones': ['Aurora Wireless Headphones', 89.99, 129.99],
  'studio-headphones': ['Pro Studio Headphones', 119.0, 159.0],
  'bluetooth-earbuds': ['AirWave Bluetooth Earbuds', 59.99, 89.99],
  'smartwatch': ['Pulse Smart Watch', 149.99, 199.99],
  'smartphone': ['Nova X Pro Smartphone', 699.0, 799.0],
  'laptop': ['UltraBook 14 Laptop', 899.0, 999.0],
  'tablet': ['TabPlus 11 Tablet', 399.0, 449.0],
  'dslr-camera': ['Focus Pro DSLR Camera', 499.0, 599.0],
  'action-camera': ['Rush 4K Action Camera', 249.0, 299.0],
  'bluetooth-speaker': ['BoomBox Mini Speaker', 49.99, 69.99],
  'game-controller': ['ProX Game Controller', 59.99, 74.99],
  'mechanical-keyboard': ['ClickKey Mechanical Keyboard', 79.99, 99.99],
  'wireless-mouse': ['Glide Wireless Mouse', 29.99, 39.99],
  'computer-monitor': ['Vision 27" Monitor', 229.0, 279.0],
  'drone': ['SkyView 4K Drone', 459.0, 549.0],
  'smart-tv': ['Cinema 55" Smart TV', 499.0, 599.0],
  'studio-microphone': ['Podcast Studio Mic', 129.0, 159.0],
  'webcam': ['ClearCam 1080p Webcam', 69.99, 89.99],
  'power-bank': ['ChargeMax 20000mAh Power Bank', 39.99, 49.99],
  'projector': ['Home Cinema Projector', 299.0, 379.0],
  'e-reader': ['PageTurner E-Reader', 129.99, 149.99],
  'wifi-router': ['MeshForce WiFi Router', 119.99, 149.99],
  'external-hard-drive': ['Vault 2TB External Drive', 89.99, 109.99],
  'vr-headset': ['Virtua VR Headset', 349.0, 399.0],
  'smart-speaker': ['EchoMini Smart Speaker', 49.99, 64.99],
  'fitness-band': ['FitBand Activity Tracker', 34.99, 49.99],
  'camera-lens': ['Prime 50mm Camera Lens', 199.0, 249.0],
  'electric-shaver': ['SmoothPro Electric Shaver', 79.99, 99.99],
  'gaming-headset': ['BattleGear Gaming Headset', 69.99, 89.99],
  'portable-music-player': ['TuneWalk Music Player', 54.99, 69.99],
  // Fashion
  't-shirt': ['Essential Cotton Tee', 19.99, 29.99],
  'polo-shirt': ['Classic Polo Shirt', 34.99, 44.99],
  'casual-shirt': ['Casual Oxford Shirt', 39.99, 49.99],
  'formal-shirt': ['Executive Formal Shirt', 44.99, 59.99],
  'denim-jeans': ['Slim Fit Denim Jeans', 49.99, 69.99],
  'chino-pants': ['Modern Chino Pants', 45.99, 59.99],
  'joggers': ['Comfy Street Joggers', 32.99, 42.99],
  'shorts': ['Casual Chino Shorts', 24.99, 32.99],
  'hoodie': ['Cozy Fleece Hoodie', 39.99, 54.99],
  'sweater': ['Wool Blend Sweater', 54.99, 74.99],
  'cardigan': ['Classic Knit Cardigan', 49.99, 64.99],
  'blazer': ['Tailored Blazer', 119.0, 159.0],
  'suit': ['Executive Two-Piece Suit', 249.0, 299.0],
  'denim-jacket': ['Rugged Denim Jacket', 69.99, 89.99],
  'leather-jacket': ['Classic Leather Jacket', 189.0, 249.0],
  'trench-coat': ['Urban Trench Coat', 139.0, 179.0],
  'dress': ['Floral Summer Dress', 54.99, 69.99],
  'skirt': ['A-Line Mini Skirt', 29.99, 39.99],
  'leggings': ['High-Waist Leggings', 25.99, 34.99],
  'blouse': ['Silk Touch Blouse', 41.99, 52.99],
  'maxi-dress': ['Elegant Maxi Dress', 64.99, 84.99],
  'kaftan': ['Boho Kaftan Dress', 44.99, 59.99],
  'saree': ['Silk Party Saree', 74.99, 99.99],
  'kurta': ['Cotton Ethnic Kurta', 37.99, 49.99],
  'necktie': ['Silk Necktie', 19.99, 27.99],
  'scarf': ['Cashmere Feel Scarf', 22.99, 29.99],
  'baseball-cap': ['Twill Baseball Cap', 14.99, 19.99],
  'beanie-hat': ['Warm Knit Beanie', 15.99, 21.99],
  'gloves': ['Winter Touch Gloves', 17.99, 24.99],
  'belt': ['Classic Leather Belt', 25.99, 34.99],
  // Footwear
  'running-shoes': ['Stride Running Shoes', 74.99, 94.99],
  'training-sneakers': ['GymFlex Training Sneakers', 69.99, 89.99],
  'high-top-sneakers': ['High-Top Street Sneakers', 79.99, 99.99],
  'leather-sneakers': ['Urban Leather Sneakers', 84.99, 109.99],
  'canvas-shoes': ['Classic Canvas Shoes', 34.99, 44.99],
  'oxford-shoes': ['Executive Oxford Shoes', 89.99, 119.99],
  'loafers': ['Comfort Leather Loafers', 74.99, 94.99],
  'boat-shoes': ['Nautical Boat Shoes', 69.99, 89.99],
  'ankle-boots': ['Classic Ankle Boots', 94.99, 129.99],
  'combat-boots': ['Rugged Combat Boots', 99.99, 129.99],
  'hiking-boots': ['TrailBlazer Hiking Boots', 109.99, 139.99],
  'high-heels': ['Chic High Heels', 59.99, 79.99],
  'stiletto-heels': ['Glamour Stiletto Heels', 69.99, 89.99],
  'wedge-heels': ['Summer Wedge Heels', 54.99, 69.99],
  'sandals': ['Beach Strappy Sandals', 39.99, 49.99],
  'flip-flops': ['Easy Flip Flops', 14.99, 19.99],
  'slippers': ['Soft Foam Slippers', 16.99, 22.99],
  'clogs': ['Everyday Comfort Clogs', 44.99, 59.99],
  'cleats': ['GoalPro Soccer Cleats', 64.99, 84.99],
  'basketball-shoes': ['CourtKing Basketball Shoes', 94.99, 119.99],
  'skate-shoes': ['BoardStyle Skate Shoes', 59.99, 74.99],
  'ballet-flats': ['Elegant Ballet Flats', 39.99, 49.99],
  'mules': ['Trendy Slide Mules', 42.99, 54.99],
  'espadrilles': ['Summer Espadrilles', 34.99, 44.99],
  'snow-boots': ['Arctic Snow Boots', 89.99, 114.99],
  'chelsea-boots': ['Sleek Chelsea Boots', 99.99, 129.99],
  'house-slippers': ['Plush House Slippers', 19.99, 26.99],
  'brogues': ['Classic Brogue Shoes', 84.99, 109.99],
  'kids-shoes': ['Little Steps Kids Shoes', 29.99, 39.99],
  'outdoor-sandals': ['Trail Outdoor Sandals', 49.99, 64.99],
  // Accessories
  'sunglasses': ['Polarized Aviator Sunglasses', 39.99, 59.99],
  'eyeglasses': ['Modern Acetate Eyeglasses', 79.99, 99.99],
  'leather-watch': ['Heritage Leather Watch', 129.0, 169.0],
  'metal-watch': ['Chronos Steel Watch', 149.0, 199.0],
  'chronograph-watch': ['Racer Chronograph Watch', 179.0, 229.0],
  'backpack': ['Traveler Laptop Backpack', 59.99, 79.99],
  'handbag': ['Elegance Leather Handbag', 84.99, 109.99],
  'tote-bag': ['Everyday Canvas Tote', 39.99, 49.99],
  'wallet': ['Slim Leather Wallet', 29.99, 39.99],
  'belt': ['Premium Leather Belt', 27.99, 36.99],
  'necklace': ['Golden Pendant Necklace', 49.99, 69.99],
  'earrings': ['Crystal Drop Earrings', 34.99, 46.99],
  'bracelet': ['Silver Link Bracelet', 42.99, 54.99],
  'ring': ['Diamond Solitaire Ring', 89.99, 119.99],
  'baseball-cap': ['Classic Twill Cap', 15.99, 21.99],
  'beanie-hat': ['Cozy Knit Beanie', 16.99, 22.99],
  'scarf': ['Luxury Silk Scarf', 24.99, 32.99],
  'gloves': ['Leather Driving Gloves', 34.99, 44.99],
  'umbrella': ['Auto-Open Umbrella', 19.99, 26.99],
  'necktie': ['Silk Tie with Pocket Square', 21.99, 29.99],
  'phone-case': ['ShockGuard Phone Case', 17.99, 24.99],
  'laptop-sleeve': ['Neoprene Laptop Sleeve', 22.99, 29.99],
  'keychain': ['Custom Metal Keychain', 9.99, 14.99],
  'hairband': ['Scrunchie Hair Set', 11.99, 15.99],
  'bow-tie': ['Classic Pre-Tied Bow Tie', 16.99, 22.99],
  'cufflinks': ['Silver Cufflinks Set', 27.99, 36.99],
  'brooch': ['Vintage Floral Brooch', 24.99, 32.99],
  'watch-strap': ['Replacement Watch Strap', 18.99, 25.99],
  'travel-pouch': ['Organizer Travel Pouch', 26.99, 34.99],
  'socks': ['Premium Cotton Socks Pack', 12.99, 17.99]
};

const products = [];
let id = 1;

for (const [key, list] of Object.entries(CATEGORY_LABEL)) {
  const catalogFile = path.join(DATA_DIR, `catalog-${key}.json`);
  const catalog = JSON.parse(fs.readFileSync(catalogFile, 'utf8'));
  catalog.forEach((item, idx) => {
    const meta = META[item.slug];
    if (!meta) throw new Error(`No meta for ${key}/${item.slug}`);
    const [name, price, oldPrice] = meta;
    const pct = oldPrice ? Math.round((1 - price / oldPrice) * 100) : null;
    products.push({
      id: id++,
      name,
      cat: list,
      price,
      oldPrice,
      rating: +(4.2 + ((idx * 7) % 8) / 10).toFixed(1),
      reviews: 120 + ((idx * 37) % 900),
      img: `images/products/${key}/${item.slug}.jpg`,
      badge: pct ? `-${pct}%` : null
    });
  });
}

if (products.length !== 120) throw new Error(`Expected 120 products, got ${products.length}`);

const out =
  '/* Auto-generated product catalog - 120 items (30 per category) */\n' +
  'const PRODUCTS = ' + JSON.stringify(products, null, 2) + ';\n';

fs.writeFileSync(path.join(__dirname, 'js', 'products.js'), out);
console.log('Generated js/products.js with', products.length, 'products.');
console.log('Categories:', JSON.stringify(Object.values(CATEGORY_LABEL)));
