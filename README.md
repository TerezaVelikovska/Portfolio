# Portfolio Terezy Velikovské

[Otevřít 3D pokoj na GitHub Pages](https://terezavelikovska.github.io/Portfolio/)

[Přehled projektů](https://terezavelikovska.github.io/Portfolio/projekty.html) ·
[Projects in English](https://terezavelikovska.github.io/Portfolio/projects.html)

Statický web v HTML, CSS a JavaScriptu. Zdrojové soubory fungují přímo v prohlížeči.
Pro místní náhled spusť v kořeni projektu `python3 -m http.server 4173` a otevři
[localhost:4173](http://localhost:4173/).

## Jazyk

Každá návštěva začíná česky. V levém horním rohu pokoje vyber **CZ** nebo **ENG**.
Přes Esc se můžeš vrátit do pokoje a změnit jazyk i s otevřeným projektem.
Po návratu na plochu zůstaneš na stejné stránce. Deníček si při přepnutí jazyka
ponechá vlastní položky a rozepsaný text.

V `index.html` jsou překlady u původních textů v atributech `data-en` a
`data-en-label`. Dynamické texty vybírá funkce `t` z `js/language.js`.
Anglické stránky a animace manuálu jsou v `assets/graphics/classic-fitness/en/`.
Obě verze Počítačové grafiky používají stejné české plakáty a etikety.

## Textový přehled projektů

`projekty.html` a `projects.html` jsou samostatné stránky bez JavaScriptu.
Při přidání projektu aktualizuj obě jazykové verze, popis v `index.html`,
seznam `hasPart` v JSON-LD a krátký přehled v `noscript`. Identifikátor
článku odpovídá hodnotě `data-project` na kartě v galerii. Test v
`tests/content.cjs` ověřuje i dostupnost obou přehledů po nasazení.

## Prohlídka pokoje

Po načtení ukazuje šipka na monitor. Kliknutím na něj rovnou otevřeš portfolio.
Nápovědu skryješ také klávesou Esc, kliknutím do pokoje nebo posunutím pohledu prstem.
Při přepnutí jazyka se přeloží a po návratu z plochy už se nezobrazí.

Monitor a papír pulzují světle žlutě, dokud každý z nich poprvé neotevřeš.
Při omezení pohybu je svit stálý. Po obnovení stránky se obě nápovědy vrátí.

Pohnutím myši k okraji obrazovky se pohled nepatrně posune. Najeď na sklo monitoru
a klikni, klepni na něj prstem nebo ho vyber tabulátorem a stiskni Enter.
Přes Esc nebo tlačítko vpravo nahoře se vrátíš ke stolu. Monitor zůstane svítit
a dál ukazuje stejnou plochu včetně otevřených oken. Stav se resetuje po načtení stránky.

Kliknutím na papír **O mně** si přečteš krátké představení v jazyce vybraném v pokoji.
Z dálky vidíš náčrt těchto řádků. `js/paper.js` získá jejich polohu a délku přímo
z textu v `#letter` a při změně jazyka či velikosti okna náčrt překreslí.
Dalším kliknutím nebo přes Esc se vrátíš ke stolu. Na úzkém mobilním displeji
lze tažením po volném místě prohlédnout i obě strany stolu.

Černým vypínačem na podstavci krémové lampy vpravo za fotkami rozsvítíš nebo zhasneš.
Lampa zůstane ve zvoleném stavu i po návratu z plochy počítače.
Přejetím prstem doleva na úzkém displeji uvidíš věšák s taškou a lezečkami,
koš a skateboard opřený o stěnu. Přejetím doprava se dostaneš k sedacímu vaku.

Geometrii z Blenderu ukládá `assets/room/room.bin` v bezeztrátovém formátu RMG1
s kompresí gzip. WebGL 2 vykreslí
pokoj jedním voláním, jen při změně pohledu nebo světla. V souboru `light.webp`
je v RGB osvětlení místnosti a v alfa kanálu příspěvek zapnuté obrazovky.
`lamp.webp` obsahuje předpočítané stíny lampy pro otevřené a zavřené víko
gramofonu. Drobnější předměty používají světlo uložené přímo ve vrcholech.
Levá polovina textury `gear.webp` (512 × 288 px) patří tašce, lezečkám, obalu
první desky, skříni počítače a kabelu. Vpravo je látka sedacího vaku, barvy koše
a potisk skateboardu z fotografií skutečné desky. Kolečka a osy mají vlastní geometrii.
Figurky Killjoy a Cole ZX, tři svazky mangy na polici, osm karet Pokémon na zdi
a plechovka Bloxy Cola vedle sluchátek využívají volné místo v textuře `surfaces.webp`.
Stejnou texturu používá pět polaroidů nad gramofonem (každý 44 × 44 pixelů)
i obě fotky pejska vedle lampy (64 × 36 a 44 × 64 pixelů). Původní fotografie
v repozitáři nejsou.
Bez WebGL 2 nebo podpory dekomprese se podle stavu vypínače prolínají
snímky stejné scény `desk.webp` a `desk-lit.webp`.

Pohyb a ovládání pokoje řídí `js/room.js`. Projekci plochy i polohu tlačítek
počítá `js/room-camera.js`. V prohlížečích s podporou OffscreenCanvas vykresluje
pokoj samostatné vlákno `js/room-worker.js`. Modul `js/room-display.js` předává
prohlížeči hotový snímek spolu s odpovídajícími ovládacími prvky. Během kreslení
uchovává jen nejnovější požadovanou polohu kamery. Pokud prohlížeč vykreslování
ve vlákně nepodporuje, použije stejný WebGL kód na hlavním vlákně.
Obě cesty sdílejí `js/room-renderer.js` a `js/room-shaders.js`.

Na popisky interaktivních objektů použij třídu `.interaction-label` s písmem Tereza Hand z autorského rukopisu.

## Ovládání

Na ploše jsou tři ikony. **Grafika**, **Školní projekty** a **Hello World** otevřou svá okna
jedním kliknutím, klepnutím nebo klávesou Enter. Stejně je obnovíš po minimalizaci.
Animaci spustíš najetím myší,
přidržením prstu nebo přechodem tabulátorem. Při omezení pohybu v systému
se zvýrazní jen obrázek. Popisek se při najetí nemění.

Ikonu přesuň tažením myší nebo prstem. Pokud ji pustíš na obsazeném místě,
přesune se na nejbližší volné místo. Rozložení se přizpůsobí velikosti plochy.
Po obnovení stránky se ikony vrátí na původní místa.

Okno v běžné velikosti se přesouvá myší nebo prstem za modrou lištu. Z klávesnice přejdi
tabulátorem na lištu a použij šipky. Se Shiftem se okno posune po jednom pixelu.
Při minimalizaci se okno plynule zúží do své položky ve spodní liště.
Kliknutím na ni se vrátí na původní místo. Tlačítka X a Hello!
okno zavřou. Obnovení stránky vrátí výchozí rozložení.

### Start

Grafika nabídky je původní soubor `assets/nabidka.svg`. Každý řádek má vlastní
tlačítko. Nabídku lze ovládat také šipkami, Enterem a klávesou Esc.

- **Turn off** ukončí práci na ploše a vrátí se do pokoje se zhasnutým monitorem.
- **Restart** zavře okna, obnoví rozložení ikon a znovu zapne plochu.
- **Credits** otevře okno s autory, zdroji, licencemi a přehledem úprav.

Kliknutí myší je slyšet jen uvnitř otevřeného monitoru. V pokoji a při prohlížení
papíru je tiché. Ikona reproduktoru vlevo nahoře zvuk vypíná a zapíná.
Při první návštěvě je zvuk zapnutý. Prohlížeč si volbu zapamatuje,
pokud má web povolené místní úložiště.

## Školní projekty a Grafika

Obě galerie vyplní celou obrazovku monitoru. Křížek vpravo nahoře vrátí
pracovní plochu se spodní lištou. Klávesou Esc se dál vracíš ke stolu.
Grafika řadí projekty po třech. Na užších displejích se vejdou dva nebo jeden.
Kliknutím na obálku Classic Fitness otevřeš všech 17 stran. Strany 15 a 16
přehrávají animace loga ve smyčce, dokud jsou vidět. Kliknutím můžeš animaci
pozastavit a opět spustit. Ostatní stránky používají SVG pro vektorovou
grafiku a AVIF pro stránky s fotografiemi. Na ploše se manuál předem nestahuje.

V obou galeriích funguje kolečko, dotyk, tažení jezdce i přidržení šipek.
Klávesy ↑ a ↓ posunou obsah po menších krocích, ← a → listují manuálem.
Číslo stránky otevře seznam kapitol. Tlačítka − a + upraví přiblížení
a tlačítko Zpět vrátí přehled projektů.

### Cestovní deníček

Ve Školních projektech otevři kartu **Android aplikace** s Cestovním deníčkem. Volbou **Vyzkoušet aplikaci**
přejdeš z animované obálky rovnou ke kategoriím na třetí straně. Na druhé
straně jsou statické náhledy úvodních obrazovek. Tlačítkem **Spustit od začátku**
pod telefonem na třetí straně si projdeš celý úvod. Na čtvrté straně najdeš ilustrace.
Položky zůstávají jen v paměti do zavření projektu. Formulář nic neodesílá.

Webovou ukázku podle původní aplikace pro Android řídí `js/travel-diary.js`.
Výchozí seznamy, ilustrace a rozvržení obsahuje `js/diary-views.js`.
Modul, styly a animace se načítají až při otevření projektu. Ilustrace, ikony,
úvodní animaci převedenou z Lottie do SVG a písmo Manrope s licencí najdeš
v `assets/school/cestovni-denicek/`. APK a zdroje pro Android se nepublikují.
Ovládání v místním náhledu ověříš příkazem
`node tests/diary.cjs http://127.0.0.1:4173/ chromium`.

### Počítačová grafika

Druhá karta ve Školních projektech obsahuje pět stran s plakáty a etiketami
Aqualora. Kliknutím na obrázek otevřeš detail. Mezi 18 obrázky se posouváš
šipkami nebo tahem prstu. Lupa přepíná zvětšení a Esc zavře detail.

Rozvržení a výřezy řídí `js/school-art.js`. V adresáři
`assets/school/pocitacova-grafika/` jsou původní obrázky WebP z HTML,
náhled první strany PDF a styly galerie. Obrázky se načítají postupně
při procházení projektu.

### Classic Fitness

Pro další manuál přidej kartu do `.project-grid` v `index.html` a pod stejným
klíčem jako `data-project` doplň seznam stran do `projects` v `js/projects.js`.
Čtečku obsluhuje `js/gallery.js`, její posuvník `js/gallery-scrollbar.js`.
Složka `assets/graphics/<klíč>/` obsahuje náhled `cover.webp` a číslované
strany od 01. Pole `photos` a `videos` určují čísla AVIF a MP4, zbytek je SVG.
Při přečíslování stran zvyš `revision`, aby prohlížeč načetl správné soubory.

## Video

Přehrávání spustíš tlačítkem Play. Kliknutím na obraz přepínáš přehrávání
a pauzu. Stop vrátí čas na nulu. Šipky posouvají čas o 5 sekund nebo na začátek
a konec. Horní jezdec ovládá čas, spodní hlasitost videa. Při minimalizaci
přehrávání pokračuje. Dvojklikem na modrou lištu nebo tlačítkem se čtverečkem
okno zvětšíš na celou plochu a stejným způsobem ho zase zmenšíš.

Dokud přehrávač nemá zdroj videa, jeho ikona se v obou jazycích skryje.
Pro obnovení ulož nahrávku do `assets/video.mp4` a v `index.html` přidej prvku
`<video>` v okně `#video` atribut `src="./assets/video.mp4"`. Ikona se automaticky
vrátí mezi Školní projekty a Hello World.
Skript `js/player.js` pak používá skutečnou délku, čas i zvuk nahrávky.
Původní návrh je v `sources/video_me.svg`, samostatná tlačítka a nadpis
v `assets/player.svg`. Rozložení přehrávače uprav v `css/player.css`.

## Kde co upravit

- `index.html` obsahuje plochu, jednotlivá okna a spodní lištu.
- `css/desktop.css` určuje ořez tapety, bezpečné okraje, lištu a kurzory. U kurzorů
  jsou za URL uvedené souřadnice aktivního bodu. Přesýpací hodiny jsou připravené
  pro prvky s `aria-busy="true"`.
- `css/windows.css` obsahuje rozměry okna, barvy, stavy tlačítek a úpravy pro dotyk.
- `css/crt.css` začíná proměnnými pro řádky (`--scanline`), RGB masku
  (`--phosphor`), ztmavení okrajů (`--vignette`), odlesk (`--glass-light`),
  záři (`--bloom-size`), kolísání jasu (`--flicker`), barevný posun textu
  (`--rgb-shift`) a délku zapnutí (`--power-time`). Systémová volba omezení
  pohybu vypne animaci zapnutí, kolísání jasu i animace minimalizace a obnovení.
- `assets/desktop.webp` je tapeta z Desktop.svg v původním rozlišení 1170 × 832
  převedená do WebP s kvalitou 95. Cestu určuje `data-src` u obrázku `.wallpaper`
  v HTML. Tapeta se začíná načítat při prvním zájmu o monitor.
  Grafika Start a ikony jsou samostatné části dodaných SVG. `assets/cursors/`
  obsahuje optimalizované PNG. Písmo `assets/world.woff` obsahuje jen znaky
  z předlohy Hello world.svg. Pro delší české texty použij systémové písmo
  nebo doplň plnou znakovou sadu.
- `js/main.js` propojuje pokoj a plochu. `js/desktop.js` ovládá načtení
  plochy, zapnutí, vypnutí a restart. `js/motion.js` sdílí funkce pro animace
  a nastavení omezeného pohybu. `js/window-manager.js`
  spravuje pozici, pořadí, tlačítka, přesouvání, změny rozměrů a dolní lištu.
- `js/sound.js` přehrává `assets/click.mp3` a přepíná ikony `sound_on.svg`
  a `sound_off.svg`. Při optimalizaci ponech dodané soubory beze změny
  a zachovej přesné znění textů včetně velikosti písmen a interpunkce.

## Úpravy ikon

- V `css/icon-animations.css` nastav `--cycle` pro konkrétní ikonu v sekundách,
  `--float-time` pro dobu levitace, `--lift` pro zdvih a `--return-ms` pro návrat
  v milisekundách. Procenta v `@keyframes` určují jednotlivé fáze.
- V `css/desktop-icons.css` se nastavují rozměry mřížky (`--slot`) a obrázků
  (`--size`). Popisky v HTML používají místní písmo Pixelify Sans 600
  z balíčku @fontsource/pixelify-sans 5.3.1 s českými znaky ze sady latin-ext.
  Licence je v `assets/Pixelify-Sans-OFL.txt`.
- Původní SVG v `sources/icons/` uchovávej beze změny. Na web se posílají
  jen kopie z `assets/icons/`. Sousední políčka stejné barvy jsou v nich spojená
  do cest. Pohyblivé skupiny mají vlastní třídy. Jedna jednotka v SVG odpovídá
  jednomu políčku kresby. Bod uchycení se nastavuje přes `transform-origin`.
- `js/desktop-icons.js` vkládá SVG do stránky, obsluhuje vstupy a vrací kresby
  do klidové polohy pomocí Web Animations API. Funkce `enableIconDrag` v `js/icon-drag.js` zajišťuje
  tažení ikon a odděluje ho od kliknutí. Glóbus používá dvojici polokoulí
  vedle sebe v jednom bezeztrátovém PNG. Vlevo je původní mapa po odstranění
  průhledných okrajů, vpravo dokreslená odvrácená strana. Canvas přepočítává
  zeměpisnou délku podle šířky každého řádku pouze během otáčení.

Pro další ikonu zkopíruj tlačítko `.shortcut` s prázdným prvkem `.art`,
uprav popisek a nastav `data-icon` podle názvu souboru v `assets/icons/` bez
přípony SVG. Používej vlastní prověřené SVG s jedinečnými ID. Levitace,
kurzor a přístup z klávesnice fungují automaticky. Vlastní pohyb částí
přidej pod selektor `.running` a doplň kontrolu do `tests/icons.cjs`.

## Přidání okna

V `.desktop` zkopíruj sekci `.window`. Změň její `id`, název v `data-task`,
text a `id` nadpisu i odpovídající `aria-labelledby`. Nech záhlaví `.titlebar`
a tlačítka s `data-action="minimize"` a `data-action="close"`. Doplň vlastní obsah
do `.window-body` a nahraď třídu `greeting` vlastní třídou. Případné další ovládací
prvky v záhlaví mohou vyloučit tažení atributem `data-no-drag`.

Při načtení se automaticky zaregistrují jen viditelná okna.
Okno, které má čekat na kliknutí, opatři atributem `hidden` a tlačítku
ikony dej do `aria-controls` hodnotu `id` tohoto okna. Pro možnost zvětšení
přidej do titulku tlačítko s `data-action="maximize"` podle přehrávače.
Nově vložené nebo zavřené okno otevřeš voláním `manager.open(element)`.
Pro změnu šířky konkrétního okna nastav jeho CSS proměnnou `--window-width`.

## Publikování a ověření

Po odeslání do větve `main` sestaví GitHub Actions web, publikuje složku
`_site/` na Pages a otestuje výslednou adresu v Chromu. Větev `optimization`
pouští testy v Chromiu, Firefoxu a WebKitu bez publikování. Nastavení je
v `.github/workflows/pages.yml`.

Skript `tools/build.mjs` zkopíruje obrázky a další soubory z `assets/`,
vynechá nepoužité ikony, sestaví `js/main.js`, `js/room-worker.js` a styly
a upraví cesty v kopii
`index.html`. Názvy balíčků závisí na jejich obsahu. Úpravy dělej ve zdrojových
souborech, složku `_site/` do Gitu nepřidávej.

Při úpravě potisku nahraď `gear.webp` i oba snímky pokoje (`desk.webp` a
`desk-lit.webp`). Při sestavení dostane každý z nich název podle svého obsahu.
Po publikování test porovná obsah všech tří souborů z Pages s verzí v Gitu.

Pro místní kontrolu produkční verze použij Node.js 22 nebo novější.

```sh
npm ci --ignore-scripts
npm run format:check
npm run build
python3 -m http.server 4173 --directory _site
```

Ve druhém terminálu spusť `npm test` s nainstalovaným Chromem. Pro jinou
cestu k Chromiu nastav proměnnou `CHROME_BIN`. Test dotyku a otočení displeje
spustíš příkazem `npm run test:mobile -- http://127.0.0.1:4173/ webkit`.
Místo `webkit` lze zadat `firefox` nebo `chromium`. Příslušný prohlížeč pro
Playwright stáhneš např. přes `node node_modules/playwright-core/cli.js install webkit`.

## Geometrie pokoje

`js/room-geometry.js` rozbaluje data do původního pořadí bajtů před předáním
do WebGL. Při sestavení se v kopii pro web seřadí vrcholy podle prvního
použití. Původní soubor zůstává beze změny. Kontrola porovná u každého
trojúhelníku všechny atributy každého vrcholu a ověří bezeztrátové rozbalení.

```sh
node tools/room-geometry.mjs
node tools/room-geometry.mjs unpack assets/room/room.bin raw.bin
node tools/room-geometry.mjs pack raw.bin assets/room/room.bin
```

## Autoři 3D modelů

Oba jazyky uprav v `js/credits-data.js`. Příkaz `npm run credits` vytvoří oba
textové seznamy. Při `npm run build` se zkontroluje, že jsou aktuální.

[Autoři, zdroje a popis úprav](assets/room/credits.txt) jsou dostupní i na ploše přes
**Start → Credits**. Použité modely ze Sketchfabu mají licenci
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
Černý stůl vychází z rozměrů UTESPELARE. Bedýnka s deskami je vlastní
nízkopolygonový model podle skenu od Ellipsoid.
Černobílá ilustrace na první desce vychází z dodaného snímku obalu alba.
