# Anup & Saloni

A scroll-driven Rajasthani wedding invitation for 23–24 February 2027. The illustrations form a layered Three.js diorama. The alternate CSS view works without WebGL.

Run with Node 22.12+ and npm.

    npm ci
    npm run dev

Build with `npm run build` and serve `dist` at the site root. Vercel can use its Vite preset.

Open the menu, enter a guest or family name and select Copy link. A URL ending in `?guest=Mehta+Family` displays a personalised greeting. Names are visible in the URL and editable by recipients. No guest database is required.

Edit the events array in main.js to update the schedule. The music button plays an original synthesised melody. The experience honours reduced motion preferences.
