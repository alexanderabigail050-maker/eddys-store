const shades = {
  "Cream": "#efe2c6",
  "Coffee": "#684432",
  "Black": "#232323",
  "Green": "#22543b",
  "White": "#ffffff"
};
window.KALIKALI_PRODUCTS = Object.entries(shades).map(([color, hex]) => ({
  id: 'body-' + color.toLowerCase(),
  name: 'Loro Piana Body T-shirts',
  category: 'T-shirts',
  image: '/assets/body-' + color.toLowerCase() + '.svg',
  price: 18000,
  sizes: ['L', 'XL', '2XL', '3XL'],
  color,
  colors: [hex],
  description: color + ' Loro Piana Body T-shirts. TSh 18,000 per bundle. Sizes L, XL, 2XL and 3XL.'
}));
