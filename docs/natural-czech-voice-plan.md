# KINDHEARTED AI — přirozený český hlas (pracovní návrh)

Stav: izolovaná vývojová větev, **nenasazeno**.

## Cíl
- Přirozená česká ženská řeč, rychlé odpovědi a možnost přerušení.
- Zachovat současný chat, přihlášení, paměť a možnost návratu k hlasu zařízení.
- Výchozí osobnost: přátelská, vtipná a upovídaná.
- Předplatné a 15minutový denní limit se budou řešit až po ověření hlasu.

## Technický návrh
1. Ověřit aktuální produkční zdrojový kód (Vercel `voice.html` a `heart-session.js`), jeho návaznost na GitHub a existující autentizaci.
2. Přidat serverovou syntézu řeči (TTS) za **ověřenou uživatelskou relaci**, nikoli veřejný nechráněný endpoint. API klíč jen na serveru.
3. Přenos zvuku postupně, pokud jej zvolený poskytovatel a klient podporují; při chybě přepnout na původní hlas telefonu.
4. Na klientovi zrušit přehrávání při stisku Zastavit či při nové řeči uživatele. Uvolnit mikrofon a audio zdroje.
5. Omezit náklady: kvóty a rychlostní limity na serveru ještě před zpřístupněním veřejnosti. Vyžadovat souhlas vlastníka před aktivací placené služby.
6. Zpracování hlasu a ochranu soukromí popsat v zásadách aplikace.

## Testy před nasazením
- Čeština s diakritikou, čísla, interpunkce, delší věty.
- Přehrání a přerušení v Android Chrome / nainstalované PWA.
- Mikrofon obsazený jinou aplikací; zamítnuté oprávnění.
- Výpadek sítě / chyba TTS: bezpečný návrat na systémový hlas.
- Neautorizovaný přístup k hlasovému API zamítnut.
- Stávající chat, paměť a účet bez regresí.

**Poznámka:** Hlas podobně přirozený jako ChatGPT není zaručený pouhým nastavením rychlosti/výšky. Kvalita češtiny se musí otestovat na reálném zařízení.
