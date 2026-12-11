# HEART AI – připojení ke skutečné AI

Toto je existující webová aplikace HEART AI a připravené bezpečné serverové API pro Vercel.

## Nasazení
1. Propoj GitHub repozitář s Vercel a nasaď jako **Other** (statický web + serverless API v adresáři `api/`).
2. Vercel AI Gateway používá OIDC při nasazení nebo serverovou proměnnou `AI_GATEWAY_API_KEY`; klíč nikdy nepatří do `index.html`.
3. Použij model `google/gemini-2.5-flash-lite` nebo nastav model pomocí `AI_MODEL`.
4. Ověř `https://<vercel-projekt>/api/health` a následně otestuj chat.
5. Pro již nainstalovanou GitHub Pages aplikaci se URL backendu zapojí až po ověření Vercel nasazení. **Nepřesměrovávat před testem.**

Omezení: Pouze základní chat/překlad. Agentní nástroje, přístup do GitHubu, přihlašování, zabezpečené uživatelské kvóty a veřejné komerční spuštění zatím nejsou hotové. AI Gateway má vlastní ceník a limity.

Upozornění: API je první vývojová verze. Před veřejným provozem je nutné doplnit skutečnou autentizaci uživatelů a limity požadavků.
