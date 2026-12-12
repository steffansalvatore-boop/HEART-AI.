# Implementační rozhodnutí: skutečný browser Piper runtime

Pro ověření Kasandry použít open-source browser implementaci https://github.com/piper-tts/piper-tts.github.io (ne katalog @realtimex, který Kasandru neobsahuje).

Projekt deklaruje úplný řetězec eSpeak-NG WASM + ONNX Runtime Web + Piper model a API:
```js
const engine = await Piper.createEngine(modelUrl, configUrl);
const pcm = await engine.speak('Ahoj, já jsem Kasandra.', {lengthScale: 1.0});
await Piper.playPcm(pcm, engine.sampleRate);
```
Model a konfiguraci použít z `experimental/kasandra-source.js`.

## Co musí být provedeno před nasazením
1. Ověřit licenci, původ a integritu třetích stran, přenést potřebné vendor soubory pod kontrolu projektu; nepoužívat dynamický CDN skript v produkci.
2. Ověřit, že phonemizer skutečně používá `cfg.espeak.voice` pro češtinu a ne jen ASCII nebo naivní dělení řetězce.
3. Na testovací adrese z uživatelského Androidu spustit syntézu s Kasandrou, přehrát WAV, změřit dobu prvního i dalšího přehrání a paměťovou náročnost.
4. Upozornit na první stahování modelu (~60.6 MiB) a WASM; neprovádět automaticky přes mobilní data.
5. Teprve poté integrovat volitelný hlas do současného nasazení, s vypnutou funkcí ve výchozím stavu a možností návratu.

Dosavadní CI testy používají mocky a neprokazují reálnou syntézu. Není dovoleno označit hlas za hotový jen na základě těchto testů.
