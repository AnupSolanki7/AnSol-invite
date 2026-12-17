# Anup & Saloni

A scroll-driven Rajasthani wedding invitation for 23–24 February 2027. The illustrations form a layered Three.js diorama. The alternate CSS view works without WebGL.

Run with Node 22.12+ and npm.

    npm ci
    npm run dev

Build with `npm run build` and serve `dist` at the site root. Vercel can use its Vite preset.

Open the menu, enter a guest or family name and select Copy link. A URL ending in `?guest=Mehta+Family` displays a personalised greeting. Names are visible in the URL and editable by recipients. No guest database is required.

Edit the events array in main.js to update the schedule. The music button plays an original synthesised melody. The experience honours reduced motion preferences.

## Pre-wedding portraits

Three animated stops use Anup and Saloni’s illustrated Engagement, Haldi and Sangeet portraits. Replace public/memories/1.webp, 2.webp and 3.webp with portrait WebP photos in that order. Aim for a 3:4 crop with faces near the centre. Update the captions and alt text in the memories array in main.js. Only commit photos you want to make public in this repository.

For a private test, open the itinerary menu and choose Preview your own photos. Select up to three images. They stay in that browser tab, disappear on reload and are never included in copied links.
