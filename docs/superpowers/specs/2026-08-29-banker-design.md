# Banker — társasjáték-bankár app (tervdokumentum)

**Dátum:** 2026-08-29
**Státusz:** jóváhagyott terv, implementáció előtt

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

**Kifejezetten NEM az első körben (de az architektúra készüljön fel rá):**
- Backend, több eszköz, multiuser szinkron.
- Több elmentett játék; export/import fájlba.
- Automatikus kamat- és körkövetés.
- Visszavonás (undo) — helyet hagyunk neki, de nem építjük meg most.
- PWA/offline telepítés — opcionális, a legvégére hagyható.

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
  delta: number                // + = hitelfelvétel (tartozás nő), - = törlesztés
  at: string
}

type BankEvent = Transaction | LoanChange
```

**Származtatott állapot (reducer, tiszta függvény):**
- Egy játékos **egyenlege** = kezdő egyenleg + rá vonatkozó tranzakciók
  (bejövő `to` összegek mínusz kimenő `from` összegek).
- Egy játékos **tartozása** = a rá vonatkozó `LoanChange`-ek `delta`-inak összege.
- A **hitelfelvétel** két hatással jár: `LoanChange {delta: +X}` **és** egy
  `Transaction {from: 'BANK', to: player, amount: X}`. A törlesztés a fordítottja.

**Game state (perzisztált):**

```ts
interface GameState {
  schemaVersion: number
  profile: GameProfile
  events: BankEvent[]
}

interface GameProfile {
  players: { id: AccountId; name: string }[]
  startingBalance: number
  currencyLabel: string        // pl. "Ft"
}
```

A `GameProfile` most minimál (setup-leírás). Ez a bővítési pont a későbbi „más
játékok" támogatásához (előre definiált + felhasználó által módosítható
profilok), de most nem terheljük további mezőkkel.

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
| **Hitel** | felvétel / törlesztés + tartozás kijelzés | `LoanChange` + `Transaction` |

**Komponensek:** `PlayerCard`, `ActionSheet` (a 3 művelet űrlapjai),
`NewGameForm`, `HistoryView`, `AppHeader` (új játék / összegzés).

## 7. Hibakezelés

- **Érvénytelen összeg:** nem-pozitív vagy nem-szám összeg nem rögzíthető (gomb
  letiltva). **Negatív egyenleget megengedünk** — társasjátékban valaki
  „mínuszba" mehet; ezt a bankár kezeli, nem az app tiltja.
- **Sérült/hiányzó mentés:** olvashatatlan JSON vagy rossz `schemaVersion` esetén
  az app nem omlik össze — felajánlja az „Új játék" indítását fehér képernyő helyett.
- **Utalás önmagának / üres játékoslista:** egyszerű, egyértelmű tiltás.
- **Visszavonás (később):** append-only naplónál egy „utolsó művelet
  visszavonása" ellentétes eseménnyel könnyen hozzáadható; helyet hagyunk rá.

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
2. Új játék indítása (nevek, kezdő egyenleg) + localStorage mentés/betöltés.
3. Jóváírás/Terhelés művelet.
4. Utalás.
5. Hitel (felvétel/törlesztés + tartozás kijelzés).
6. Tranzakciótörténet nézet.
7. *(opcionális)* PWA telepíthetőség; *(később)* undo, export/import, backend.

## 10. Technológiai stack

- **React + TypeScript + Vite**
- **Vitest + React Testing Library** teszteléshez
- Stílus: CSS (Grid/Flexbox), mobile-first; könyvtárválasztás az implementációs
  tervben pontosítható (pl. sima CSS modul vagy könnyű UI-kit — de nem kötelező).
