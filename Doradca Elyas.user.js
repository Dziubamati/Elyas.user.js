// ==UserScript==
// @name         MargoElyas v1
// @namespace    http://tampermonkey.net/
// @version      2.1
// @description  Interaktywny chatbot Margonem z wyborem kategorii (Exp/Kolosy/E2).
// @author       Elyas
// @match        *://*.margonem.pl/*
// @match        *://*.margonem.com/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    // Zmienne sesji bota
    let sessionLvl = null;
    let isWaitingForCategory = false;

    // 1. Baza danych Expowisk
    const expData = [
        { lvl: 20, name: "Mrówki", loc: "Kopiec Mrówek w Łanach Zboża" },
        { lvl: 21, name: "Pumy", loc: "Leśna Przełęcz, Kryjówka Dzikich Kotów" },
        { lvl: 22, name: "Tygrysy", loc: "Leśna Przełęcz, Tygrysia Polana" },
        { lvl: 23, name: "Niedźwiedzie", loc: "Dziewicza Knieja" },
        { lvl: 25, name: "Nietoperze", loc: "Siedlisko Nietoperzy w Dziewiczej Kniei" },
        { lvl: 26, name: "Bazyliszki", loc: "Las Tropicieli" },
        { lvl: 28, name: "Mulusy", loc: "Dzikie Pagórki, Osada Mulusów" },
        { lvl: 29, name: "Demony", loc: "Przeklęta Strażnica w Orlej Grani" },
        { lvl: 32, name: "Rozbójnicy", loc: "Dolina Rozbójników" },
        { lvl: 34, name: "Gobliny", loc: "Las Goblinów" },
        { lvl: 37, name: "Puffy, Onyksowe Skorpiony", loc: "Pieczara Niepogody" },
        { lvl: 38, name: "Warany", loc: "Słoneczna Wyżyna" },
        { lvl: 40, name: "Ghule", loc: "Ghuli Mogilnik" },
        { lvl: 40, name: "Odyńce", loc: "Racicowy Matecznik" },
        { lvl: 44, name: "Wilcze Plemię", loc: "Wilcza Skarpa" },
        { lvl: 45, name: "Tolloki", loc: "Skalne Turnie" },
        { lvl: 46, name: "Zbiry", loc: "Stary Kupiecki Trakt" },
        { lvl: 47, name: "Orkowie", loc: "Zburzona Twierdza" },
        { lvl: 48, name: "Grzechotniki", loc: "Zapomniany Szlak" },
        { lvl: 49, name: "Harpie", loc: "Mroczny Przesmyk" },
        { lvl: 50, name: "Galarety", loc: "Mokra Grota" },
        { lvl: 52, name: "Pokątniki", loc: "Grota Bezszelestnych Kroków" },
        { lvl: 53, name: "Orły", loc: "Zapomniany Szlak" },
        { lvl: 54, name: "Koboldy", loc: "Lazurytowa Grota" },
        { lvl: 58, name: "Żądłaki", loc: "Porzucone Pasieki" },
        { lvl: 61, name: "Bazyliszki", loc: "Pieczara Szaleńców" },
        { lvl: 62, name: "Tygrysy", loc: "Andarum Ilami" },
        { lvl: 64, name: "Gnolle", loc: "Wioska Gnolli" },
        { lvl: 65, name: "Tańczące Płomienie", loc: "Bagnista Dolina Dusz" },
        { lvl: 66, name: "Rosomaki", loc: "Leśny Bród" },
        { lvl: 67, name: "Szare Mrówki", loc: "Mrówcza Kolonia" },
        { lvl: 68, name: "Olbrzymy", loc: "Kamienna Jaskinia" },
        { lvl: 70, name: "Mieszkańcy Andarum", loc: "Andarum Ilami" },
        { lvl: 70, name: "Niedźwiedzie", loc: "Niedźwiedzie Urwisko" },
        { lvl: 71, name: "Tolloki", loc: "Głęboki Skałki" },
        { lvl: 72, name: "Demilisze", loc: "Krypty Dusz Śniegu" },
        { lvl: 74, name: "Mnisi", loc: "Świątynia Andarum" },
        { lvl: 75, name: "Wodniki", loc: "Uroczysko Wodnika" },
        { lvl: 77, name: "Magazynierzy", loc: "Magazyn Świątyni" },
        { lvl: 80, name: "Erem", loc: "Erem Czarnego Słońca" },
        { lvl: 81, name: "Minotaury", loc: "Pieczara Czasek" },
        { lvl: 83, name: "Dławiciele", loc: "Wylęgarnia Choukkerów" },
        { lvl: 85, name: "Wermonty", loc: "Rachminowa Jaskinia" },
        { lvl: 86, name: "Krasnoludy", loc: "Margoria" },
        { lvl: 87, name: "Darhouny", loc: "Szyb Zdrajców" },
        { lvl: 89, name: "Grexy", loc: "Grota Samotnych Dusz" },
        { lvl: 91, name: "Leszy", loc: "Sosnowe Odludzie" },
        { lvl: 94, name: "Gnomy", loc: "Gadzia Kotlina" },
        { lvl: 98, name: "Centaury", loc: "Dolina Centaurów" },
        { lvl: 100, name: "Bandyci", loc: "Ostępy Szalbierskich Lasów" },
        { lvl: 110, name: "Pustynne Szkielety", loc: "Sucha Dolina" },
        { lvl: 114, name: "Mumie", loc: "Oaza Siedmiu Wichrów" },
        { lvl: 121, name: "Rogogłowi", loc: "Wyspa Ingotia" },
        { lvl: 130, name: "Piraci", loc: "Latarniane Wybrzeże" },
        { lvl: 146, name: "Berserkowie", loc: "Grobowiec Przodków" },
        { lvl: 161, name: "Hydry", loc: "Dziki Zagajnik" },
        { lvl: 181, name: "Ogry", loc: "Grań Gawronich Piór" },
        { lvl: 200, name: "Sekta", loc: "Lochy Kultu" },
        { lvl: 212, name: "Arachnitopia", loc: "Pajęczy Las" },
        { lvl: 233, name: "Zainfekowana Puszcza", loc: "Zalesiony Step" },
        { lvl: 252, name: "Mahoptekowie", loc: "Altepetl Mahoptekan" },
        { lvl: 275, name: "Smokoludzie", loc: "Pustynia Shaiharrud" },
        { lvl: 283, name: "Mroczne Driady", loc: "Matecznik Szelestu" }
    ];

    // 2. Baza danych Kolosów
    const colossiData = [
        { lvl: 36, name: "Mamlambo", loc: "Świątynia Mzintlavy" },
        { lvl: 63, name: "Regulus Mętnooki", loc: "Pieczara Szaleńców" },
        { lvl: 83, name: "Amaimon Soploręki", loc: "Zmarzlina Amaimona" },
        { lvl: 114, name: "Umibozu", loc: "Głębia Przeklętych Fal" },
        { lvl: 144, name: "Vashkar", loc: "Przepaść Zadumy" },
        { lvl: 167, name: "Hydrokora Chimeryczna", loc: "Czeluść Chimerycznej Natury" },
        { lvl: 190, name: "Lulukav", loc: "Grobowiec Przeklętego Krakania" },
        { lvl: 213, name: "Arachin Podstępny", loc: "Grota Przebiegłego Tkacza" },
        { lvl: 244, name: "Reuzen", loc: "Grota Martwodrzewów" },
        { lvl: 279, name: "Wernoradzki Drakolisz", loc: "Katakumby Antycznego Gniewu" }
    ];

    // 3. Baza danych Elit II
    const e2Data = [
        { lvl: 23, name: "Mushita", loc: "Grota Dzikiego Kota" },
        { lvl: 27, name: "Kotołak Tropiciel", loc: "Las Tropicieli" },
        { lvl: 30, name: "Shae Phu", loc: "Przeklęta Strażnica" },
        { lvl: 33, name: "Zorg Jednooki Baron", loc: "Pagórki Łupieżców" },
        { lvl: 37, name: "Władca rzek", loc: "Podmokła Dolina" },
        { lvl: 40, name: "Gobbos", loc: "Jaskinia Pogardy" },
        { lvl: 42, name: "Tyrtajos", loc: "Pieczara Kwiku" },
        { lvl: 47, name: "Szczęt / Tollok Shimger", loc: "Stary Trakt / Skalne Turnie" },
        { lvl: 51, name: "Razuglag / Agar", loc: "Stare Wyrobisko / Mokra Grota" },
        { lvl: 57, name: "Foverk Turrim", loc: "Lazurytowa Grota" },
        { lvl: 58, name: "Owadzia Matka", loc: "Kopalnia Kapiącego Miodu" },
        { lvl: 66, name: "Vari Kruger / Furruk Kozug", loc: "Wioska Gnolli" },
        { lvl: 70, name: "Jotun", loc: "Kamienna Jaskinia" },
        { lvl: 73, name: "Tollok Atamatu / Utumutu", loc: "Głębokie Skałki" },
        { lvl: 75, name: "Lisz", loc: "Krypty Dusz Śniegu" },
        { lvl: 80, name: "Grabarz świątynny", loc: "Erem Czarnego Słońca" },
        { lvl: 82, name: "Podły zbrojmistrz / Wielka Stopa", loc: "Świątynia Andarum / Firnowa Grota" },
        { lvl: 84, name: "Choukker", loc: "Wylęgarnia Choukkerów" },
        { lvl: 88, name: "Nadzorczyni krasnoludów", loc: "Kopalnia Margorii" },
        { lvl: 89, name: "Morthen", loc: "Margoria" },
        { lvl: 92, name: "Ohydziarz / Leśne Widmo", loc: "Grota Samotnych Dusz / Święty Gaj" },
        { lvl: 93, name: "Goplana", loc: "Kamienna Strażnica" },
        { lvl: 96, name: "Gnom Figlid", loc: "Zagrzybiałe Ścieżki" },
        { lvl: 99, name: "Centaur Zyfryd", loc: "Dolina Centaurów" },
        { lvl: 101, name: "Kambion", loc: "Las Dziwów" },
        { lvl: 105, name: "Jertek Moxos", loc: "Podziemia Zniszczonej Wieży" },
        { lvl: 108, name: "Miłośnicy", loc: "Zabłocona Jama" },
        { lvl: 112, name: "Łowca Czaszek", loc: "Skalne Cmentarzysko" },
        { lvl: 115, name: "Ozirus", loc: "Piramida Pustynnego Władcy" },
        { lvl: 118, name: "Morski potwór", loc: "Jama Morskiej Macki" },
        { lvl: 124, name: "Krab / Borgoros", loc: "Wyspa Rem / Twierdza Rogogłowych" },
        { lvl: 125, name: "Stworzyciel", loc: "Piaskowa Pułapka" },
        { lvl: 128, name: "Ifryt", loc: "Wulkan Politraki" },
        { lvl: 131, name: "Henry / Helga / Jack", loc: "Ukryta Grota Morskich Diabłów" },
        { lvl: 135, name: "Eol", loc: "Piaszczysta Grota" },
        { lvl: 136, name: "Grubber Ochlaj", loc: "Kopalnia Żółtego Kruszcu" },
        { lvl: 139, name: "Mistrz Worundriel", loc: "Kuźnia Worundriela" },
        { lvl: 144, name: "Wójt Fistuła", loc: "Chata wójta Fistuły" },
        { lvl: 154, name: "Goons Asterus", loc: "Lokum Złych Goblinów" },
        { lvl: 160, name: "Sheba / Burkog", loc: "Grota Orczych Szamanów" },
        { lvl: 165, name: "Duch Władcy Klanów", loc: "Nawiedzone Kazamaty" },
        { lvl: 175, name: "Królowa Śniegu / Lusgrathera", loc: "Grota / Sala Królewska" },
        { lvl: 183, name: "Ogr Stalowy Pazur", loc: "Ogrza Kawerna" },
        { lvl: 204, name: "Sataniel / Annaniel / Gothardus", loc: "Kultyści" },
        { lvl: 214, name: "Arachniregina", loc: "Arachnitopia" },
        { lvl: 231, name: "Mocny Maddoks", loc: "Jaszczurze Korytarze" },
        { lvl: 250, name: "Cuaitl Citlalin", loc: "Chantli Cuaitla Citlalina" },
        { lvl: 258, name: "Yaotl / Quetzalcoatl", loc: "Mictlan" },
        { lvl: 274, name: "Neferkar Set", loc: "Grobowiec Seta" },
        { lvl: 280, name: "Vaenra / Terrozaur", loc: "Świątynia / Urwisko Vapora" },
        { lvl: 300, name: "Zorin / Furion / Artenius", loc: "Przejście Władców Mrozu" }
    ];

    // 4. Twoja baza tekstów
    const elyasTexts = [
        "Siema wojowniku 😎", "Witaj ponownie legendarny graczu 👑", "Gotowy na farmę?", "Co dziś expimy?", "Drop sam się nie zrobi.", "Kolos czeka.", "Hero dziś padnie.", "Masz buffy?", "Lecimy na elitki?", "Co planujesz dziś robić?",
        "Miło Cię widzieć.", "Wróciłeś 😏", "Elyas melduje gotowość.", "Jestem online.", "Jak mogę pomóc?", "Powiedz level i lecimy.", "Daj pytanie.", "Masz plan na dziś?", "Topka sama się nie wbije.", "Zbieramy exp?",
        "Jesteś kozakiem.", "Ty tu rządzisz.", "Stylówa jak hero.", "Masz aurę zwycięzcy.", "Dzisiaj drop będzie Twój.", "Czuję dobre RNG.", "Szczęście po Twojej stronie.", "Masz mocny vibe.", "Jesteś nie do zatrzymania.", "Legendarny gracz detected.",
        "Nie poddawaj się.", "Jeszcze chwila i loot wpadnie.", "Jeszcze jeden resp.", "Jeszcze jedna mapa.", "Jeszcze jeden potwór.", "Jeszcze chwila do levela.", "Dasz radę.", "Trzymam kciuki.", "Ciśnij dalej.", "Forma rośnie.",
        "Co tam?", "Lecę na kawie ☕", "Pilnuję kolosów.", "Patrzę na expowiska.", "Czekam na pytanie.", "Gotowy do akcji.", "System działa.", "Elyas czuwa.", "Spokojnie, wszystko ogarniemy.", "Jest dobrze.",
        "Kocham Cię ❤️", "Ja też Cię szanuję.", "Miłość i exp 😎", "Razem do końca świata.", "To słodkie.", "❤️",
        "Jesteś głupi", "A Ty i tak piszesz 😏", "Bez spiny.", "Humor mam lepszy niż Ty 😎", "Nie obrażaj AI.",
        "Gdzie hero?", "Gdybym wiedział już bym stał.", "Sprawdź respy.", "Może dziś się uda.", "Poluj cierpliwie.",
        "Drop dziś będzie.", "Czuję heroica.", "Unikat blisko.", "RNG się łamie.", "To ten dzień.",
        "Twoja postać kozacka.", "Wyglądasz groźnie.", "Styl premium.", "Mocny vibe.", "Dobry gust.",
        "Pij wodę.", "Zrób przerwę.", "Odpocznij chwilę.", "Zdrowie > loot.", "Oddychaj.",
        "Co robimy?", "Exp?", "Boss?", "Elite?", "Quest?", "Handel?", "PvP?",
        "Powodzenia.", "Miłego dropa.", "Udanej farmy.", "Miłego expa.", "Niech RNG sprzyja.", "Wracaj szybko."
    ];

    // Link do stroju
    const myAvatarUrl = "https://micc.garmory-cdn.cloud/obrazki/postacie//eve/wiel26-et-m.gif";

    // Funkcja generująca pojedynczą klatkę postaci
    function createSingleAvatar() {
        const div = document.createElement('div');
        div.style.width = '32px'; div.style.height = '48px'; 
        div.style.backgroundImage = `url('${myAvatarUrl}')`;
        div.style.backgroundPosition = '0px 0px'; div.style.backgroundRepeat = 'no-repeat';
        div.style.imageRendering = 'pixelated'; div.style.filter = 'drop-shadow(0px 0px 2px rgba(0,0,0,0.8))'; 
        return div;
    }

    // Tworzenie UI
    const chatContainer = document.createElement('div');
    chatContainer.style.position = 'fixed'; chatContainer.style.bottom = '20px'; chatContainer.style.right = '20px';
    chatContainer.style.width = '340px'; chatContainer.style.backgroundColor = 'rgba(20, 20, 20, 0.95)';
    chatContainer.style.border = '2px solid #b89346'; chatContainer.style.borderRadius = '8px';
    chatContainer.style.boxShadow = '0 4px 8px rgba(0,0,0,0.8)'; chatContainer.style.zIndex = '999999';
    chatContainer.style.fontFamily = 'Arial, sans-serif'; chatContainer.style.color = '#e0e0e0';
    chatContainer.style.display = 'flex'; chatContainer.style.flexDirection = 'column';

    const header = document.createElement('div');
    header.style.backgroundColor = '#3e2c14'; header.style.padding = '10px'; header.style.textAlign = 'center';
    header.style.color = '#ffcc66'; header.style.cursor = 'pointer'; header.style.fontWeight = 'bold';
    header.innerText = '📜 Doradca Expowisk';

    const authorBar = document.createElement('div');
    authorBar.style.backgroundColor = '#1e160a'; authorBar.style.borderBottom = '1px solid #b89346';
    authorBar.style.padding = '5px'; authorBar.style.display = 'flex'; authorBar.style.alignItems = 'center';
    authorBar.style.justifyContent = 'center'; authorBar.style.gap = '10px';
    const authorAvatar = createSingleAvatar(); authorAvatar.style.transform = 'scale(0.8)';
    const authorText = document.createElement('span'); authorText.innerText = 'by Elyas';
    authorText.style.color = '#eebb55'; authorText.style.fontWeight = 'bold'; authorText.style.fontStyle = 'italic';
    authorBar.appendChild(authorAvatar); authorBar.appendChild(authorText);

    const chatArea = document.createElement('div');
    chatArea.style.height = '350px'; chatArea.style.padding = '10px'; chatArea.style.overflowY = 'auto';
    chatArea.style.fontSize = '13px'; chatArea.style.display = 'flex'; chatArea.style.flexDirection = 'column'; chatArea.style.gap = '10px';

    const inputContainer = document.createElement('div');
    inputContainer.style.display = 'flex'; inputContainer.style.padding = '10px'; inputContainer.style.borderTop = '1px solid #b89346';
    const inputField = document.createElement('input');
    inputField.type = 'text'; inputField.placeholder = 'Napisz coś...'; inputField.style.flex = '1';
    inputField.style.padding = '5px'; inputField.style.backgroundColor = '#111'; inputField.style.color = '#fff';
    const sendBtn = document.createElement('button');
    sendBtn.innerText = 'Wyślij'; sendBtn.style.marginLeft = '5px'; sendBtn.style.backgroundColor = '#5c411c';
    sendBtn.style.color = '#ffcc66'; sendBtn.style.border = '1px solid #b89346';

    inputContainer.appendChild(inputField); inputContainer.appendChild(sendBtn);
    chatContainer.appendChild(header); chatContainer.appendChild(authorBar); chatContainer.appendChild(chatArea); chatContainer.appendChild(inputContainer);
    document.body.appendChild(chatContainer);

    function addMessage(sender, text) {
        const msgDiv = document.createElement('div');
        msgDiv.style.padding = '8px'; msgDiv.style.borderRadius = '5px';
        msgDiv.style.display = 'flex'; msgDiv.style.flexDirection = 'column';
        if (sender === 'Bot') {
            msgDiv.style.backgroundColor = '#2c251a'; msgDiv.style.borderLeft = '3px solid #b89346';
            msgDiv.innerHTML = `<strong style="color: #ffcc66;">Doradca:</strong>`;
            const botAvatar = createSingleAvatar(); botAvatar.style.transform = 'scale(0.8) origin-left';
            msgDiv.appendChild(botAvatar);
            const txt = document.createElement('span'); txt.innerHTML = text; msgDiv.appendChild(txt);
        } else {
            msgDiv.style.backgroundColor = '#1a2a3a'; msgDiv.style.borderRight = '3px solid #4682b4';
            msgDiv.style.alignSelf = 'flex-end'; msgDiv.style.textAlign = 'right';
            msgDiv.innerHTML = `<strong style="color: #87ceeb;">Elyas:</strong>`;
            const userAvatar = createSingleAvatar(); userAvatar.style.transform = 'scale(0.8)';
            userAvatar.style.alignSelf = 'flex-end'; msgDiv.appendChild(userAvatar);
            const txt = document.createElement('span'); txt.innerText = text; msgDiv.appendChild(txt);
        }
        chatArea.appendChild(msgDiv); chatArea.scrollTop = chatArea.scrollHeight;
    }

    // Funkcje generujące konkretne dane
    function getExp(lvl) {
        let r = expData.filter(e => e.lvl >= lvl - 3 && e.lvl <= lvl + 8);
        r.sort((a, b) => Math.abs(a.lvl - lvl) - Math.abs(b.lvl - lvl));
        let out = `<strong style="color: #99ff99;">Polecane expowiska:</strong><br/>`;
        r.slice(0, 3).forEach(e => out += `⚔️ <strong>${e.name}</strong> (~${e.lvl})<br/>🗺️ ${e.loc}<br/><br/>`);
        return out;
    }

    function getColossi(lvl) {
        let r = colossiData.filter(c => lvl >= c.lvl - 14 && lvl <= (c.lvl === 279 ? 500 : c.lvl + 25));
        let out = `<strong style="color: #ff9999;">Dostępni Kolosi:</strong><br/>`;
        r.forEach(c => out += `👹 <strong>${c.name}</strong> (${c.lvl})<br/>📍 ${c.loc}<br/>`);
        return r.length ? out : "Brak kolosów w Twoim przedziale.";
    }

    function getE2(lvl) {
        let r = e2Data.filter(e => !(lvl > (e.lvl < 250 ? e.lvl + 13 : 500)) && !(lvl < e.lvl - 30));
        r.sort((a, b) => Math.abs(a.lvl - lvl) - Math.abs(b.lvl - lvl));
        let out = `<strong style="color: #99ccff;">Polecane Elity II:</strong><br/>`;
        r.slice(0, 3).forEach(e => out += `☠️ <strong>${e.name}</strong> (${e.lvl})<br/>📍 ${e.loc}<br/><br/>`);
        return out;
    }

    function handleInput() {
        const txt = inputField.value.trim();
        if (!txt) return;
        addMessage('User', txt);
        inputField.value = '';
        const lowTxt = txt.toLowerCase();

        // 1. Jeśli bot czeka na kategorię
        if (isWaitingForCategory) {
            if (lowTxt.includes('exp')) {
                addMessage('Bot', getExp(sessionLvl));
            } else if (lowTxt.includes('kolos')) {
                addMessage('Bot', getColossi(sessionLvl));
            } else if (lowTxt.includes('elit')) {
                addMessage('Bot', getE2(sessionLvl));
            } else if (lowTxt.includes('inn') || lowTxt.includes('coś')) {
                addMessage('Bot', "Na razie dodatek nie ma możliwości odpowiedzi na inne pytania, ponieważ jest wciąż aktualizowany. Pozdrawiam Elyas.");
            } else {
                addMessage('Bot', "Wybierz: <b>Exp</b>, <b>Kolosy</b>, <b>Elity</b> lub <b>Inne</b>.");
                return;
            }
            isWaitingForCategory = false;
            sessionLvl = null;
            return;
        }

        // 2. Szukanie poziomu
        const num = txt.match(/\d+/);
        if (num) {
            const lvl = parseInt(num[0]);
            if (lvl >= 1 && lvl <= 500) {
                sessionLvl = lvl;
                isWaitingForCategory = true;
                addMessage('Bot', `Przyjąłem, ${lvl} poziom! Co Cię teraz interesuje?<br/><br/>👉 <b>Exp</b><br/>👉 <b>Kolosy</b><br/>👉 <b>Elity</b><br/>👉 <b>Inne</b>`);
                return;
            }
        }

        // 3. Luźna gadka
        addMessage('Bot', elyasTexts[Math.floor(Math.random() * elyasTexts.length)]);
    }

    sendBtn.addEventListener('click', handleInput);
    inputField.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleInput(); });
    let min = false;
    header.addEventListener('click', () => {
        authorBar.style.display = chatArea.style.display = inputContainer.style.display = min ? 'flex' : 'none';
        min = !min;
    });

    setTimeout(() => { addMessage('Bot', "Siema! Podaj swój poziom, a potem wybierzemy co chcesz sprawdzić (Exp/Kolosy/E2)."); }, 1000);
})();
