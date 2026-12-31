# Brilli el propòsit

Una web per a la nit de Cap d'Any. Cada convidat diu com es diu, quan va néixer i què vol fer el 2027, i la web li diu **on s'ha de posar un brilli, de quin color i per què**.

Tot passa al navegador: no hi ha servidor, i els noms i les dates només es desen al `localStorage` del dispositiu.

## Com es decideix

| Què             | D’on surt                                                                                                                 |
| --------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Lloc de la cara | Del primer propòsit, segons els dotze palaus de la fisiognomia xinesa: el nas és la riquesa, les temples els viatges…     |
| Color           | De l’element que més falta als signes de l’any, el mes i el dia de naixement. L’explicació el lliga amb l’últim propòsit. |
| Costat          | Any yang, esquerra; any yin, dreta.                                                                                       |
| Vermell         | Per a les cabres, perquè el 2027 és el seu any i porta sort.                                                              |
| Blau fosc       | Només n’hi ha dos: per a qui fa anys entre el 30 de desembre i el 2 de gener.                                             |

Si un color s’ha acabat, en toca el següent que convé. Les mateixes dades i el mateix estoc donen sempre el mateix brilli.

## L’estoc

Les làmines viuen en un gist públic, `brillis.json`: una lletra per brilli i un punt on ja no n’hi ha. Els convidats només el llegeixen. Qui reparteix obre `/taulell`, hi posa una clau de GitHub que només pot escriure gists i edita la làmina perquè sigui igual que la de debò: treu brillis, els torna o els canvia de color. També pot afegir una làmina nova, o tornar a llegir la que té, a partir d’una foto. La clau es desa en aquell navegador i no és enlloc del codi. Si el gist no existeix, el taulell el crea.

Demanar un brilli no resta res: només compta el que es toca al taulell. Sense connexió, els convidats fan servir l’última làmina llegida, i el taulell guarda els canvis fins que els pot desar.

### Els brillis de tothom

Els convidats no poden escriure al gist. El resultat ensenya un QR que obre el taulell amb les seves dades; qui reparteix l’escaneja, toca el brilli que dona i la persona queda apuntada. Hi consta el color que s’endú, encara que no sigui el que li havia tocat. `/lamina` ensenya aquesta llista a tothom.

El gist és públic. Hi van el nom, el color i el lloc de la cara, i el propòsit només si la persona ho marca; mai la data de naixement. Per esborrar-ho tot, historial inclòs, cal eliminar el gist.

## On és cada cosa

- `src/lib/temes.ts`: propòsits, palaus i textos. És el fitxer que cal tocar per canviar el que diu la web.
- `src/lib/astres.ts`: animal, elements i calendari xinès.
- `src/lib/horoscop.ts`: colors de cada element i sort de cada animal el 2027.
- `src/lib/lamina.ts`: la làmina de debò, brilli per brilli.
- `src/lib/oracle.ts`: la decisió, en funcions pures.
- `src/lib/estoc.ts`: lectura i escriptura del gist.
- `src/lib/posats.ts`: a qui s’ha donat cada brilli, i el QR.
- `src/lib/detecta.ts`: troba la quadrícula i els colors dels brillis en una foto, tot al navegador.

## Fer-la anar

```sh
npm install
npm run dev
```

`npm install` també prepara [semantic-git](https://github.com/MarcLlobet/semantic-git): `git feat`, `git fix`, `git docs`, `git test`, `git ci` i `git chore` escriuen el commit amb el format bo, i qualsevol altre es rebutja.

## Comprovacions

`npm run check` passa el mateix que la CI:

| Ordre                   | Què mira                                                                                      |
| ----------------------- | --------------------------------------------------------------------------------------------- |
| `npm run format:check`  | Prettier. `npm run format` ho arregla.                                                        |
| `npm run lint`          | ESLint, amb regles de tipus, React i Next.                                                    |
| `npm run typecheck`     | TypeScript.                                                                                   |
| `npm run ts-only`       | Que no s’hi coli cap fitxer JavaScript, amb [ts-only](https://github.com/MarcLlobet/ts-only). |
| `npm run test:coverage` | Els tests i la cobertura mínima.                                                              |

Els tests són a `test/`. Els de `cami.test.tsx` fan el camí sencer (formulari, resultat, llista i taulell) amb les pantalles de debò; només GitHub és de mentida (`test/ajuda/github.ts`).

Next.js amb exportació estàtica, React i TypeScript. Cada `push` a `main` passa totes les comprovacions i, si van bé, es publica a GitHub Pages (cal tenir **Settings → Pages → Source: GitHub Actions**).
