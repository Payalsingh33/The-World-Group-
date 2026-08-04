# Using your own images

1. Drag your image files into this folder (`public/images/`) in VS Code.
   Recommended: .webp or .jpg, hero images ~1920px wide, cards ~1200px wide, keep each under ~400 KB.

2. Reference them with a path that starts with `/images/` (NOT `./` and NOT `public/`):

   /images/hero-1.jpg      ->  file at public/images/hero-1.jpg
   /logo-crown.webp        ->  file at public/logo-crown.webp

3. Open `lib/site-data.js` and replace the long Unsplash URLs with your paths:

   HERO_SLIDES  -> image: '/images/hero-1.jpg'
   IMAGES       -> chairman: '/images/chairman.jpg', careers, heritage, presence, cta
   COMPANIES    -> image: '/images/mining.jpg'  (one per company)
   NEWS         -> image: '/images/news-1.jpg'

4. Save the file — the browser hot-reloads instantly. No rebuild, no import statements needed.
