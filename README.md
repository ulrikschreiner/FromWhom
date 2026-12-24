# FromWhom

FromWhom hjælper dig med at huske, hvem der gav hvad til jul, fødselsdag, konfirmation og andre fester. Den danske webapp kan bruges uden en konto.

**[Åbn FromWhom](https://fromwhom.jammycube64.chatgpt.site)**

## Sådan bruger du appen

1. Vælg modtagere og opret en begivenhed.
2. Vælg **Tilføj gave**. Tag et billede eller skriv en beskrivelse.
3. Vælg modtager, og skriv eller vælg en eller flere givere. Med **Gem og tag næste** kan du registrere flere gaver i træk.
4. Brug **Bytteliste** til butikker og frister. På **Takkeliste** kan du markere, hvem du har takket.

Du kan gense introduktionen under **Indstillinger → Gense intro**. Her finder du også temaer, sikkerhedskopi og feedback. Ønskeskyen er en interesseundersøgelse.

## Lagring og sikkerhedskopi

Gaver, billeder og feedback ligger lokalt i browserens IndexedDB. Hver enhed og webadresse har egne data. En kopi af koden på GitHub indeholder ingen brugeres gaver.

Vælg **Indstillinger → Hent sikkerhedskopi** før du rydder browserdata eller skifter enhed eller adresse. Kopien indeholder billeder og er ukrypteret. Gem den privat. **Gendan sikkerhedskopi** erstatter lokale data efter bekræftelse. CSV-eksport er kun en oversigt.

## Kør lokalt

Kør følgende i projektets rod med Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Åbn [localhost:8000](http://localhost:8000/). På Windows kan du bruge `py -m http.server 8000 --bind 127.0.0.1`. Der er ingen pakker at installere og intet byggetrin.

## Projektfiler

- `index.html`, `app.js` og `style.css` indeholder startside, funktioner og design.
- `gift.png`, `kop.png` og `papir.png` bruges til introduktion, appikon og anledninger.
- `manifest.webmanifest` og `sw.js` styrer installation og offlinefiler. Brug HTTPS ved udgivelse.
- `tests/app.test.mjs` kontrollerer bl.a. filer, gaveantal og delvis bytning. Kør `node --test tests/app.test.mjs` med Node.js 24.

## Udgivelse

Version 0.5 fjerner registrering og visning af beløb, også fra CSV. Kontanter, MobilePay og gavekort kan fortsat registreres som typer uden beløb. Ældre sikkerhedskopier kan gendannes; tidligere beløbsfelter udelades fra nye gemninger og kopier. Den offentlige app kører på ChatGPT Sites. Der er ingen automatisk synkronisering mellem de to. Opdatér begge steder ved en ny udgivelse og skift cacheversion i `sw.js`, når offlinefiler ændres.
