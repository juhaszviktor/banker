# Banker — társasjáték-bankár app (tervdokumentum)

**Dátum:** 2026-08-29
**Státusz:** jóváhagyott terv, implementáció előtt

> Angol verzió: `2026-08-29-banker-design.en.md`.

## 1. Cél és kontextus

Egy egyszerű alkalmazás, amely társasjáték közben kiváltja a papír alapú
könyvelést: a játékosok bankszámláit és hiteleit vezeti. Első céljáték a
**Gazdálkodj okosan!**, de úgy tervezzük, hogy később más játékokra is
használható legyen (bővíthető *game profile* koncepció).

**Vezérelvek:**
- *The simpler the better* — kevés, egyértelmű gomb; a telefonos átláthatóság
  elsődleges.
- Inkrementális építés úgy, hogy **a nulladik lépéstől legyen kézzel fogható,
  megnézhető UI**.
- A bankár tudja, mit csinál és miért — nincs túlzott „gyámkodás".
- Client-only kezdés (nincs backend), de az architektúra készüljön fel a
  későbbi backendre és multiuserre.

## 2. Hatókör (scope)

**Első kör (ez a spec):**
- Egy folyamatban lévő játék, automatikus mentés (localStorage).
- Egy eszköz, egy bankár kezeli az összes játékos számláját.
- Számlák (egyenleg), hitelek (tartozás), teljes tranzakciótörténet.
- Manuális műveletek (a bankár indít mindent; nincs automatikus kör-/kamatkövetés).
- Reszponzív UI: telefon, tablet, monitor.
- Választható nyelv (i18n), kezdetben **angol** és **magyar**.

**Kifejezetten NEM az első körben (de az architektúra készüljön fel rá):**
- Backend, több eszköz, multiuser szinkron.
- Több elmentett játék; export/import fájlba.
- Automatikus kamat- és körkövetés.

## 3. Architektúra és rétegek

Négy réteg, tiszta befelé mutató függőségekkel:

```
UI (React komponensek, reszponzív)
        ↓ hív
Application (hooks/parancsok: felhasználói szándék → esemény)
        ↓ ír/olvas
Domain (esemény-típusok + reducer; tiszta TS, nincs React/böngésző)
        ↓ perzisztál
Persistence (Repository interfész → most LocalStorageRepository)
```

**Fő elvek:**
- A **Domain** réteg tiszta TypeScript — nincs benne React, `window` vagy
  `localStorage`. Önállóan tesztelhető, és 1:1-ben újrahasznosítható egy
  későbbi backendben.
- Az **Application** réteg gyártja az eseményeket a felhasználói szándékból, és
  a `Repository`-n keresztül perzisztál. A React egy `useBank()` hookon át éri el.
- A **Repository** egy interfész (lásd 5. szakasz); ma localStorage-implementáció,
  később HTTP-implementáció ugyanazzal a szerződéssel — a domain és a UI változatlan.
- **Egyetlen igazságforrás:** az események listája. Minden megjelenített szám
  ebből számítódik (nincs UI-ban tárolt „árnyék-egyenleg").

## 4. Domain-modell

**Alapötlet:** minden pénzmozgás „pénz megy A-ból B-be". A **bank** is csak egy
számla. Ezzel egyetlen esemény-típus lefedi a legtöbb műveletet.

**Esemény-típusok (mindössze kettő):**

```ts
type AccountId = string        // egy játékos azonosítója VAGY a "BANK"

interface Transaction {
  kind: 'transaction'
  id: string
  from: AccountId              // lehet "BANK" is
  to: AccountId                // lehet "BANK" is
  amount: number               // pozitív egész/összeg
  note?: string
  at: string                   // ISO időbélyeg
}

interface LoanChange {
  kind: 'loanChange'
  id: string
  player: AccountId
  loanType: string             // a profile egy LoanType-jának azonosítója
  delta: number                // + = hitelfelvétel (tartozás nő), - = törlesztés
  at: string
}

type BankEvent = Transaction | LoanChange
```

**Származtatott állapot (reducer, tiszta függvény):**
- Egy játékos **egyenlege** = kezdő egyenleg + rá vonatkozó tranzakciók
  (bejövő `to` összegek mínusz kimenő `from` összegek).
- Egy játékos **hiteltípusonkénti tartozása** = az adott típusra vonatkozó
  `LoanChange`-ek `delta`-inak összege. A **teljes tartozás** ezek összege.
- A **hitelfelvétel** két hatással jár: `LoanChange {loanType, delta: +X}` **és**
  egy `Transaction {from: 'BANK', to: player, amount: X}`. A törlesztés a fordítottja.
- **Szabály:** egy játékosnak egy adott hiteltípusból egyszerre legfeljebb egy
  aktív hitele lehet — új felvétel csak akkor, ha az adott típus tartozása 0
  (a UI a felvételt letiltja, ha van aktív hitel az adott típusból).

**Game state (perzisztált):**

```ts
interface GameState {
  schemaVersion: number
  profile: GameProfile
  events: BankEvent[]
}

interface LoanType {
  id: string
  name: string                 // pl. "Lakáshitel", "Autóhitel"
}

interface GameProfile {
  players: { id: AccountId; name: string }[]
  loanTypes: LoanType[]        // előre definiált + a felhasználó által szerkeszthető
  startingBalance: number
  currencyLabel: string        // pl. "Ft"
}
```

A `GameProfile` a játék setupját írja le. Az új játék űrlap tetején egy
**játékprofil-választó** (preset) van: minden előre definiált profil beállítja a
**kezdő egyenleget, a pénznemet és a hiteltípusokat**. A profil kiválasztása csak
kitölti a mezőket — utána minden szabadon szerkeszthető. Kezdeti profilok:
**„Gazdálkodj okosan!"** (Ft, játékspecifikus hiteltípusok) és **„Egyéni"**
(általános, fordított alap-hiteltípusokkal). A profillista bővíthető — ez a
bővítési pont a későbbi „más játékok" támogatásához. *(A felhasználó által mentett
saját profilok később jöhetnek.)*

## 5. Tárolás (Repository)

```ts
interface BankRepository {
  load(): GameState | null
  save(state: GameState): void
  clear(): void
}
```

- **Most:** `LocalStorageRepository` — egyetlen kulcs (`banker:current-game`)
  alatt JSON. Minden eseményrögzítés után a teljes állás mentése (a méret
  elhanyagolható egy társasjátéknál).
- **`schemaVersion`** a mentett adatban a későbbi formátum-migrációhoz.
- **Később:** `HttpRepository` ugyanezzel a 3 metódussal; a domain és a UI nem
  változik. Az export/import a `load`/`save` JSON köré épülhet, ha kell.

## 6. Felhasználói felület (reszponzív)

Egy oldal, mobile-first, CSS Grid/Flexbox, nagy érintőfelületek.

- **Telefon:** függőleges lista; minden játékos egy kártya (név, egyenleg,
  tartozás ha van). A kártyára koppintva alsó lapkán (bottom sheet) jönnek elő a
  műveletek, hüvelykujjal elérhető gombokkal.
- **Tablet/monitor:** ugyanazok a kártyák rácsban; a műveletek modálisban vagy
  oldalpanelen. A tranzakciótörténet külön fülön/panelen.

**Minimális műveletkészlet — 3 gomb:**

| Gomb | Mit csinál | Esemény(ek) |
|------|-----------|-------------|
| **Jóváírás / Terhelés** | +/- egy játékosnak a bankkal (fizetés, körbeérés, bírság, kamat — mind ez) | `Transaction` (BANK↔játékos) |
| **Utalás** | egyik játékos → másik játékos | `Transaction` (játékos↔játékos) |
| **Hitel** | hiteltípus választása, felvétel / törlesztés; típusonként max. egy aktív hitel; a lapkán típusonkénti bontás | `LoanChange` + `Transaction` |

**Komponensek:** `PlayerCard`, `ActionSheet` (a 3 művelet űrlapjai),
`NewGameForm`, `HistoryView`, `AppHeader` (új játék / összegzés).

## 6a. Nyelvválasztás (i18n)

- **Támogatott nyelvek kezdetben:** angol (`en`) és magyar (`hu`). A struktúra
  úgy készül, hogy további nyelv egy új szótár hozzáadásával bővíthető.
- **Megoldás (könnyűsúlyú, külső könyvtár nélkül):** a UI-szövegek nyelvenként
  egy egyszerű szótárban (kulcs → fordított szöveg). Egy `LanguageProvider`
  kontextus és egy `useT()` hook adja a fordítást és az aktuális nyelvet a
  komponenseknek. Később lecserélhető teljes i18n-könyvtárra, ha szükség lesz rá.
- **Tárolás és alapérték:** a választott nyelv **eszköz-szintű beállítás**, külön
  localStorage-kulcs alatt (`banker:lang`), nem a `GameState` része. Bármikor
  váltható (nyelvválasztó a fejlécben, zászló-gombokkal — inline SVG, hogy
  minden platformon megbízhatóan jelenjen meg). Első indításkor a böngésző nyelvéből
  tippel: magyar → `hu`, egyébként `en`.
- **Hatókör:** csak a UI-szövegek fordítandók. A felhasználó által megadott
  adatok (játékosnevek, jegyzetek) változatlanok maradnak. A pénznem-felirat a
  `GameProfile.currencyLabel`-ből jön, nem az i18n-ből.

## 7. Hibakezelés

- **Érvénytelen összeg:** nem-pozitív vagy nem-szám összeg nem rögzíthető (gomb
  letiltva). **Negatív egyenleget megengedünk** — társasjátékban valaki
  „mínuszba" mehet; ezt a bankár kezeli, nem az app tiltja.
- **Sérült/hiányzó mentés:** olvashatatlan JSON vagy rossz `schemaVersion` esetén
  az app nem omlik össze — felajánlja az „Új játék" indítását fehér képernyő helyett.
- **Utalás önmagának / üres játékoslista:** egyszerű, egyértelmű tiltás.
- **Visszavonás (undo):** minden felhasználói művelet eseményei közös `op`
  azonosítót kapnak; az undo eltávolítja a legutolsó `op`-hoz tartozó
  eseményeket (1 vagy 2 db), és a reducer újraszámol. Ismételhető (a legutolsó
  művelettől visszafelé), a naplóval együtt perzisztálódik.

## 8. Tesztelés

- **Domain-reducer: egységtesztek (fő hangsúly)** — tiszta TS: egyenleg-számítás
  tranzakciókból, tartozás `LoanChange`-ekből, utalás mindkét oldala, kezdő
  egyenleg, hitelfelvétel kettős hatása. TDD-vel.
- **Repository: egységteszt** localStorage mockkal (mentés/betöltés/sérült adat).
- **UI: néhány komponens-teszt** (React Testing Library) a kritikus folyamatokra
  (új játék, egy tranzakció rögzítése); nem törekszünk teljes lefedettségre.
- **Eszközök:** Vitest + React Testing Library.

## 9. Inkrementális építési sorrend

1. **0. lépés:** projekt-váz (Vite + React + TS) + játékosok/egyenlegek listája
   statikus adatból — azonnal megnézhető UI.
2. Nyelvváltó (en/hu) + i18n-alap (`LanguageProvider`, `useT()`) — a 0. lépés
   szövegei már fordíthatók.
3. Új játék indítása (nevek, kezdő egyenleg) + localStorage mentés/betöltés.
4. Jóváírás/Terhelés művelet.
5. Utalás.
6. Hitel (felvétel/törlesztés + tartozás kijelzés).
7. Tranzakciótörténet nézet.
8. *(opcionális)* PWA telepíthetőség; *(később)* undo, export/import, backend.

## 10. Technológiai stack

- **React + TypeScript + Vite**
- **Vitest + React Testing Library** teszteléshez
- **i18n:** saját könnyűsúlyú megoldás (szótár + `LanguageProvider` + `useT()`),
  külső könyvtár nélkül; en + hu.
- Stílus: CSS (Grid/Flexbox), mobile-first; könyvtárválasztás az implementációs
  tervben pontosítható (pl. sima CSS modul vagy könnyű UI-kit — de nem kötelező).

## 11. Kódolási konvenciók

- **A forráskódban minden komment angolul** — függetlenül a UI nyelvétől. A
  felhasználónak szánt szövegek fordítása az i18n-szótárakban él (6a. szakasz),
  a kód kommentjei nem lokalizáltak.
