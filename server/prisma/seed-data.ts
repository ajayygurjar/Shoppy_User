const amazon = 'https://m.media-amazon.com/images/I';

// Two demo stores, to show that one server can run more than one shop.
// Soundly is opened at http://soundly.localhost:5173 in development.
export const stores = [
  {
    name: 'Shoppy',
    slug: 'shoppy',
    domain: null,
    tagline:
      'Headphones, earbuds, speakers and smart watches, delivered to your door.',
    supportEmail: 'support@shoppy.test',
    categories: [
      'headphones',
      'smart-watch',
      'wireless-earbuds',
      'bluetooth-speaker',
      'wired-earphone',
    ],
    users: [
      {
        email: 'super@shoppy.test',
        password: 'super12345',
        name: 'Platform Owner',
        role: 'SUPER_ADMIN',
      },
      {
        email: 'admin@shoppy.test',
        password: 'admin12345',
        name: 'Store Admin',
        role: 'STORE_ADMIN',
      },
      {
        email: 'customer@shoppy.test',
        password: 'customer12345',
        name: 'Demo Customer',
        role: 'CUSTOMER',
      },
    ],
  },
  {
    name: 'Soundly',
    slug: 'soundly',
    domain: 'soundly.localhost',
    tagline: 'Earbuds, headphones and speakers for people who love music.',
    supportEmail: 'hello@soundly.test',
    categories: ['headphones', 'wireless-earbuds', 'bluetooth-speaker'],
    users: [
      {
        email: 'admin@soundly.test',
        password: 'admin12345',
        name: 'Soundly Admin',
        role: 'STORE_ADMIN',
      },
    ],
  },
] as const;

export const categories = [
  {
    name: 'Headphones',
    slug: 'headphones',
    imageUrl:
      'https://cdn.pixabay.com/photo/2020/09/17/00/30/headphones-5577707_1280.jpg',
  },
  {
    name: 'Smart Watch',
    slug: 'smart-watch',
    imageUrl:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTdw4M28fF1knGemfS2mIrOrJrm5aAUyci0jA&s',
  },
  {
    name: 'Wireless Earbuds',
    slug: 'wireless-earbuds',
    imageUrl:
      'https://5.imimg.com/data5/SELLER/Default/2023/1/QT/YI/GQ/99197044/black-wireless-earbuds-500x500.png',
  },
  {
    name: 'Bluetooth Speaker',
    slug: 'bluetooth-speaker',
    imageUrl:
      'https://th.bing.com/th/id/OIP.ElsHsGncnQrv83nDTnQBuAHaEK?cb=iwp2&rs=1&pid=ImgDetMain',
  },
  {
    name: 'Wired Earphone',
    slug: 'wired-earphone',
    imageUrl:
      'https://img.freepik.com/premium-photo/pair-earphones-with-black-background_662214-201957.jpg',
  },
];

// price is in rupees here, the seed script converts it to paise
export const products = [
  {
    title: 'Apple Watch Series 10',
    category: 'smart-watch',
    price: 56900,
    imageUrl:
      'https://store.storeimages.cdn-apple.com/1/as-images.apple.com/is/MXM23ref_FV99_VW_34FR+watch-case-46-aluminum-jetblack-nc-s10_VW_34FR+watch-face-46-aluminum-jetblack-s10_VW_34FR?wid=752&hei=720&bgc=fafafa&trim=1&fmt=p-jpg&qlt=80',
    description:
      'Apple Watch Series 10 [GPS + Cellular 42 mm] with Jet Black Aluminium Case and Black Sport Band. Fitness tracker, ECG app, always-on Retina display, water resistant.',
  },
  {
    title: 'boAt Stone 352 Pro',
    category: 'bluetooth-speaker',
    price: 1599,
    imageUrl: `${amazon}/71o6CU8MqVL._SY450_.jpg`,
    description:
      '14W signature sound, up to 12 hours playback, RGB LEDs, TWS feature, built-in mic, Bluetooth 5.3, AUX port, IPX5 and Type-C.',
  },
  {
    title: 'boAt Airdopes 311 Pro',
    category: 'wireless-earbuds',
    price: 799,
    imageUrl: `${amazon}/614gbl-O98L._SY450_.jpg`,
    description:
      '50 hours battery, fast charge, dual mics with ENx tech, transparent lid, low latency, IPX4, Bluetooth 5.3.',
  },
  {
    title: 'Mivi SuperPods Immersio',
    category: 'wireless-earbuds',
    price: 2199,
    imageUrl: `${amazon}/71wVgd6atUL._SX569_.jpg`,
    description:
      'Dolby Audio, 3D soundstage, 60 hours playtime, AI ENC, Bluetooth 5.4.',
  },
  {
    title: 'OnePlus Buds 3',
    category: 'wireless-earbuds',
    price: 5499,
    imageUrl: `${amazon}/31riIuaxjmL._SL1000_.jpg`,
    description:
      'Up to 49dB smart adaptive noise cancellation, Hi-Res sound, sliding volume control, 10 minutes charge for 7 hours, up to 44 hours playback.',
  },
  {
    title: 'Apple AirPods 4',
    category: 'wireless-earbuds',
    price: 16990,
    imageUrl: `${amazon}/61oCISLE+PL._SX679_.jpg`,
    description:
      'Active noise cancellation, adaptive audio, transparency mode, personalised spatial audio, USB-C wireless charging case, H2 chip.',
  },
  {
    title: 'Sony MDR-ZX310AP',
    category: 'headphones',
    price: 1309,
    imageUrl: `${amazon}/515GyXy58wL._SY450_.jpg`,
    description: 'Sony ZX Series headband stereo headset with mic, blue.',
  },
  {
    title: 'Cosmic Byte Proteus',
    category: 'headphones',
    price: 2149,
    imageUrl: `${amazon}/51tVVALVrrL._SX679_.jpg`,
    description:
      'Dual input USB and 3.5mm, 7.1 surround sound, RGB LED, ENC microphone, memory foam ear cushions.',
  },
  {
    title: 'Cosmic Byte Inferno',
    category: 'headphones',
    price: 3299,
    imageUrl: `${amazon}/51152MIm7QL._SX679_.jpg`,
    description:
      '2.4GHz wireless + Bluetooth + wired, 20ms latency, 40 hours battery, 50mm driver, ENC microphone.',
  },
  {
    title: 'Noise Halo 2',
    category: 'smart-watch',
    price: 4499,
    imageUrl: `${amazon}/7138OS3wvyL._SX679_.jpg`,
    description:
      'Functional rotating dial, 1.43" AMOLED, stainless steel build, Bluetooth calling, health suite.',
  },
  {
    title: 'boAt Lunar Discovery',
    category: 'smart-watch',
    price: 1499,
    imageUrl: `${amazon}/71Iit7U1S+L._SX679_.jpg`,
    description:
      '1.39" HD display, turn-by-turn navigation, DIY watch face studio, Bluetooth calling, emergency SOS.',
  },
  {
    title: 'Layers Anarc',
    category: 'smart-watch',
    price: 6999,
    imageUrl: `${amazon}/71aOc2EYQTL._SX679_.jpg`,
    description:
      '1.85" AMOLED octagonal display, stainless steel, heart rate and SpO2 monitoring, IP68 water resistant.',
  },
];
