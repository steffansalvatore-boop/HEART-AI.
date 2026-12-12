# KINDHEARTED AI — bezplatná česká hlasová varianta

Rozhodnutí uživatele: zatím **bezplatně**, žádné předplatné ani placené API.

## Postup
1. Ponechat stávající SpeechSynthesis jako okamžitý fallback (bez placeného API). Zachovat cs-CZ, rate 1.1, stop.
2. Jako kandidáta pro přirozenější ženský hlas ověřit Piper Kasandra cs-CZ medium (MIT dle PiperHub; nezávisle ověřit licenci souborů/model card před distribucí): https://piperhub.org/model/kasandra-cs-cz-medium/
3. Model běží lokálně, ale jeho provoz na Vercel serverless ani v Android PWA není automaticky zaručen. Ověřit velikost, výkon, paměť, cold start, browser ONNX runtime, dostupnost české fonemizace a rychlost na reálném telefonu.
4. Nenasazovat jako hotové řešení bez funkčního testu. Před nasazením zálohovat uživatelská data a ověřit, že aktuální Vercel deployment skutečně používá stejný zdrojový repozitář.
5. Placené cloudové TTS není povolené. Nevytvářet placené API klíče, nepovolovat automatické fakturování.

## Kritéria převzetí
- Ženský hlas v češtině je srozumitelný.
- Přehrávání a zastavení fungují na Android Chrome/PWA.
- Zrušený požadavek nikdy nespustí starou odpověď.
- Nedojde ke ztrátě chatů a paměti.
- Žádné účtované TTS požadavky.
- Testy v CI i skutečný integrační test projdou.

Vývojová větev zůstává izolovaná; produkce beze změny.
