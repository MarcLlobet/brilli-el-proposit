# Brilli el propòsit

Una web per a la nit de Cap d'Any. Cada convidat diu com es diu, quan va néixer i què vol fer el 2027, i la web li diu **on s'ha de posar un brilli, de quin color i per què**.

Tot passa al navegador: no hi ha servidor, i els noms i les dates només es desen al `localStorage` del dispositiu.

## Com es decideix

| Què | D'on surt |
| --- | --- |
| Lloc de la cara | Del primer propòsit. Entre els tres llocs del tema, tria el número del nom. |
| Color | Del segon propòsit (o del primer, si només n'hi ha un). Entre els tres colors, tria l'any personal. |
| Costat | Dia de naixement parell, esquerra; senar, dreta. |
| Blau fosc | Només per a qui fa anys entre el 30 de desembre i el 2 de gener: a la làmina n'hi ha molt pocs. |

Les mateixes dades donen sempre el mateix brilli. Els propòsits escrits a mà es classifiquen per paraules clau, en català i en castellà.

## On és cada cosa

- `src/lib/temes.ts`: propòsits i textos. És el fitxer que cal tocar per canviar el que diu la web.
- `src/lib/brillis.ts`: colors de la làmina i cartell de cada color.
- `src/lib/llocs.ts`: punts de la cara.
- `src/lib/oracle.ts`: la decisió, en funcions pures.
- `src/components/Brillat.tsx`: titulars amb un brilli a cada punt de la «i».

## Fer-la anar

```sh
npm install
npm run dev
npm test
```

Next.js amb exportació estàtica, React i TypeScript. Cada `push` a `main` la publica a GitHub Pages amb GitHub Actions (cal tenir **Settings → Pages → Source: GitHub Actions**).
