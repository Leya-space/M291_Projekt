/* global bootstrap */
const suchfeld = document.getElementById('suchfeld'); // Globale Suche
const typFilter = document.getElementById('typ-filter'); // Typ-Filter
const genFilter = document.getElementById('gen-filter'); // Generation-Filter
const spracheFilter = document.getElementById('sprache-filter'); // Sprach-Filter
const sortierButton = document.getElementById('sortier-button'); // Sortier-Button
const kartenRaster = document.getElementById('karten-raster'); // Raster-Container
const statusMeldung = document.getElementById('status-meldung'); // Status-Meldung
const trainerFilter = document.getElementById('trainer-filter'); // Trainer-Filter

let aktuellePokemonDaten = []; // Globale Suche
let alphabetischSortiert = false; // Sortier-Button
let aktuelleSprache = 'de'; // Sprach-Filter

// Lokales Wörterbuch (Index) für die globale Suche 
const pokemonLexikon = { // E4: Globale Suche
    "bisasam": 1, "glumanda": 4, "schiggy": 7, "pikachu": 25,
    "garados": 130, "evoli": 133, "mewtu": 150, "nachtara": 197, "lucario": 448,
    "feelinara": 700, "akkup": 736, "donarion": 737, "bauz": 722,
    "felori": 906, "felios": 907, "maskagato": 908, "krokel": 909, "kwaks": 912
}; // E4: Globale Suche

const typUebersetzung = { // Übersetzungen für die 18 Pokémon-Typen (DE)
    grass: 'Pflanze', fire: 'Feuer', water: 'Wasser', electric: 'Elektro',
    poison: 'Gift', bug: 'Käfer', flying: 'Flug', normal: 'Normal',
    ground: 'Boden', rock: 'Gestein', fighting: 'Kampf', psychic: 'Psycho',
    ghost: 'Geist', ice: 'Eis', dragon: 'Drache', fairy: 'Fee',
    dark: 'Unlicht', steel: 'Stahl'
}; // Übersetzungen für die 18 Pokémon-Typen (EN)

// Übersetzungen für alternative Pokémon-Formen (DE & EN)
const formUebersetzung = { // Alternative Formen
    plant:    { de: 'Pflanzenumhang',    en: 'Plant Cloak' },
    sandy:    { de: 'Sandumhang',        en: 'Sandy Cloak' },
    trash:    { de: 'Lumpenumhang',      en: 'Trash Cloak' },
    alola:    { de: 'Alola-Form',        en: 'Alolan Form' },
    galar:    { de: 'Galar-Form',        en: 'Galarian Form' },
    hisui:    { de: 'Hisui-Form',        en: 'Hisuian Form' },
    paldea:   { de: 'Paldea-Form',       en: 'Paldean Form' },
    mega:     { de: 'Mega-Form',         en: 'Mega Form' },
    'mega-x': { de: 'Mega-Form X',       en: 'Mega Form X' },
    'mega-y': { de: 'Mega-Form Y',       en: 'Mega Form Y' },
    gmax:     { de: 'Gigadynamax',       en: 'Gigantamax' },
    altered:  { de: 'Wandelform',        en: 'Altered Forme' },
    origin:   { de: 'Urform',            en: 'Origin Forme' },
    land:     { de: 'Landform',          en: 'Land Forme' },
    sky:      { de: 'Zenitform',         en: 'Sky Forme' },
    normal:   { de: 'Normalform',        en: 'Normal Forme' },
    attack:   { de: 'Angriffsform',      en: 'Attack Forme' },
    defense:  { de: 'Verteidigungsform', en: 'Defense Forme' },
    speed:    { de: 'Initiativeform',    en: 'Speed Forme' },
    heat:     { de: 'Hitze-Form',        en: 'Heat Form' },
    wash:     { de: 'Wasch-Form',        en: 'Wash Form' },
    frost:    { de: 'Frost-Form',        en: 'Frost Form' },
    fan:      { de: 'Wirbel-Form',       en: 'Fan Form' },
    mow:      { de: 'Schneid-Form',      en: 'Mow Form' },
    sunny:    { de: 'Sonnenform',        en: 'Sunny Form' },
    rainy:    { de: 'Regenform',         en: 'Rainy Form' },
    snowy:    { de: 'Schneeform',        en: 'Snowy Form' },
    male:     { de: 'Männlich',          en: 'Male' },
    female:   { de: 'Weiblich',          en: 'Female' }
}; // Übersetzungen für alternative Pokémon-Formen (DE & EN)
// Formatiert den Label-Text für alternative Pokémon-Formen
function formatiereFormLabel(apiFormName, basisSpeciesName, isDefault) {
    const prefix = `${basisSpeciesName}-`;
    const suffix = apiFormName.startsWith(prefix) ? apiFormName.slice(prefix.length) : '';
   
    let label = ''; // Standard-Label, falls keine Übersetzung gefunden wird
    if (!suffix) { // Basisform (Standard-Form)
        return aktuelleSprache === 'de' ? 'Ursprungsform' : 'Base Form';
    } else if (formUebersetzung[suffix]) { // Übersetzung vorhanden
        label = formUebersetzung[suffix][aktuelleSprache];
    } else { // Keine Übersetzung vorhanden, generisches Label erstellen
        label = suffix 
            .split('-')
            .map(wort => wort.charAt(0).toUpperCase() + wort.slice(1))
            .join(' ');
    } // DE: "Ursprung" / EN: "Base" hinzufügen, falls es die Standardform ist

    if (isDefault) { // Basisform (Standard-Form) markieren
        return `${label} (${aktuelleSprache === 'de' ? 'Ursprung' : 'Base'})`;
    } // Nicht-Basisform, nur den Label-Text zurückgeben
    return label;
} // DE: "Ursprung" / EN: "Base" hinzufügen, falls es die Standardform ist

// Übersetzungen für die 6 Basiswerte (DE & EN)
const statUebersetzung = { // Basiswerte
    hp:                { de: 'KP',           en: 'HP' },
    attack:            { de: 'Angriff',      en: 'Attack' },
    defense:           { de: 'Verteidigung', en: 'Defense' },
    'special-attack':  { de: 'Sp.-Angriff',  en: 'Sp. Atk' },
    'special-defense': { de: 'Sp.-Vert.',    en: 'Sp. Def' },
    speed:             { de: 'Initiative',   en: 'Speed' }
}; // Basiswerte (DE & EN)

// Filtert reine Deko- und Boss-Varianten heraus (Totem, Kappen-/Cosplay-Pikachu, Reit-Formen)
const dekoFormMuster = [ // DE: Filtert reine Deko- und Boss-Varianten heraus (Totem, Kappen-/Cosplay-Pikachu, Reit-Formen)
    '-totem', '-cap', '-cosplay', '-rock-star', '-belle',
    '-pop-star', '-phd', '-libre', '-starter',
    '-limited-build', '-sprinting-build', '-swimming-build', '-gliding-build',
    '-low-power-mode', '-drive-mode', '-aquatic-mode', '-glide-mode'
]; // EN: Filters out purely decorative and boss variants (Totem, Cap/Cosplay Pikachu, Riding Forms)

function holeSinnvolleVarianten(speciesDaten) { // Filtert reine Deko- und Boss-Varianten heraus (Totem, Kappen-/Cosplay-Pikachu, Reit-Formen)
    return (speciesDaten.varieties || []).filter(v => {
        const name = v.pokemon.name;
        return !dekoFormMuster.some(muster => name.includes(muster));
    }); // Filtert reine Deko- und Boss-Varianten heraus (Totem, Kappen-/Cosplay-Pikachu, Reit-Formen)
} // Filtert reine Deko- und Boss-Varianten heraus (Totem, Kappen-/Cosplay-Pikachu, Reit-Formen)

// Beispiel-Gegner pro Typ für direktes Aufploppen im Modal (verhindert unnötige API-Anfragen)
const typBeispielGegner = { // Beispiel-Gegner pro Typ für direktes Aufploppen im Modal (verhindert unnötige API-Anfragen)
    normal:   { api: 'snorlax',   de: 'Relaxo',   en: 'Snorlax' },
    fire:     { api: 'charizard', de: 'Glurak',   en: 'Charizard' },
    water:    { api: 'blastoise', de: 'Turtok',   en: 'Blastoise' },
    grass:    { api: 'venusaur',  de: 'Bisaflor', en: 'Venusaur' },
    electric: { api: 'pikachu',   de: 'Pikachu',  en: 'Pikachu' },
    ice:      { api: 'lapras',    de: 'Lapras',   en: 'Lapras' },
    fighting: { api: 'machamp',   de: 'Machomei', en: 'Machamp' },
    poison:   { api: 'arbok',     de: 'Arbok',    en: 'Arbok' },
    ground:   { api: 'dugtrio',   de: 'Digdri',   en: 'Dugtrio' },
    flying:   { api: 'pidgeot',   de: 'Tauboss',  en: 'Pidgeot' },
    psychic:  { api: 'mewtwo',    de: 'Mewtu',    en: 'Mewtwo' },
    bug:      { api: 'butterfree',de: 'Smettbo',  en: 'Butterfree' },
    rock:     { api: 'onix',      de: 'Onix',     en: 'Onix' },
    ghost:    { api: 'gengar',    de: 'Gengar',   en: 'Gengar' },
    dragon:   { api: 'dragonite', de: 'Dragoran', en: 'Dragonite' },
    dark:     { api: 'umbreon',   de: 'Nachtara', en: 'Umbreon' },
    steel:    { api: 'steelix',   de: 'Stahlos',  en: 'Steelix' },
    fairy:    { api: 'sylveon',   de: 'Feelinara',en: 'Sylveon' }
}; // Beispiel-Gegner pro Typ für direktes Aufploppen im Modal (verhindert unnötige API-Anfragen)

// Erklärungen & Kampf-Nutzen für alle 18 Pokémon-Typen (DE & EN)
const typErklaerungen = { // Erklärungen & Kampf-Nutzen für alle 18 Pokémon-Typen (DE & EN)
    normal:   { de: 'Vielseitige Allrounder ohne komplexe Elementarkräfte. Nutzen: Kaum Schwächen (nur Kampf) und oft extrem flexibel bei den Attacken.', en: 'Versatile all-rounders without elemental powers. Utility: Only weak to Fighting and often learn a wide variety of moves.' },
    fire:     { de: 'Meister der Hitze und Flammen. Nutzen: Sehr offensivstark, können Gegner verbrennen und deren physischen Angriff halbieren.', en: 'Masters of heat and flames. Utility: High offense, can burn opponents to halve their physical attack.' },
    water:    { de: 'Anpassungsfähige Meeres- und Flussbewohner. Nutzen: Sehr ausgewogene Defensive und offensiv stark gegen Feuer, Boden und Gestein.', en: 'Adaptable aquatic Pokémon. Utility: Balanced defense and strong offense against Fire, Ground, and Rock.' },
    grass:    { de: 'Nutzen Sonnenlicht, Ranken und Sporen. Nutzen: Stark bei Status-Effekten (Schlaf, Egelsamen) und Selbstheilung im Kampf.', en: 'Use sunlight, vines, and spores. Utility: Great at status effects (Sleep, Leech Seed) and healing.' },
    electric: { de: 'Blitzschnelle Energie-Nutzer. Nutzen: Sehr hohe Initiative, können Gegner paralysieren und haben nur eine einzige Schwäche (Boden).', en: 'Lightning-fast energy users. Utility: High speed, can paralyze foes, and only have one weakness (Ground).' },
    ice:      { de: 'Beherrschen Frost und Kälte. Nutzen: Extrem effektiv gegen mächtige Drachen-, Flug- und Boden-Pokémon, defensiv aber zerbrechlich.', en: 'Command frost and cold. Utility: Super effective against Dragon, Flying, and Ground, though defensively fragile.' },
    fighting: { de: 'Disziplinierte Nahkämpfer. Nutzen: Hoher physischer Schaden und das beste Mittel gegen defensive Normal-, Stahl- und Gestein-Pokémon.', en: 'Disciplined martial artists. Utility: High physical damage and the best counter to Normal, Steel, and Rock.' },
    poison:   { de: 'Arbeiten mit Toxinen und Säuren. Nutzen: Können Gegner vergiften, um über mehrere Runden stetig Schaden zu verursachen; stark gegen Fee.', en: 'Use toxins and acids. Utility: Inflict poison for steady damage over time; strong counter to Fairy.' },
    ground:   { de: 'Beherrschen Erde und Beben. Nutzen: Komplett immun gegen Elektro-Attacken und offensiv gegen fünf verschiedene Typen sehr effektiv.', en: 'Control earth and quakes. Utility: Completely immune to Electric moves and super effective against five types.' },
    flying:   { de: 'Beherrschen den Luftraum. Nutzen: Immun gegen Boden-Attacken und meist sehr schnell, um zuerst anzugreifen.', en: 'Rule the skies. Utility: Immune to Ground moves and usually very fast to strike first.' },
    psychic:  { de: 'Nutzen Telekinese und Geisteskraft. Nutzen: Extrem stark bei Spezial-Angriffen und ideal, um Kampf- und Gift-Pokémon schnell auszuschalten.', en: 'Use telekinesis and mind power. Utility: High special attack, ideal for countering Fighting and Poison.' },
    bug:      { de: 'Insektenähnliche Pokémon, die sich oft früh entwickeln. Nutzen: Stark gegen Psycho- und Unlicht-Pokémon sowie nützlich für schnelle Wechsel-Attacken.', en: 'Insect-like Pokémon that often evolve early. Utility: Effective against Psychic and Dark, great for pivoting.' },
    rock:     { de: 'Gepanzert wie Felsen. Nutzen: Sehr hohe physische Verteidigung und stark gegen Feuer- sowie Flug-Pokémon.', en: 'Armored like stone. Utility: High physical defense and strong against Fire and Flying Pokémon.' },
    ghost:    { de: 'Geisterhafte Wesen aus der Schattenwelt. Nutzen: Komplett immun gegen Normal- und Kampf-Attacken – perfekt für taktische Einwechslungen.', en: 'Spectral beings. Utility: Completely immune to Normal and Fighting moves—great for tactical switches.' },
    dragon:   { de: 'Legendäre und besonders mächtige Wesen. Nutzen: Hohe Basiswerte und resistent gegen alle vier Grundelemente (Feuer, Wasser, Pflanze, Elektro).', en: 'Mythical and powerful creatures. Utility: High base stats and resistant to Fire, Water, Grass, and Electric.' },
    dark:     { de: 'Listige Kämpfer der Nacht. Nutzen: Komplett immun gegen Psycho-Attacken und stark darin, gegnerische Taktiken zu stören.', en: 'Cunning fighters of the night. Utility: Immune to Psychic moves and great at disrupting enemy strategies.' },
    steel:    { de: 'Metallisch gepanzert. Nutzen: Der beste Defensiv-Typ im Spiel – resistent gegen die meisten anderen Typen und immun gegen Gift.', en: 'Armored in metal. Utility: The best defensive type in the game, resisting most types and immune to Poison.' },
    fairy:    { de: 'Magische Wesen mit mystischer Kraft. Nutzen: Komplett immun gegen Drachen-Attacken und das effektivste Mittel gegen Drachen und Unlicht.', en: 'Magical beings. Utility: Completely immune to Dragon moves and the best counter to Dragon and Dark.' }
}; // Erklärungen & Kampf-Nutzen für alle 18 Pokémon-Typen (DE & EN)

const trainerTeams = { // Beispiel-Teams der Trainer (DE & EN)
    ash:        [25, 1, 6, 7, 18, 143],
    teamRocket: [52, 24, 110, 71, 202],
    misty:      [120, 121, 54, 175, 130],
    rocko:      [95, 74, 37, 41, 205],
    gary:       [9, 133, 59, 197, 34],
    cynthia:    [445, 448, 350, 442, 468, 407],
    siegfried:  [149, 130, 142, 6, 230],
    red:        [25, 3, 6, 9, 131, 143],
    maike:      [257, 267, 300, 471, 446],
    lucia:      [393, 427, 417, 473, 155],
    sabrina:    [65, 122, 196, 94],
    giovanni:   [53, 34, 31, 112, 150]
}; // Beispiel-Teams der Trainer (DE & EN)

// Steckbriefe, Regionen, Spezialtypen & Zitate der Trainer (DE & EN)
const trainerInfos = { // Steckbriefe, Regionen, Spezialtypen & Zitate der Trainer (DE & EN)
    ash: { // Globale Suche
        name: 'Ash Ketchum',
        region: { de: 'Kanto (Alabastia)', en: 'Kanto (Pallet Town)' },
        spezial: { de: 'Allrounder & Teamgeist', en: 'All-Rounder & Teamwork' },
        typKey: null,
        zitat: { de: '„Ich will der Allerbeste sein, wie keiner vor mir war!“', en: '“I wanna be the very best, like no one ever was!”' }
    }, // Globale Suche
    teamRocket: {
        name: 'Team Rocket (Jessie & James)',
        region: { de: 'Kanto', en: 'Kanto' },
        spezial: { de: 'Gift & List', en: 'Poison & Trickery' },
        typKey: 'poison',
        zitat: { de: '„Jetzt gibt es Ärger – und es kommt noch härter!“', en: '“Prepare for trouble – and make it double!”' }
    }, // Globale Suche
    misty: {
        name: 'Misty',
        region: { de: 'Kanto (Azuria City)', en: 'Kanto (Cerulean City)' },
        spezial: { de: 'Wasser', en: 'Water' },
        typKey: 'water',
        zitat: { de: '„Wasser-Pokémon sind die stärksten und schönsten der Welt!“', en: '“Water-type Pokémon are the strongest and most beautiful in the world!”' }
    },
    rocko: {
        name: 'Rocko / Brock',
        region: { de: 'Kanto (Marmoria City)', en: 'Kanto (Pewter City)' },
        spezial: { de: 'Gestein', en: 'Rock' },
        typKey: 'rock',
        zitat: { de: '„Meine Verteidigung ist so hart wie ein Fels!“', en: '“My rock-hard willpower is evident even in my Pokémon!”' }
    },
    gary: {
        name: 'Gary Eich / Oak',
        region: { de: 'Kanto (Alabastia)', en: 'Kanto (Pallet Town)' },
        spezial: { de: 'Strategie & Forschung', en: 'Strategy & Research' },
        typKey: null,
        zitat: { de: '„Bis später, Schnarchnase!“', en: '“Smell ya later!”' }
    },
    cynthia: {
        name: 'Cynthia',
        region: { de: 'Sinnoh (Champ)', en: 'Sinnoh (Champion)' },
        spezial: { de: 'Allrounder & Drache', en: 'All-Rounder & Dragon' },
        typKey: 'dragon',
        zitat: { de: '„Wenn zwei Trainer aufeinandertreffen, entsteht eine neue Geschichte.“', en: '“When two trainers meet, a new story begins.”' }
    },
    siegfried: {
        name: 'Siegfried / Lance',
        region: { de: 'Kanto / Johto (Champ)', en: 'Kanto / Johto (Champion)' },
        spezial: { de: 'Drache', en: 'Dragon' },
        typKey: 'dragon',
        zitat: { de: '„Drachen sind mythische Pokémon – schwer zu fangen und unbezwingbar!“', en: '“Dragons are mythical Pokémon—hard to catch and impossible to beat!”' }
    },
    red: {
        name: 'Rot / Red',
        region: { de: 'Kanto (Silberberg)', en: 'Kanto (Mt. Silver)' },
        spezial: { de: 'Legende / Allrounder', en: 'Legend / All-Rounder' },
        typKey: null,
        zitat: { de: '„... ... ...!“', en: '“... ... ...!”' }
    },
    maike: {
        name: 'Maike / May',
        region: { de: 'Hoenn (Blütenburg City)', en: 'Hoenn (Petalburg City)' },
        spezial: { de: 'Pokémon-Wettbewerbe', en: 'Pokémon Contests' },
        typKey: null,
        zitat: { de: '„Bühne frei für unsere beste Performance!“', en: '“Take the stage for our best performance!”' }
    },
    lucia: {
        name: 'Lucia / Dawn',
        region: { de: 'Sinnoh (Zweiblattdorf)', en: 'Sinnoh (Twinleaf Town)' },
        spezial: { de: 'Pokémon-Wettbewerbe', en: 'Pokémon Contests' },
        typKey: null,
        zitat: { de: '„Kein Grund zur Sorge – das klappt schon!“', en: '“No need to worry!”' }
    },
    sabrina: {
        name: 'Sabrina',
        region: { de: 'Kanto (Saffronia City)', en: 'Kanto (Saffron City)' },
        spezial: { de: 'Psycho', en: 'Psychic' },
        typKey: 'psychic',
        zitat: { de: '„Ich habe deinen Sieg oder deine Niederlage bereits vorhergesehen.“', en: '“I have foreseen your victory or defeat.”' }
    },
    giovanni: {
        name: 'Giovanni',
        region: { de: 'Kanto (Vertania City)', en: 'Kanto (Viridian City)' },
        spezial: { de: 'Boden (Team Rocket Boss)', en: 'Ground (Team Rocket Boss)' },
        typKey: 'ground',
        zitat: { de: '„Die Stärke der Pokémon existiert nur für Team Rocket!“', en: '“Pokémon exist solely for the glory of Team Rocket!”' }
    } // Steckbriefe, Regionen, Spezialtypen & Zitate der Trainer (DE & EN)
}; // Steckbriefe, Regionen, Spezialtypen & Zitate der Trainer (DE & EN)

// --- Generation laden ---
async function ladeGeneration(genId) { // Lädt die Pokémon-Daten der ausgewählten Generation
    statusMeldung.innerText = aktuelleSprache === 'de' ? 'Lade Daten... Das kann kurz dauern.' : 'Loading data... Please wait.';
    kartenRaster.innerHTML = ''; // Alte Karten entfernen, während die neuen geladen werden
    let limit = 0; let offset = 0; // Standardwerte für die API-Anfrage

    switch (genId) { // switch-Case für die Generationen (DE & EN), genId = 1-9, limit = Anzahl Pokémon, offset = Startindex
        case '1': limit = 151; offset = 0; break; // limit für die Anzahl der Pokémon in der Generation, offset für den Startindex in der API
        case '2': limit = 100; offset = 151; break; 
        case '3': limit = 135; offset = 251; break;
        case '4': limit = 107; offset = 386; break;
        case '5': limit = 156; offset = 493; break;
        case '6': limit = 72; offset = 649; break;
        case '7': limit = 88; offset = 721; break;
        case '8': limit = 96; offset = 809; break;
        case '9': limit = 120; offset = 905; break;
    } // switch-Case für die Generationen (DE & EN), genId = 1-9, limit = Anzahl Pokémon, offset = Startindex

    try { // try für die API-Anfrage, um Fehler abzufangen
        const antwort = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=${limit}&offset=${offset}`);
        if (!antwort.ok) { // Prüft, ob die Antwort der API erfolgreich war
            throw new Error(`HTTP-Fehler: ${antwort.status}`); // Wirft einen Fehler, wenn die Antwort nicht erfolgreich war
        } // Prüft, ob die Antwort der API erfolgreich war

        const daten = await antwort.json(); // Wandelt die Antwort in JSON um
        if (!daten || !Array.isArray(daten.results)) { // Prüft, ob die Daten gültig sind
            throw new Error('Ungültige JSON-Daten.'); // Wirft einen Fehler, wenn die Daten ungültig sind
        } // Prüft, ob die Daten gültig sind
        const detailAnfragen = daten.results.map(async pokemon => { // mappt die Ergebnisse der API-Anfrage auf eine neue Funktion, die die Details jedes Pokémon abruft
            const basisAntwort = await fetch(pokemon.url); // Ruft die Basisdaten jedes Pokémon ab
            const basisDaten = await basisAntwort.json(); // Wandelt die Basisdaten in JSON um

            const artAntwort = await fetch(basisDaten.species.url); // Ruft die Art-Daten jedes Pokémon ab
            const artDaten = await artAntwort.json(); // Wandelt die Art-Daten in JSON um

            const deName = artDaten.names.find(n => n.language.name === 'de'); // Sucht den deutschen Namen in den Art-Daten

            basisDaten.nameEN = basisDaten.name; // Speichert den englischen Namen in den Basisdaten
            basisDaten.nameDE = deName ? deName.name : basisDaten.name; // Speichert den deutschen Namen in den Basisdaten, falls vorhanden, sonst den englischen Namen
            basisDaten.evolutionUrl = artDaten.evolution_chain.url; // Speichert die URL der Evolutionskette in den Basisdaten

            return basisDaten; // Gibt die Basisdaten zurück, die nun den deutschen Namen und die Evolutionskette enthalten
        }); // mappt die Ergebnisse der API-Anfrage auf eine neue Funktion, die die Details jedes Pokémon abruft

        aktuellePokemonDaten = await Promise.all(detailAnfragen); // Wartet, bis alle Detailanfragen abgeschlossen sind und speichert die Ergebnisse in der globalen Variable
        statusMeldung.innerText = ''; // Leert die Statusmeldung, da die Daten erfolgreich geladen wurden
        datenFilternUndSortieren(); // Ruft die Funktion auf, die die Daten filtert und sortiert, um sie anzuzeigen
    } catch (fehler) { // catch für Fehler bei der API-Anfrage
        statusMeldung.innerText = aktuelleSprache === 'de' ? 'Fehler beim Laden.' : 'Error loading data.';
    } // catch für Fehler bei der API-Anfrage
} // Lädt die Pokémon-Daten der ausgewählten Generation

// --- Karten anzeigen ---
function zeigePokemon(pokemonListe) { // Zeigt die Pokémon-Karten im Raster an
    kartenRaster.innerHTML = ''; // Alte Karten entfernen, bevor neue hinzugefügt werden
    if (pokemonListe.length === 0) { // Prüft, ob die Liste der Pokémon leer ist
        return; // Wenn keine Pokémon gefunden wurden, wird die Funktion beendet
    } // Prüft, ob die Liste der Pokémon leer ist

    const textZurueck = aktuelleSprache === 'de' ? 'Zurück' : 'Back'; // Text für den Zurück-Button auf der Rückseite der Karte

    pokemonListe.forEach(pokemon => { // Iteriert über jedes Pokémon in der Liste
        const spalte = document.createElement('div'); // Erstellt eine neue Spalte für das Raster
        spalte.className = 'col'; // Fügt die Klasse 'col' hinzu, um die Spalte im Raster anzuzeigen

        const bildUrl = pokemon.sprites.other['official-artwork'].front_default; // Ruft die URL des offiziellen Artworks des Pokémon ab
        const anzeigeName = aktuelleSprache === 'de' 
            ? (pokemon.nameDE || pokemon.deName || pokemon.name)
            : (pokemon.nameEN || pokemon.name);

        let typHTML = ''; // Initialisiert den HTML-String für die Typ-Badges
        pokemon.types.forEach(typInfo => { // Iteriert über jeden Typ des Pokémon
            const eng = typInfo.type.name;
            const anzeigeTyp = aktuelleSprache === 'de' ? (typUebersetzung[eng] || eng) : eng;
            typHTML += `
                <button type="button" class="typ-badge typ-badge-btn typ-${eng} text-capitalize"
                        onclick="event.stopPropagation(); oeffneTypKarte('${eng}')"
                        data-bs-toggle="tooltip"
                        data-bs-placement="bottom"
                        data-bs-title="${aktuelleSprache === 'de' ? 'Klicken für Typ-Erklärung' : 'Click for type info'}">
                    ${anzeigeTyp}
                </button>`;
        }); // Iteriert über jeden Typ des Pokémon

        spalte.innerHTML = `
            <div class="pokemon-karte text-center" id="karte-${pokemon.id}">
                <div class="karte-innen">
                    <!-- VORDERSEITE -->
                    <div class="karte-vorne d-flex flex-column align-items-center justify-content-center"
                         onclick="dreheKarte(${pokemon.id}, '${pokemon.evolutionUrl}')">
                        <div class="d-flex flex-column align-items-center w-100"
                            data-bs-toggle="tooltip"
                            data-bs-title="${aktuelleSprache === 'de' ? 'Klicken um mehr zu erfahren' : 'Click to learn more'}">
                            <img src="${bildUrl}" class="pokemon-bild img-fluid" alt="${anzeigeName}">
                            <p class="text-muted small mb-1 mt-2">#${String(pokemon.id).padStart(3, '0')}</p>
                            <h5 class="fw-bold text-capitalize">${anzeigeName}</h5>
                        </div>
                        <div>${typHTML}</div>
                    </div>

                   <!-- RÜCKSEITE -->
                    <div class="karte-hinten d-flex flex-column p-3"
                         onclick="document.getElementById('karte-${pokemon.id}').classList.remove('gedreht');">
                        <h6 class="fw-bold text-danger text-capitalize mb-1">${anzeigeName}</h6>
                        <img src="${bildUrl}" alt="${anzeigeName}" class="pulsier-figur mx-auto mb-2"
                             style="cursor: pointer;"
                             title="${aktuelleSprache === 'de' ? 'Klicken für Details' : 'Click for details'}"
                             onclick="event.stopPropagation(); ladeUndOeffneModal('${pokemon.name}', this);">

                        <button type="button" class="btn btn-danger btn-sm w-100 mb-2"
                                onclick="event.stopPropagation(); ladeUndOeffneModal('${pokemon.name}', this);">
                            ${aktuelleSprache === 'de' ? 'Details ansehen' : 'View details'}
                        </button>

                        <div id="entwicklungen-${pokemon.id}"
                             class="d-flex flex-column gap-2 w-100 overflow-auto mb-2"
                             style="max-height: 120px;"
                             onclick="event.stopPropagation();">
                            <span class="spinner-border spinner-border-sm mx-auto text-danger" role="status"></span>
                        </div>

                        <button type="button" class="btn btn-secondary btn-sm w-100 mt-auto"
                                aria-label="${aktuelleSprache === 'de' ? `Zurück zur Vorderseite von ${anzeigeName}` : `Back to front of ${anzeigeName}`}"
                                onclick="event.stopPropagation(); document.getElementById('karte-${pokemon.id}').classList.remove('gedreht');">
                            ${textZurueck} ↩
                        </button>
                    </div>
                </div>
            </div>
        `;
        kartenRaster.appendChild(spalte);
    }); // Iteriert über jedes Pokémon in der Liste

    // Alte Tooltips entfernen, falls beim Filtern gerade einer offen war
    document.querySelectorAll('.tooltip').forEach(t => t.remove());

    // Alle Bootstrap-Tooltips im Raster schnell aktivieren
    kartenRaster.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el => {
        new window.bootstrap.Tooltip(el, {
            delay: { show: 0, hide: 50 },
            trigger: 'hover'
        });
    });
} // Zeigt die Pokémon-Karten im Raster an

// --- E8: Karte drehen und Dropdowns für Entwicklungen & Formen laden ---
async function dreheKarte(pokemonId, evolutionUrl) { // async Funktion, um die Karte zu drehen und die Dropdowns für Entwicklungen & Formen zu laden
    document.querySelectorAll('.tooltip').forEach(t => t.remove());
    const karte = document.getElementById(`karte-${pokemonId}`);
    const container = document.getElementById(`entwicklungen-${pokemonId}`);

    karte.classList.add('gedreht');
    if (container.dataset.geladen === "true") return; // Wenn die Daten bereits geladen wurden, keine erneute Anfrage stellen

    try { // try-Block, um Fehler bei der API-Anfrage abzufangen
        // Species-Daten laden (liefert Evolution-Chain UND alle alternativen Formen)
        const basisSpeciesAntwort = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${pokemonId}`);
        const basisSpeciesDaten = await basisSpeciesAntwort.json();

        const zielEvoUrl = (!evolutionUrl || evolutionUrl === 'undefined' || evolutionUrl === 'null')
            ? basisSpeciesDaten.evolution_chain.url
            : evolutionUrl; // Ziel-URL für die Evolutionskette bestimmen (falls nicht vorhanden, aus den Species-Daten nehmen)

        const antwort = await fetch(zielEvoUrl); // fetch die Evolutionskette des Pokémon
        const daten = await antwort.json(); // fetch die Evolutionskette des Pokémon

        let alleEntwicklungen = []; // Array, um alle Entwicklungen zu speichern

        async function sucheEntwicklungen(knoten) { // rekursive Funktion, um alle Entwicklungen zu finden
            const speciesAntwort = await fetch(knoten.species.url); // fetch die Species-Daten des aktuellen Knotens
            const speciesDaten = await speciesAntwort.json(); // fetch die Species-Daten des aktuellen Knotens
            const deObj = speciesDaten.names.find(n => n.language.name === 'de');
            // Standard-Form für API-Abruf nutzen (verhindert 404 bei z.B. Burmadame / wormadam)
            const standardVariante = speciesDaten.varieties.find(v => v.is_default);

            alleEntwicklungen.push({ // Alle Entwicklungen in das Array pushen
                apiName: standardVariante ? standardVariante.pokemon.name : knoten.species.name,
                enName: knoten.species.name,
                deName: deObj ? deObj.name : knoten.species.name
            }); // Alle Entwicklungen in das Array pushen

            for (let kind of knoten.evolves_to) {
                await sucheEntwicklungen(kind);
            }
        } // rekursive Funktion, um alle Entwicklungen zu finden, async, um die API-Anfragen nacheinander auszuführen und die Reihenfolge der Entwicklungen beizubehalten
        await sucheEntwicklungen(daten.chain); // Startet die Suche nach Entwicklungen ab dem Wurzelknoten der Evolutionskette

        // Sinnvolle Formen aus varieties auslesen (ohne optisch identische Totem-Formen)
        const varianten = holeSinnvolleVarianten(basisSpeciesDaten);
        const ursprungVariante = varianten.find(v => v.is_default) || varianten[0];
        const ursprungApiName = ursprungVariante ? ursprungVariante.pokemon.name : basisSpeciesDaten.name;

        container.innerHTML = ''; // Container leeren, um die Dropdowns für Entwicklungen & Formen zu erstellen

        // 1. DROPDOWN: ENTWICKLUNGEN
        const evoDropdown = document.createElement('div'); // Erstellt ein Dropdown für die Entwicklungen
        evoDropdown.className = 'dropdown w-100';

        const evoToggle = document.createElement('button'); // Erstellt den Toggle-Button für das Dropdown
        evoToggle.type = 'button';
        evoToggle.className = 'btn btn-outline-danger btn-sm dropdown-toggle w-100';
        evoToggle.setAttribute('data-bs-toggle', 'dropdown');
        evoToggle.setAttribute('data-bs-display', 'static');
        evoToggle.setAttribute('aria-expanded', 'false');
        evoToggle.innerText = aktuelleSprache === 'de'
            ? `Entwicklungen (${alleEntwicklungen.length})`
            : `Evolutions (${alleEntwicklungen.length})`; // Setzt den Text des Buttons basierend auf der aktuellen Sprache und der Anzahl der Entwicklungen

        const evoMenu = document.createElement('ul'); // Erstellt das Menü für das Dropdown
        evoMenu.className = 'dropdown-menu w-100 position-static mt-1 shadow-sm';
        evoMenu.style.minWidth = '0'; // Setzt die minimale Breite des Menüs auf 0, um es an die Breite des Buttons anzupassen

        alleEntwicklungen.forEach(entwicklung => { // Iteriert über jede Entwicklung und erstellt einen Button im Dropdown-Menü
            const li = document.createElement('li');
            const itemBtn = document.createElement('button');
            itemBtn.type = 'button';
            itemBtn.className = 'dropdown-item text-capitalize small py-1';
            itemBtn.innerText = aktuelleSprache === 'de' ? entwicklung.deName : entwicklung.enName;
            itemBtn.onclick = () => {
                ladeUndOeffneModal(entwicklung.apiName, evoToggle);
            }; // onclick-Event, um die Modalansicht für die ausgewählte Entwicklung zu laden
            li.appendChild(itemBtn);
            evoMenu.appendChild(li);
        }); // Iteriert über jede Entwicklung und erstellt einen Button im Dropdown-Menü

        evoDropdown.appendChild(evoToggle);
        evoDropdown.appendChild(evoMenu);
        container.appendChild(evoDropdown);

        // 2. DROPDOWN: FORMEN
        const formDropdown = document.createElement('div');
        formDropdown.className = 'dropdown w-100'; // Erstellt ein Dropdown für die Formen

        if (varianten.length > 1) { // Prüft, ob es mehr als eine Form gibt
            const formToggle = document.createElement('button'); // Erstellt den Toggle-Button für das Dropdown
            formToggle.type = 'button';
            formToggle.className = 'btn btn-outline-dark btn-sm dropdown-toggle w-100';
            formToggle.setAttribute('data-bs-toggle', 'dropdown');
            formToggle.setAttribute('data-bs-display', 'static');
            formToggle.setAttribute('aria-expanded', 'false');
            formToggle.innerText = aktuelleSprache === 'de'
                ? `Formen (${varianten.length})`
                : `Forms (${varianten.length})`;

            const formMenu = document.createElement('ul'); // Erstellt das Menü für das Dropdown
            formMenu.className = 'dropdown-menu w-100 position-static mt-1 shadow-sm';
            formMenu.style.minWidth = '0'; // Setzt die minimale Breite des Menüs auf 0, um es an die Breite des Buttons anzupassen

            varianten.forEach(variante => { // Iteriert über jede Form und erstellt einen Button im Dropdown-Menü
                const li = document.createElement('li');
                const itemBtn = document.createElement('button');
                itemBtn.type = 'button';
                itemBtn.className = 'dropdown-item small py-1';
                itemBtn.innerText = formatiereFormLabel(
                    variante.pokemon.name,
                    basisSpeciesDaten.name,
                    variante.is_default
                ); // Formatiert den Text des Buttons basierend auf dem Namen der Form, dem Namen der Basis-Spezies und ob es die Standardform ist
                itemBtn.onclick = () => {
                    if (variante.is_default) {
                        ladeUndOeffneModal(ursprungApiName, formToggle);
                    } else {
                        oeffneFormVergleich(ursprungApiName, variante.pokemon.name, formToggle);
                    } // onclick-Event, um die Modalansicht für die ausgewählte Form zu laden, entweder die Standardform oder den Vergleich der Formen
                }; // onclick-Event, um die Modalansicht für die ausgewählte Form zu laden, entweder die Standardform oder den Vergleich der Formen
                li.appendChild(itemBtn);
                formMenu.appendChild(li);
            }); // Iteriert über jede Form und erstellt einen Button im Dropdown-Menü

            formDropdown.appendChild(formToggle);
            formDropdown.appendChild(formMenu);
        } else { // Wenn es keine weiteren Formen gibt, wird ein deaktivierter Button angezeigt
            const keineFormenBtn = document.createElement('button');
            keineFormenBtn.type = 'button';
            keineFormenBtn.className = 'btn btn-outline-secondary btn-sm w-100';
            keineFormenBtn.disabled = true;
            keineFormenBtn.innerText = aktuelleSprache === 'de'
                ? 'Keine weiteren Formen'
                : 'No other forms';
            formDropdown.appendChild(keineFormenBtn);
        } // Wenn es keine weiteren Formen gibt, wird ein deaktivierter Button angezeigt

        container.appendChild(formDropdown);
        container.dataset.geladen = "true";
    } catch (fehler) {
        console.error('Fehler in dreheKarte:', fehler);
        container.innerHTML = '<span class="text-danger small">Error</span>';
    } // catch-Block, um Fehler bei der API-Anfrage abzufangen und eine Fehlermeldung anzuzeigen
}

// --- E6: Modal laden (Einzel-, Gegner- & Formen-Vergleichsansicht) ---
let aktuellesPokemonLinks = null; // Speichert den API-Namen des Pokémon, das aktuell im linken Panel des Modals angezeigt wird
let aktuellesPokemonRechts = null;
let istFormenVergleich = false; // Flag, um anzuzeigen, ob der Formen-Vergleich aktiv ist
let letztesFokusElement = null; // Speichert das zuletzt fokussierte Element, um den Fokus nach dem Schließen des Modals zurückzugeben

function meldeBarrierefreiStatus(nachricht) { // Funktion, um eine Statusmeldung für Screenreader bereitzustellen
    const modalBody = document.querySelector('#pokemonModal .modal-body');
    if (!modalBody) return; // Wenn das Modal-Body-Element nicht gefunden wird, wird die Funktion beendet
    let liveRegion = document.getElementById('modal-a11y-status');
    if (!liveRegion) { // Wenn die Live-Region nicht existiert, wird sie erstellt
        liveRegion = document.createElement('div');
        liveRegion.id = 'modal-a11y-status';
        liveRegion.className = 'visually-hidden';
        liveRegion.setAttribute('role', 'status');
        liveRegion.setAttribute('aria-live', 'polite');
        modalBody.prepend(liveRegion);
    } // Wenn die Live-Region nicht existiert, wird sie erstellt
    liveRegion.textContent = '';
    setTimeout(() => {
        liveRegion.textContent = nachricht;
    }, 50); // Kurze Verzögerung, um sicherzustellen, dass Screenreader die Änderung erkennen
} // Funktion, um eine Statusmeldung für Screenreader bereitzustellen

function aktualisiereModalHeaderZurueckButton(anzeigen) { // Funktion, um den Zurück-Button im Modal-Header anzuzeigen oder zu entfernen
    const header = document.querySelector('#pokemonModal .modal-header'); // Sucht das Modal-Header-Element
    if (!header) return; // Wenn das Modal-Header-Element nicht gefunden wird, wird die Funktion beendet

    let zurueckBtn = document.getElementById('modalHeaderZurueckBtn'); // Sucht den Zurück-Button im Modal-Header

    if (!anzeigen) { // Wenn der Button nicht angezeigt werden soll, wird er entfernt
        if (zurueckBtn) zurueckBtn.remove();
        return;
    } // Wenn der Button angezeigt werden soll, wird er erstellt oder aktualisiert

    const zurueckText = istFormenVergleich 
        ? (aktuelleSprache === 'de' ? '← Zurück zur Ursprungsform' : '← Back to base form')
        : (aktuelleSprache === 'de' ? '← Vergleich schliessen' : '← Close comparison');

    if (!zurueckBtn) { // Wenn der Button noch nicht existiert, wird er erstellt
        zurueckBtn = document.createElement('button');
        zurueckBtn.id = 'modalHeaderZurueckBtn';
        zurueckBtn.type = 'button';
        zurueckBtn.className = 'btn btn-light btn-sm ms-3 fw-semibold';
        zurueckBtn.onclick = () => schliesseRechts(true);

        const titel = document.getElementById('modalHauptTitel');
        if (titel && titel.nextSibling) {
            header.insertBefore(zurueckBtn, titel.nextSibling);
        } else {
            header.appendChild(zurueckBtn);
        }
    } // Wenn der Button bereits existiert, wird nur der Text aktualisiert

    zurueckBtn.innerText = zurueckText;
} // Wenn der Button bereits existiert, wird nur der Text aktualisiert

async function ladeUndOeffneModal(suchNameAPI, ausloeserElement = null) { // Lädt die Daten des Pokémon und öffnet das Modal
    if (ausloeserElement) { // Wenn ein auslösendes Element übergeben wurde, wird es gespeichert
        letztesFokusElement = ausloeserElement; // Speichert das Element, das das Modal geöffnet hat, um den Fokus später zurückzugeben
    } // Speichert das Element, das das Modal geöffnet hat, um den Fokus später zurückzugeben
    schliesseRechts(false);
    aktuellesPokemonLinks = suchNameAPI; // Setzt das aktuell angezeigte Pokémon im linken Panel des Modals

    const modalElement = document.getElementById('pokemonModal'); // Sucht das Modal-Element
    const bsModal = window.bootstrap.Modal.getOrCreateInstance(modalElement); // Holt die Bootstrap-Modal-Instanz oder erstellt eine neue, falls sie noch nicht existiert
    bsModal.show(); // macht das Modal sichtbar, falls es noch nicht geöffnet ist

    await ladePokemonInPanel(suchNameAPI, 'links'); // Lädt die Daten des Pokémon in das linke Panel des Modals
} // Lädt die Daten des Pokémon und öffnet das Modal

async function oeffneFormVergleich(ursprungApiName, gewaehlteFormApiName, ausloeserElement = null) {
    if (ausloeserElement) { // Wenn ein auslösendes Element übergeben wurde, wird es gespeichert
        letztesFokusElement = ausloeserElement; // Speichert das Element, das das Modal geöffnet hat, um den Fokus später zurückzugeben
    } // Speichert das Element, das das Modal geöffnet hat, um den Fokus später zurückzugeben
    const dialog = document.getElementById('pokemonModalDialog');
    const linksPanel = document.getElementById('modalLinks');
    const rechtsPanel = document.getElementById('modalRechts');

    istFormenVergleich = true; // Setzt das Flag, dass der Formen-Vergleich aktiv ist
    aktualisiereModalHeaderZurueckButton(true);
    dialog.classList.add('modal-xl');
    linksPanel.className = 'col-12 col-lg-6';
    rechtsPanel.classList.remove('d-none');
    document.getElementById('modalHauptTitel').innerText = aktuelleSprache === 'de'
        ? 'Formen-Vergleich'
        : 'Form Comparison';

    const modalElement = document.getElementById('pokemonModal');
    const bsModal = window.bootstrap.Modal.getOrCreateInstance(modalElement);
    bsModal.show(); // Stellt sicher, dass das Modal geöffnet ist, falls es noch nicht sichtbar ist

    const linksSchonGeladen = aktuellesPokemonLinks === ursprungApiName && linksPanel.innerHTML.trim() !== '';
    aktuellesPokemonLinks = ursprungApiName;
    aktuellesPokemonRechts = gewaehlteFormApiName;

    if (linksSchonGeladen) { // Wenn das linke Panel bereits die Ursprungsform anzeigt, nur das rechte Panel laden
        await ladePokemonInPanel(gewaehlteFormApiName, 'rechts');
    } else { // Wenn das linke Panel noch nicht die Ursprungsform anzeigt, beide Panels laden
        await Promise.all([ // Beide Panels gleichzeitig laden, um die Ladezeit zu verkürzen
            ladePokemonInPanel(ursprungApiName, 'links'),
            ladePokemonInPanel(gewaehlteFormApiName, 'rechts')
        ]); // Beide Panels gleichzeitig laden, um die Ladezeit zu verkürzen
    } // Wenn das linke Panel bereits die Ursprungsform anzeigt, nur das rechte Panel laden

    const modalBody = document.querySelector('#pokemonModal .modal-body');
    if (modalBody) modalBody.scrollTo({ top: 0, behavior: 'smooth' });

    const rechtsTitel = rechtsPanel.querySelector('h3');
    if (rechtsTitel) rechtsTitel.focus();
    meldeBarrierefreiStatus(
        aktuelleSprache === 'de'
            ? 'Ursprungsform und gewählte Form werden jetzt nebeneinander angezeigt.'
            : 'Base form and selected form are now displayed side by side.'
    ); // Meldet den Status für Screenreader, dass die Ursprungsform und die gewählte Form jetzt nebeneinander angezeigt werden
} // Lädt die Daten des Pokémon und öffnet das Modal

async function zurueckZurUrsprungsform(ursprungApiName) { // Stellt die Ansicht im Modal auf die Ursprungsform zurück
    const linksNeuLaden = aktuellesPokemonLinks !== ursprungApiName;
    schliesseRechts(false); // Schließt das rechte Panel, ohne den Fokus auf das linke Panel zu setzen

    if (linksNeuLaden) { // Wenn das linke Panel nicht die Ursprungsform anzeigt, wird es neu geladen
        aktuellesPokemonLinks = ursprungApiName;
        await ladePokemonInPanel(ursprungApiName, 'links');
    } // Wenn das linke Panel nicht die Ursprungsform anzeigt, wird es neu geladen

    const linksTitel = document.querySelector('#modalLinks h3');
    if (linksTitel) linksTitel.focus();
    meldeBarrierefreiStatus(
        aktuelleSprache === 'de'
            ? 'Zurück zur Einzelansicht der Ursprungsform.'
            : 'Returned to single view of the base form.'
    ); // Meldet den Status für Screenreader, dass die Ansicht im Modal auf die Ursprungsform zurückgestellt wurde
} // Stellt die Ansicht im Modal auf die Ursprungsform zurück

async function wechsleFormImModal(ursprungApiName, gewaehlteFormApiName, istDefault, seite) {
    // Wenn zwei verschiedene Pokémon verglichen werden (z. B. Glurak vs. Turtok),
    // nur die angeklickte Seite auf die gewählte Form umstellen
    if (aktuellesPokemonRechts !== null && !istFormenVergleich) {
        if (seite === 'links') {
            if (aktuellesPokemonLinks === gewaehlteFormApiName) return;
            aktuellesPokemonLinks = gewaehlteFormApiName;
            await ladePokemonInPanel(gewaehlteFormApiName, 'links');
            const linksTitel = document.querySelector('#modalLinks h3');
            if (linksTitel) linksTitel.focus();
        } else {
            if (aktuellesPokemonRechts === gewaehlteFormApiName) return;
            aktuellesPokemonRechts = gewaehlteFormApiName;
            await ladePokemonInPanel(gewaehlteFormApiName, 'rechts');
            const rechtsTitel = document.querySelector('#modalRechts h3');
            if (rechtsTitel) rechtsTitel.focus();
        } // Wenn die gewählte Form bereits angezeigt wird, keine Aktion durchführen

        meldeBarrierefreiStatus(
            aktuelleSprache === 'de'
                ? 'Form im Vergleich aktualisiert. Das andere Pokémon bleibt bestehen.'
                : 'Form updated in comparison. The other Pokémon remains displayed.'
        );
        return;
    } // Wenn zwei verschiedene Pokémon verglichen werden (z. B. Glurak vs. Turtok), nur die angeklickte Seite auf die gewählte Form umstellen

    // In der Einzelansicht oder im reinen Formen-Vergleich wie gewohnt verhalten
    if (istDefault) { // Wenn die gewählte Form die Standardform ist, zurück zur Ursprungsform
        await zurueckZurUrsprungsform(ursprungApiName);
    } else { // Wenn die gewählte Form nicht die Standardform ist, den Formen-Vergleich öffnen
        await oeffneFormVergleich(ursprungApiName, gewaehlteFormApiName);
    } // In der Einzelansicht oder im reinen Formen-Vergleich wie gewohnt verhalten
}
async function oeffneGegner(gegnerApiName, quellSeite) { // Öffnet das rechte Panel im Modal, um ein anderes Pokémon als Gegner anzuzeigen
    const dialog = document.getElementById('pokemonModalDialog');
    const linksPanel = document.getElementById('modalLinks');
    const rechtsPanel = document.getElementById('modalRechts');

    istFormenVergleich = false; // Setzt das Flag, dass der Formen-Vergleich nicht aktiv ist
    aktualisiereModalHeaderZurueckButton(true);
    dialog.classList.add('modal-xl');
    linksPanel.className = 'col-12 col-lg-6';
    rechtsPanel.classList.remove('d-none');
    document.getElementById('modalHauptTitel').innerText = aktuelleSprache === 'de' ? 'Pokémon Vergleich' : 'Pokémon Comparison';

    if (quellSeite === 'links') { // Wenn das linke Panel die Quelle ist, wird das rechte Panel mit dem Gegner geladen
        aktuellesPokemonRechts = gegnerApiName;
        await ladePokemonInPanel(gegnerApiName, 'rechts');
    } else if (quellSeite === 'rechts') { // Wenn das rechte Panel die Quelle ist, wird das linke Panel mit dem Gegner geladen
        const altesRechts = aktuellesPokemonRechts;
        aktuellesPokemonLinks = altesRechts;
        aktuellesPokemonRechts = gegnerApiName;

        await Promise.all([
            ladePokemonInPanel(altesRechts, 'links'),
            ladePokemonInPanel(gegnerApiName, 'rechts')
        ]); // Beide Panels gleichzeitig laden, um die Ladezeit zu verkürzen
    } // Wenn das rechte Panel die Quelle ist, wird das linke Panel mit dem Gegner geladen
    document.querySelector('#pokemonModal .modal-body').scrollTo({ top: 0, behavior: 'smooth' });
} // Öffnet das rechte Panel im Modal, um ein anderes Pokémon als Gegner anzuzeigen

function schliesseRechts(fokusAufLinks = true) { // Schließt das rechte Panel im Modal und gibt den Fokus zurück auf das linke Panel, falls angegeben
    aktuellesPokemonRechts = null;
    istFormenVergleich = false;
    aktualisiereModalHeaderZurueckButton(false);
    document.getElementById('pokemonModalDialog').classList.remove('modal-xl');
    document.getElementById('modalLinks').className = 'col-12';
    const rechtsPanel = document.getElementById('modalRechts');
    rechtsPanel.classList.add('d-none');
    rechtsPanel.innerHTML = '';
    document.getElementById('modalHauptTitel').innerText = 'Pokémon Details';

    if (fokusAufLinks) { // Wenn der Fokus auf das linke Panel zurückgegeben werden soll, wird der Fokus auf den Titel des linken Panels gesetzt
        const linksTitel = document.querySelector('#modalLinks h3');
        if (linksTitel) linksTitel.focus();
        meldeBarrierefreiStatus(
            aktuelleSprache === 'de'
                ? 'Vergleich geschlossen. Zurück zur Einzelansicht.'
                : 'Comparison closed. Returned to single view.'
        ); // Meldet den Status für Screenreader, dass der Vergleich geschlossen wurde und die Ansicht auf das linke Panel zurückgesetzt wurde
    } // Wenn der Fokus auf das linke Panel zurückgegeben werden soll, wird der Fokus auf den Titel des linken Panels gesetzt
} // Schließt das rechte Panel im Modal und gibt den Fokus zurück auf das linke Panel, falls angegeben

async function ladePokemonInPanel(suchNameAPI, seite) { // Lädt die Daten des Pokémon in das angegebene Panel (links oder rechts) im Modal
    const container = document.getElementById(seite === 'links' ? 'modalLinks' : 'modalRechts');
    container.innerHTML = '<div class="p-5 text-center"><span class="spinner-border text-danger" role="status"></span></div>';

    try { // try-Block, um Fehler bei der API-Anfrage abzufangen
        const antwort = await fetch(`https://pokeapi.co/api/v2/pokemon/${suchNameAPI}`);
        const pokemon = await antwort.json();

        const speciesAntwort = await fetch(pokemon.species.url);
        const speciesDaten = await speciesAntwort.json();

        const deObj = speciesDaten.names.find(n => n.language.name === 'de');
        const anzeigeName = aktuelleSprache === 'de' && deObj ? deObj.name : speciesDaten.name;
        const bildUrl = (pokemon.sprites.other && pokemon.sprites.other['official-artwork'] && pokemon.sprites.other['official-artwork'].front_default)
            || pokemon.sprites.front_default
            || '';

        // Sinnvolle Formen & Leiste für weitere Formen aufbauen (ohne Totem-Duplikate)
        const varianten = holeSinnvolleVarianten(speciesDaten);
        const ursprungVariante = varianten.find(v => v.is_default) || varianten[0];
        const ursprungApiName = ursprungVariante ? ursprungVariante.pokemon.name : pokemon.name;
        const aktuelleVariante = varianten.find(v => v.pokemon.name === pokemon.name);
        const aktuellesFormLabel = varianten.length > 1
            ? formatiereFormLabel(pokemon.name, speciesDaten.name, Boolean(aktuelleVariante && aktuelleVariante.is_default))
            : ''; // Formatiert den Label-Text für die aktuelle Form, falls es mehrere Formen gibt

        const formBadgeHTML = aktuellesFormLabel
            ? `<div class="mb-2"><span class="badge ${aktuelleVariante && aktuelleVariante.is_default ? 'bg-dark' : 'bg-danger'}">${aktuellesFormLabel}</span></div>`
            : ''; // Erstellt den HTML-Code für das Form-Badge, falls es mehrere Formen gibt

        // Typ-Badges direkt im Modal anzeigen (wichtig für Formen mit geänderten Typen wie Burmadame)
        let modalTypHTML = '<div class="d-flex justify-content-center flex-wrap gap-1 mb-2">';
        pokemon.types.forEach(typInfo => {
            const eng = typInfo.type.name;
            const anzeigeTyp = aktuelleSprache === 'de' ? (typUebersetzung[eng] || eng) : eng;
            modalTypHTML += `<span class="typ-badge typ-${eng} text-capitalize">${anzeigeTyp}</span>`;
        }); // Iteriert über jeden Typ des Pokémon und erstellt ein Badge für jeden Typ
        modalTypHTML += '</div>'; // Schließt das Typ-Badge-Container-Div

        // Weitere Formen als barrierefreie Auswahl-Leiste anzeigen
        let weitereFormenHTML = ''; // Initialisiert den HTML-Code für die Leiste mit weiteren Formen
        if (varianten.length > 1) { // Wenn es mehr als eine Form gibt, wird die Leiste mit weiteren Formen erstellt
            const formenTitel = aktuelleSprache === 'de' ? 'Weitere Formen anzeigen:' : 'Show other forms:';
            const buttonsHTML = varianten.map(variante => {
                const formLabel = formatiereFormLabel(variante.pokemon.name, speciesDaten.name, variante.is_default);
                const istAktiv = variante.pokemon.name === pokemon.name;
                const klickAktion = `wechsleFormImModal('${ursprungApiName}', '${variante.pokemon.name}', ${Boolean(variante.is_default)}, '${seite}')`;

                return ` 
                    <button type="button"
                            class="btn btn-sm ${istAktiv ? 'btn-danger' : 'btn-outline-dark'}"
                            ${istAktiv ? 'aria-current="true"' : ''}
                            onclick="${klickAktion}">
                        ${formLabel}
                    </button>`;
            }).join(''); // Erstellt einen Button für jede Form, wobei die aktuelle Form hervorgehoben wird und die Klickaktion die Funktion zum Wechseln der Form aufruft

            weitereFormenHTML = `
                <div class="bg-light border rounded p-2 mb-3 text-start" role="region" aria-label="${formenTitel}">
                    <div class="small fw-bold text-muted mb-2">${formenTitel}</div>
                    <div class="d-flex flex-wrap gap-1">${buttonsHTML}</div>
                </div>
            `;
        } // Wenn es mehr als eine Form gibt, wird die Leiste mit weiteren Formen erstellt

        let infoObj = speciesDaten.flavor_text_entries.find(entry => entry.language.name === aktuelleSprache);
        let fallbackGenutzt = false;
        if (!infoObj && aktuelleSprache === 'de') {
            infoObj = speciesDaten.flavor_text_entries.find(entry => entry.language.name === 'en');
            fallbackGenutzt = true;
        } // Wenn keine Beschreibung in der aktuellen Sprache gefunden wird, wird auf Englisch zurückgegriffen (nur für Deutsch)
        let infoText = infoObj
            ? infoObj.flavor_text.replace(/[\n\f\r]/g, ' ')
            : (aktuelleSprache === 'de' ? 'Keine Beschreibung verfügbar.' : 'No description available.');
        if (fallbackGenutzt) {
            infoText += ' (Beschreibung in der API aktuell nur auf Englisch verfügbar)';
        } // Wenn auf Englisch zurückgegriffen wurde, wird ein Hinweis hinzugefügt

        // Geschlecht inkl. erklärendem Satz berechnen
        let geschlechtHTML = '';
        let geschlechtSatz = '';
        const rate = speciesDaten.gender_rate;

        if (rate === -1) { // Geschlechtslos
            geschlechtHTML = `<span class="badge bg-secondary">${aktuelleSprache === 'de' ? 'Geschlechtslos' : 'Genderless'}</span>`;
            geschlechtSatz = aktuelleSprache === 'de'
                ? `${anzeigeName} ist geschlechtslos.`
                : `${anzeigeName} is genderless.`;
        } else { // Geschlecht vorhanden
            const weiblichProzent = (rate / 8) * 100;
            const maennlichProzent = 100 - weiblichProzent;

            if (maennlichProzent > 0) { // Wenn es männliche Exemplare gibt, wird ein Badge für männlich erstellt
                geschlechtHTML += `<span class="badge bg-primary me-1" aria-label="Männlich">♂ ${maennlichProzent}%</span>`;
            } // Wenn es weibliche Exemplare gibt, wird ein Badge für weiblich erstellt
            if (weiblichProzent > 0) { // Wenn es weibliche Exemplare gibt, wird ein Badge für weiblich erstellt
                geschlechtHTML += `<span class="badge bg-danger" aria-label="Weiblich">♀ ${weiblichProzent}%</span>`;
            } // Wenn es männliche Exemplare gibt, wird ein Badge für männlich erstellt

            if (maennlichProzent === 100) { // Wenn alle Exemplare männlich sind, wird ein entsprechender Satz erstellt
                geschlechtSatz = aktuelleSprache === 'de'
                    ? `100 % der Exemplare von ${anzeigeName} sind männlich.`
                    : `100% of ${anzeigeName} are male.`; // Wenn alle Exemplare männlich sind, wird ein entsprechender Satz erstellt
            } else if (weiblichProzent === 100) { // Wenn alle Exemplare weiblich sind, wird ein entsprechender Satz erstellt
                geschlechtSatz = aktuelleSprache === 'de' 
                    ? `100 % der Exemplare von ${anzeigeName} sind weiblich.`
                    : `100% of ${anzeigeName} are female.`;
            } else { // Wenn es sowohl männliche als auch weibliche Exemplare gibt, wird ein Satz mit beiden Prozentangaben erstellt
                geschlechtSatz = aktuelleSprache === 'de'
                    ? `Bei ${anzeigeName} sind ${maennlichProzent} % der Exemplare männlich und ${weiblichProzent} % weiblich.`
                    : `For ${anzeigeName}, ${maennlichProzent}% are male and ${weiblichProzent}% are female.`;
            } // Wenn es sowohl männliche als auch weibliche Exemplare gibt, wird ein Satz mit beiden Prozentangaben erstellt
        } // Geschlecht inkl. erklärendem Satz berechnen
        geschlechtHTML += `<div class="small text-muted mt-1">${geschlechtSatz}</div>`;

// Grösse, Gewicht & Basiswerte als Bootstrap-Fortschrittsbalken (Progress)
        const groesseMeter = pokemon.height ? (pokemon.height / 10).toFixed(1) : '-';
        const gewichtKg = pokemon.weight ? (pokemon.weight / 10).toFixed(1) : '-';
        const groesseText = aktuelleSprache === 'de' ? groesseMeter.replace('.', ',') : groesseMeter;
        const gewichtText = aktuelleSprache === 'de' ? gewichtKg.replace('.', ',') : gewichtKg;

        let gesamtWert = 0; // Variable, um die Summe der Basiswerte zu berechnen
        const statZeilenHTML = (pokemon.stats || []).map(s => {
            const wert = s.base_stat;
            gesamtWert += wert;
            const statKey = s.stat.name;
            const statLabel = statUebersetzung[statKey]
                ? statUebersetzung[statKey][aktuelleSprache]
                : statKey;
            const prozent = Math.min(100, Math.round((wert / 255) * 100));

            let balkenFarbe = 'bg-danger'; // Standardfarbe für niedrige Werte
            if (wert >= 110) {
                balkenFarbe = 'bg-success';
            } else if (wert >= 80) {
                balkenFarbe = 'bg-info';
            } else if (wert >= 55) {
                balkenFarbe = 'bg-warning';
            } // Setzt die Farbe des Fortschrittsbalkens basierend auf dem Wert der Basiswerte

            return `
                <div class="d-flex align-items-center gap-2 mb-1">
                    <span class="small text-muted text-start" style="width: 95px;">${statLabel}</span>
                    <span class="small fw-bold text-end" style="width: 32px;">${wert}</span>
                    <div class="progress flex-grow-1" role="progressbar"
                         aria-label="${statLabel}: ${wert}"
                         aria-valuenow="${wert}" aria-valuemin="0" aria-valuemax="255"
                         style="height: 10px;">
                        <div class="progress-bar ${balkenFarbe}" style="width: ${prozent}%;"></div>
                    </div> 
                </div>`; // Erstellt eine Zeile für jeden Basiswert mit dem Namen, dem Wert und einem Fortschrittsbalken, der die relative Stärke des Wertes anzeigt
        }).join(''); // Verbindet alle Zeilen der Basiswerte zu einem einzigen HTML-String

        const basiswerteHTML = `
            <div class="border rounded p-2 mb-3 text-start">
                <div class="d-flex justify-content-between align-items-center small text-muted border-bottom pb-1 mb-2">
                    <span><strong>${aktuelleSprache === 'de' ? 'Grösse' : 'Height'}:</strong> ${groesseText} m</span>
                    <span><strong>${aktuelleSprache === 'de' ? 'Gewicht' : 'Weight'}:</strong> ${gewichtText} kg</span>
                </div>
                <div class="d-flex justify-content-between align-items-center mb-2">
                    <span class="small fw-bold">${aktuelleSprache === 'de' ? 'Basiswerte' : 'Base Stats'}</span>
                    <span class="badge bg-dark">${aktuelleSprache === 'de' ? 'Gesamt' : 'Total'}: ${gesamtWert}</span>
                </div>
                ${statZeilenHTML}
            </div>
        `; // Erstellt den HTML-Code für die Anzeige der Grösse, des Gewichts und der Basiswerte des Pokémon, einschließlich der Gesamtwerte und der Fortschrittsbalken für jeden Basiswert

        // Fähigkeiten
        let faehigkeitenHTML = '<ul class="list-group list-group-flush">'; // Initialisiert den HTML-Code für die Liste der Fähigkeiten des Pokémon
        for (let f of pokemon.abilities) { // Iteriert über jede Fähigkeit des Pokémon
            const abilityAntwort = await fetch(f.ability.url);
            const abilityDaten = await abilityAntwort.json();
            const langObj = abilityDaten.names.find(n => n.language.name === aktuelleSprache);
            const anzeigeFaehigkeit = langObj ? langObj.name : f.ability.name.replace('-', ' ');
            const descObj = abilityDaten.flavor_text_entries.find(entry => entry.language.name === aktuelleSprache);
            const anzeigeDesc = descObj ? descObj.flavor_text.replace(/[\n\f\r]/g, ' ') : '';
            const versteckt = f.is_hidden ? (aktuelleSprache === 'de' ? ' <b class="text-danger">(Versteckt)</b>' : ' <b class="text-danger">(Hidden)</b>') : '';

            faehigkeitenHTML += `
                <li class="list-group-item text-start">
                    <strong class="text-capitalize">${anzeigeFaehigkeit}${versteckt}</strong><br>
                    <small class="text-muted">${anzeigeDesc}</small>
                </li>`; // Erstellt eine Listeneintrag für jede Fähigkeit des Pokémon, einschließlich des Namens, einer Beschreibung und einem Hinweis, ob die Fähigkeit versteckt ist
        } // Schließt die Liste der Fähigkeiten des Pokémon
        faehigkeitenHTML += '</ul>'; 

        // Attacken (Auswahl von 5)
        let attackenHTML = '<ul class="list-group list-group-flush">';
        const limitierteAttacken = pokemon.moves.slice(0, 5);
        if (limitierteAttacken.length === 0) {
            attackenHTML += `<li class="list-group-item text-muted">${aktuelleSprache === 'de' ? 'Keine Attacken gefunden.' : 'No moves found.'}</li>`;
        } else { // Wenn keine Attacken gefunden wurden, wird eine entsprechende Nachricht angezeigt
            for (let m of limitierteAttacken) {
                const moveAntwort = await fetch(m.move.url);
                const moveDaten = await moveAntwort.json();
                const langObjMove = moveDaten.names.find(n => n.language.name === aktuelleSprache);
                const anzeigeMoveName = langObjMove ? langObjMove.name : m.move.name.replace('-', ' ');
                const power = moveDaten.power ? moveDaten.power : '-';
                const accuracy = moveDaten.accuracy ? moveDaten.accuracy : '-';
                const engMoveTyp = moveDaten.type.name;
                const deMoveTyp = aktuelleSprache === 'de' ? (typUebersetzung[engMoveTyp] || engMoveTyp) : engMoveTyp;

                attackenHTML += `
                    <li class="list-group-item text-start">
                        <strong class="text-capitalize">${anzeigeMoveName}</strong>
                        <span class="badge bg-secondary float-end typ-${engMoveTyp}">${deMoveTyp}</span><br>
                        <small class="text-muted">
                            ${aktuelleSprache === 'de' ? 'Stärke' : 'Power'}: ${power} |
                            ${aktuelleSprache === 'de' ? 'Genauigkeit' : 'Accuracy'}: ${accuracy}
                        </small>
                    </li>`; // Erstellt eine Listeneintrag für jede Attacke des Pokémon, einschließlich des Namens, der Stärke, der Genauigkeit und des Typs der Attacke
            }
        }
        attackenHTML += '</ul>'; // Schließt die Liste der Attacken des Pokémon

        // Stärken & Schwächen
        const schwaechenSet = new Set();
        const resistenzenSet = new Set();
        const staerkenSet = new Set();
        for (let t of pokemon.types) { // Iteriert über jeden Typ des Pokémon, um die Stärken und Schwächen zu berechnen
            const typAntwort = await fetch(t.type.url);
            const typDaten = await typAntwort.json();
            typDaten.damage_relations.double_damage_from.forEach(x => schwaechenSet.add(x.name));
            typDaten.damage_relations.half_damage_from.forEach(x => resistenzenSet.add(x.name));
            typDaten.damage_relations.no_damage_from.forEach(x => resistenzenSet.add(x.name));
            typDaten.damage_relations.double_damage_to.forEach(x => staerkenSet.add(x.name));
        } // Iteriert über jeden Typ des Pokémon, um die Stärken und Schwächen zu berechnen
        resistenzenSet.forEach(res => schwaechenSet.delete(res)); // Entfernt Typen, die sowohl als Schwäche als auch als Resistenz auftreten, aus der Schwächenliste

        const baueTypListe = (typSet) => { // Funktion, um eine Liste von Typen als HTML zu erstellen
            if (typSet.size === 0) return `<p class="text-muted small mb-2">${aktuelleSprache === 'de' ? 'Keine besonderen.' : 'None.'}</p>`;
            let html = '<div class="d-flex flex-column gap-2 mb-3">';
            typSet.forEach(engTyp => { // Iteriert über jeden Typ im Set, um die Anzeige zu erstellen
                const anzeigeTyp = aktuelleSprache === 'de' ? (typUebersetzung[engTyp] || engTyp) : engTyp;
                const gegner = typBeispielGegner[engTyp];
                const gegnerName = gegner ? (aktuelleSprache === 'de' ? gegner.de : gegner.en) : '';

                html += `
                    <div class="d-flex justify-content-between align-items-center border-bottom pb-1">
                        <span class="typ-badge typ-${engTyp} text-capitalize">${anzeigeTyp}</span>
                        ${gegner ? `
                            <button type="button" class="btn btn-outline-secondary btn-sm py-0 px-2" onclick="oeffneGegner('${gegner.api}', '${seite}')">
                                ${aktuelleSprache === 'de' ? 'z.B.' : 'e.g.'} ${gegnerName} ↗
                            </button>` : ''}
                    </div>`; // Erstellt eine Zeile für jeden Typ, einschließlich eines Buttons, um ein Beispiel-Gegner-Pokémon zu öffnen, falls verfügbar
            });
            html += '</div>'; // Schließt das Container-Div für die Typ-Liste
            return html; // Gibt den HTML-Code für die Typ-Liste zurück
        }; // Funktion, um eine Liste von Typen als HTML zu erstellen

        const staerkenHTML = `
            <h5 class="fw-bold text-danger small mb-2">${aktuelleSprache === 'de' ? 'Schwach gegen (2× Schaden):' : 'Weak against (2× damage):'}</h5>
            ${baueTypListe(schwaechenSet)}
            <h5 class="fw-bold text-success small mb-2">${aktuelleSprache === 'de' ? 'Stark gegen (2× Schaden):' : 'Strong against (2× damage):'}</h5>
            ${baueTypListe(staerkenSet)}
        `; // Erstellt den HTML-Code für die Anzeige der Stärken und Schwächen des Pokémon, einschließlich der Typen, gegen die es schwach oder stark ist

        container.innerHTML = `
            <div class="text-center position-relative">
                <h3 class="fw-bold text-capitalize fs-4 mb-1" tabindex="-1">${anzeigeName}</h3>
                ${formBadgeHTML}
                <div class="d-flex align-items-center justify-content-center mb-2" style="height: 180px;">
                    <img src="${bildUrl}" alt="${anzeigeName}${aktuellesFormLabel ? ' – ' + aktuellesFormLabel : ''}" class="img-fluid mh-100">
                </div>
                ${modalTypHTML}
                <div class="mb-2">${geschlechtHTML}</div>
                <p class="text-muted small fst-italic mb-3">${infoText}</p>
                ${weitereFormenHTML}
                ${basiswerteHTML}

                <div class="accordion text-start" id="accordion-${seite}">

                <div class="accordion text-start" id="accordion-${seite}">
                    <div class="accordion-item">
                        <h4 class="accordion-header">
                            <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseOne-${seite}">
                                ${aktuelleSprache === 'de' ? 'Fähigkeiten & Infos' : 'Abilities & Info'}
                            </button>
                        </h4>
                        <div id="collapseOne-${seite}" class="accordion-collapse collapse" data-bs-parent="#accordion-${seite}">
                            <div class="accordion-body p-0">${faehigkeitenHTML}</div>
                        </div>
                    </div>

                    <div class="accordion-item">
                        <h4 class="accordion-header">
                            <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseTwo-${seite}">
                                ${aktuelleSprache === 'de' ? 'Attacken (Auswahl)' : 'Moves (Selection)'}
                            </button>
                        </h4>
                        <div id="collapseTwo-${seite}" class="accordion-collapse collapse" data-bs-parent="#accordion-${seite}">
                            <div class="accordion-body p-0">${attackenHTML}</div>
                        </div>
                    </div>

                    <div class="accordion-item">
                        <h4 class="accordion-header">
                            <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseThree-${seite}">
                                ${aktuelleSprache === 'de' ? 'Stärken & Schwächen' : 'Strengths & Weaknesses'}
                            </button>
                        </h4>
                        <div id="collapseThree-${seite}" class="accordion-collapse collapse" data-bs-parent="#accordion-${seite}">
                            <div class="accordion-body">${staerkenHTML}</div>
                        </div>
                    </div>
                </div>
            </div>
        `; // Setzt den inneren HTML-Inhalt des Containers auf die erstellte HTML-Struktur, die alle Informationen über das Pokémon enthält
    } catch (fehler) { // Fehlerbehandlung, falls die API-Anfrage fehlschlägt
        container.innerHTML = `<p class="text-danger text-center">${aktuelleSprache === 'de' ? 'Fehler beim Laden.' : 'Error loading.'}</p>`;
    } // Fehlerbehandlung, falls die API-Anfrage fehlschlägt
}

// --- Filter- & Sortier-Logik ---
function datenFilternUndSortieren() { // Filtert und sortiert die Pokémon-Daten basierend auf dem Suchbegriff und dem ausgewählten Typ
    const suchbegriff = suchfeld.value.trim().toLowerCase(); // Der Suchbegriff aus dem Suchfeld, in Kleinbuchstaben umgewandelt
    const gewaehlterTyp = typFilter.value; // Der ausgewählte Typ aus dem Dropdown-Menü

    let gefiltert = aktuellePokemonDaten; // Startet mit allen aktuellen Pokémon-Daten

    if (suchbegriff === '') { // Wenn kein Suchbegriff eingegeben wurde, wird nur nach Typ gefiltert
        if (gewaehlterTyp !== 'alle') {
            gefiltert = gefiltert.filter(p => p.types.some(t => t.type.name === gewaehlterTyp));
        } // Wenn ein Suchbegriff eingegeben wurde, wird nach Name und Typ gefiltert
    } else { // Wenn ein Suchbegriff eingegeben wurde, wird nach Name und Typ gefiltert
        gefiltert = gefiltert.filter(p => {
            const suchName = aktuelleSprache === 'de' ? p.nameDE.toLowerCase() : p.nameEN.toLowerCase();
            return suchName.includes(suchbegriff);
        }); // Filtert die Pokémon-Daten basierend auf dem Suchbegriff im Namen (je nach aktueller Sprache)
    } // Wenn ein Suchbegriff eingegeben wurde, wird nach Name und Typ gefiltert

    if (alphabetischSortiert) { // Wenn die alphabetische Sortierung aktiviert ist, werden die gefilterten Pokémon-Daten alphabetisch nach dem Namen in der aktuellen Sprache sortiert
        gefiltert.sort((a, b) => { // Sortiert die gefilterten Pokémon-Daten alphabetisch basierend auf dem Namen in der aktuellen Sprache
            const nameA = aktuelleSprache === 'de' ? a.nameDE : a.nameEN;
            const nameB = aktuelleSprache === 'de' ? b.nameDE : b.nameEN;
            return nameA.localeCompare(nameB); // Verwendet localeCompare, um die Namen korrekt zu vergleichen, auch bei Sonderzeichen
        }); // Sortiert die gefilterten Pokémon-Daten alphabetisch basierend auf dem Namen in der aktuellen Sprache
    } else { // Wenn die alphabetische Sortierung deaktiviert ist, werden die gefilterten Pokémon-Daten nach der ID sortiert
        gefiltert.sort((a, b) => a.id - b.id);
    } // Sortiert die gefilterten Pokémon-Daten nach der ID, um die ursprüngliche Reihenfolge beizubehalten
    zeigePokemon(gefiltert); // Zeigt die gefilterten und sortierten Pokémon-Daten im Raster an
} // Filtert und sortiert die Pokémon-Daten basierend auf dem Suchbegriff und dem ausgewählten Typ

// --- Globale Suche ---
let suchTimer; // Timer-Variable, um die Eingabe im Suchfeld zu verzögern und unnötige API-Anfragen zu vermeiden

suchfeld.addEventListener('input', () => {
    clearTimeout(suchTimer); // Löscht den vorherigen Timer, um die Suche zu verzögern und unnötige API-Anfragen zu vermeiden

    suchTimer = setTimeout(async () => {
        const suchbegriff = suchfeld.value.trim().toLowerCase(); // Der Suchbegriff aus dem Suchfeld, in Kleinbuchstaben umgewandelt

        if (suchbegriff === '') {
            datenFilternUndSortieren(); // Wenn das Suchfeld leer ist, werden die Pokémon-Daten nur nach Typ gefiltert und sortiert
            return; 
        } // Wenn ein Suchbegriff eingegeben wurde, wird zuerst lokal nach passenden Pokémon gesucht

        let lokalGefunden = aktuellePokemonDaten.filter(p => {
            const suchName = aktuelleSprache === 'de' ? p.nameDE.toLowerCase() : p.nameEN.toLowerCase();
            return suchName.includes(suchbegriff);
        }); // Filtert die aktuellen Pokémon-Daten lokal basierend auf dem Suchbegriff im Namen (je nach aktueller Sprache)

        if (lokalGefunden.length > 0) {
            zeigePokemon(lokalGefunden);
            return;
        } // Wenn keine lokalen Treffer gefunden wurden, wird die API nach passenden Pokémon durchsucht

        const lexiconTrefferNamen = Object.keys(pokemonLexikon).filter(name => name.includes(suchbegriff));

        if (lexiconTrefferNamen.length > 0) {
            statusMeldung.innerText = aktuelleSprache === 'de' ? 'Lade Treffer...' : 'Loading matches...';
            kartenRaster.innerHTML = ''; // Leert das Raster, um Platz für die neuen Treffer zu schaffen

            try { // try-Block, um Fehler bei der API-Anfrage abzufangen
                const anfragen = lexiconTrefferNamen.map(async (trefferName) => {
                    const pokemonId = pokemonLexikon[trefferName];
                    const basisAntwort = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemonId}`);
                    const basisDaten = await basisAntwort.json();

                    const artAntwort = await fetch(basisDaten.species.url);
                    const artDaten = await artAntwort.json();

                    const deName = artDaten.names.find(n => n.language.name === 'de');
                    basisDaten.nameEN = basisDaten.name;
                    basisDaten.nameDE = deName ? deName.name : basisDaten.name;
                    basisDaten.evolutionUrl = artDaten.evolution_chain.url;

                    return basisDaten; // Gibt die vollständigen Pokémon-Daten zurück, einschließlich der deutschen und englischen Namen sowie der Evolutionskette-URL
                }); // Erstellt ein Array von Promises, um die Daten für jedes gefundene Pokémon asynchron zu laden

                const geladeneLexikonPokemon = await Promise.all(anfragen);
                statusMeldung.innerText = '';
                zeigePokemon(geladeneLexikonPokemon);
            } catch (fehler) { // Fehlerbehandlung, falls die API-Anfrage fehlschlägt
                statusMeldung.innerText = aktuelleSprache === 'de' ? 'Fehler beim Laden.' : 'Error loading.';
            } // Fehlerbehandlung, falls die API-Anfrage fehlschlägt
        } else { // Wenn keine Treffer im Lexikon gefunden wurden, wird eine entsprechende Meldung angezeigt
            kartenRaster.innerHTML = '';
            statusMeldung.innerText = aktuelleSprache === 'de'
                ? 'Nicht gefunden. (Evtl. noch nicht im Lexikon eingetragen)'
                : 'Not found.';
        } // Wenn keine Treffer im Lexikon gefunden wurden, wird eine entsprechende Meldung angezeigt
    }, 500); // Verzögert die Suche um 500 Millisekunden, um unnötige API-Anfragen zu vermeiden, während der Benutzer tippt
}); // Verzögert die Suche um 500 Millisekunden, um unnötige API-Anfragen zu vermeiden, während der Benutzer tippt

// --- UI-Übersetzung (DE & EN) ---
function aktualisiereSortierButtonText() { // Aktualisiert den Text des Sortier-Buttons basierend auf der aktuellen Sprache und dem Sortiermodus
    if (aktuelleSprache === 'de') { // Wenn die aktuelle Sprache Deutsch ist, wird der Text des Sortier-Buttons auf Deutsch gesetzt
        sortierButton.innerText = alphabetischSortiert ? 'Sortieren 1-9 ↕' : 'Sortieren A-Z ↕';
    } else { // Wenn die aktuelle Sprache Englisch ist, wird der Text des Sortier-Buttons auf Englisch gesetzt
        sortierButton.innerText = alphabetischSortiert ? 'Sort 1-9 ↕' : 'Sort A-Z ↕';
    } // Setzt den Text des Sortier-Buttons basierend auf dem aktuellen Sortiermodus (alphabetisch oder nach ID)
} // Aktualisiert den Text des Sortier-Buttons basierend auf der aktuellen Sprache und dem Sortiermodus

function aktualisiereFilterSprache() { // Übersetzt die Filter-Elemente (Suchfeld, Typ-Filter, Generation-Filter, Trainer-Filter) basierend auf der aktuellen Sprache
    // 1. Suchfeld
    suchfeld.placeholder = aktuelleSprache === 'de' ? 'Pokémon suchen...' : 'Search Pokémon...';

    // 2. Typ-Filter ("Alle Typen" + alle 18 Typen)
    if (typFilter) { // Überprüft, ob der Typ-Filter existiert, bevor die Optionen aktualisiert werden
        Array.from(typFilter.options).forEach(opt => {
            if (opt.value === 'alle') {
                opt.text = aktuelleSprache === 'de' ? 'Alle Typen' : 'All Types';
            } else { // Übersetzt die Typen basierend auf der aktuellen Sprache
                const text = aktuelleSprache === 'de'
                    ? (typUebersetzung[opt.value] || opt.value)
                    : opt.value;
                opt.text = text.charAt(0).toUpperCase() + text.slice(1);
            } // Übersetzt die Typen basierend auf der aktuellen Sprache und setzt den ersten Buchstaben auf Großbuchstaben
        }); // Iteriert über jede Option im Typ-Filter und aktualisiert den Text basierend auf der aktuellen Sprache
    } // Überprüft, ob der Typ-Filter existiert, bevor die Optionen aktualisiert werden

    // 3. Generation-Filter (inkl. Einall <-> Unova)
    if (genFilter) { // Überprüft, ob der Generation-Filter existiert, bevor die Optionen aktualisiert werden
        const genTexte = { // Übersetzungen für die Generationen
            '1': { de: 'Generation 1 (Kanto)', en: 'Generation 1 (Kanto)' },
            '2': { de: 'Generation 2 (Johto)', en: 'Generation 2 (Johto)' },
            '3': { de: 'Generation 3 (Hoenn)', en: 'Generation 3 (Hoenn)' },
            '4': { de: 'Generation 4 (Sinnoh)', en: 'Generation 4 (Sinnoh)' },
            '5': { de: 'Generation 5 (Einall)', en: 'Generation 5 (Unova)' },
            '6': { de: 'Generation 6 (Kalos)', en: 'Generation 6 (Kalos)' },
            '7': { de: 'Generation 7 (Alola)', en: 'Generation 7 (Alola)' },
            '8': { de: 'Generation 8 (Galar)', en: 'Generation 8 (Galar)' },
            '9': { de: 'Generation 9 (Paldea)', en: 'Generation 9 (Paldea)' }
        }; // Übersetzungen für die Generationen
        Array.from(genFilter.options).forEach(opt => {
            if (genTexte[opt.value]) { // Überprüft, ob es eine Übersetzung für die aktuelle Option gibt
                opt.text = genTexte[opt.value][aktuelleSprache];
            } // Übersetzt die Generationen basierend auf der aktuellen Sprache
        }); // Iteriert über jede Option im Generation-Filter und aktualisiert den Text basierend auf der aktuellen Sprache
    } // Überprüft, ob der Generation-Filter existiert, bevor die Optionen aktualisiert werden

    // 4. Trainer-Filter (Kategorien, Trainernamen & dynamischer Übersicht-Text)
    if (trainerFilter) { // Überprüft, ob der Trainer-Filter existiert, bevor die Optionen aktualisiert werden
        const trainerOptionTexte = { // Übersetzungen für die Trainer-Optionen
            'ash':        { de: 'Ash Ketchum', en: 'Ash Ketchum' },
            'misty':      { de: 'Misty', en: 'Misty' },
            'rocko':      { de: 'Rocko', en: 'Brock' },
            'maike':      { de: 'Maike', en: 'May' },
            'lucia':      { de: 'Lucia', en: 'Dawn' },
            'cynthia':    { de: 'Cynthia (Champ)', en: 'Cynthia (Champion)' },
            'siegfried':  { de: 'Siegfried (Champ)', en: 'Lance (Champion)' },
            'red':        { de: 'Rot', en: 'Red' },
            'sabrina':    { de: 'Sabrina', en: 'Sabrina' },
            'gary':       { de: 'Gary Eich', en: 'Gary Oak' },
            'teamRocket': { de: 'Team Rocket (Jessie & James)', en: 'Team Rocket (Jessie & James)' },
            'giovanni':   { de: 'Giovanni (Team Rocket Boss)', en: 'Giovanni (Team Rocket Boss)' }
        }; // Übersetzungen für die Trainer-Optionen

        Array.from(trainerFilter.options).forEach(opt => {
            if (trainerOptionTexte[opt.value]) {
                opt.text = trainerOptionTexte[opt.value][aktuelleSprache];
            } // Übersetzt die Trainer-Optionen basierend auf der aktuellen Sprache
        }); // Iteriert über jede Option im Trainer-Filter und aktualisiert den Text basierend auf der aktuellen Sprache

        const gruppenTexte = [
            { de: 'Helden & Begleiter', en: 'Heroes & Companions' },
            { de: 'Champions & Arenaleiter', en: 'Champions & Gym Leaders' },
            { de: 'Rivalen & Schurken', en: 'Rivals & Villains' }
        ]; // Übersetzungen für die Trainer-Gruppen
        trainerFilter.querySelectorAll('optgroup').forEach((gruppe, index) => {
            if (gruppenTexte[index]) {
                gruppe.label = gruppenTexte[index][aktuelleSprache];
            } // Übersetzt die Trainer-Gruppen basierend auf der aktuellen Sprache
        }); // Iteriert über jede Optgroup im Trainer-Filter und aktualisiert das Label basierend auf der aktuellen Sprache

        aktualisiereTrainerStandardOption(trainerFilter.value);
        if (trainerFilter.value) {
            aktualisiereTrainerBanner(trainerFilter.value);
        } // Aktualisiert die Trainer-Standardoption und das Banner basierend auf der aktuellen Auswahl im Trainer-Filter
    } // Überprüft, ob der Trainer-Filter existiert, bevor die Optionen aktualisiert werden

    // 5. Sortier-Button
    aktualisiereSortierButtonText();
} // Übersetzt die Filter-Elemente (Suchfeld, Typ-Filter, Generation-Filter, Trainer-Filter) basierend auf der aktuellen Sprache

// --- Typ-Karten Modal ---
function formatiereTypText(text) {
    return text
    .replace(' Nutzen:', '<br><strong class="text-danger d-inline-block mt-2">Nutzen:</strong>')
    .replace(' Utility:', '<br><strong class="text-danger d-inline-block mt-2">Utility:</strong>');
} // Formatiert den Text der Typ-Erklärungen, indem bestimmte Schlüsselwörter hervorgehoben und in neue Zeilen umgebrochen werden

function oeffneTypKarte(engTyp) { // Öffnet das Modal-Fenster für die Typ-Karte basierend auf dem englischen Typnamen
    const dialog = document.getElementById('typModalDialog'); // Holt das Dialog-Element des Modals
    dialog.classList.remove('modal-lg'); // Entfernt die Klasse "modal-lg", um das Modal-Fenster in der Standardgröße anzuzeigen

    const anzeigeTyp = aktuelleSprache === 'de' ? (typUebersetzung[engTyp] || engTyp) : engTyp;
    const rohText = typErklaerungen[engTyp]
        ? (aktuelleSprache === 'de' ? typErklaerungen[engTyp].de : typErklaerungen[engTyp].en)
        : ''; // Holt den Text der Typ-Erklärung basierend auf der aktuellen Sprache; falls keine Erklärung vorhanden ist, wird ein leerer String verwendet

    document.getElementById('typModalTitel').innerText = aktuelleSprache === 'de' ? `Typ: ${anzeigeTyp}` : `Type: ${anzeigeTyp}`;
    document.getElementById('typModalInhalt').innerHTML = `
        <div class="card border-0 text-center">
            <div class="card-body">
                <span class="typ-badge typ-${engTyp} fs-5 px-4 py-2 text-capitalize mb-3 d-inline-block">${anzeigeTyp}</span>
                <p class="card-text text-start mt-2">${formatiereTypText(rohText)}</p>
                <hr>
                <button class="btn btn-outline-danger btn-sm" onclick="oeffneAlleTypKarten()">
                    ${aktuelleSprache === 'de' ? 'Alle 18 Typ-Karten ansehen' : 'View all 18 type cards'}
                </button>
            </div>
        </div>
    `; // Setzt den Titel und den Inhalt des Modals basierend auf dem ausgewählten Typ und der aktuellen Sprache; fügt einen Button hinzu, um alle Typ-Karten anzuzeigen

    const modalEl = document.getElementById('typModal');
    window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
} // Öffnet das Modal-Fenster für die Typ-Karte basierend auf dem englischen Typnamen

function oeffneAlleTypKarten() {
    const dialog = document.getElementById('typModalDialog');
    dialog.classList.add('modal-lg'); // Fügt die Klasse "modal-lg" hinzu, um das Modal-Fenster in der größeren Größe anzuzeigen

    document.getElementById('typModalTitel').innerText = aktuelleSprache === 'de' ? 'Alle 18 Pokémon-Typen' : 'All 18 Pokémon Types';

    let kartenHTML = '<div class="row row-cols-1 row-cols-md-2 g-3">';
    Object.keys(typErklaerungen).forEach(engTyp => {
        const anzeigeTyp = aktuelleSprache === 'de' ? (typUebersetzung[engTyp] || engTyp) : engTyp;
        const rohText = aktuelleSprache === 'de' ? typErklaerungen[engTyp].de : typErklaerungen[engTyp].en;

        kartenHTML += `
            <div class="col">
                <div class="card h-100 shadow-sm">
                    <div class="card-body">
                        <span class="typ-badge typ-${engTyp} text-capitalize mb-2 d-inline-block">${anzeigeTyp}</span>
                        <p class="card-text small text-muted mb-0">${formatiereTypText(rohText)}</p>
                    </div>
                </div>
            </div>
        `;
    }); // Iteriert über alle Typ-Erklärungen und erstellt für jeden Typ eine Karte mit dem Typnamen und der Erklärung, formatiert basierend auf der aktuellen Sprache
    kartenHTML += '</div>';

    document.getElementById('typModalInhalt').innerHTML = kartenHTML;

    const modalEl = document.getElementById('typModal');
    window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
} // Öffnet das Modal-Fenster, um alle 18 Typ-Karten anzuzeigen, und erstellt den Inhalt basierend auf den Typ-Erklärungen und der aktuellen Sprache

function aktualisiereTrainerStandardOption(trainerKey) {
    if (!trainerFilter) return;
    const defaultOpt = trainerFilter.querySelector('option[value=""]');
    if (!defaultOpt) return; // Überprüft, ob die Standardoption im Trainer-Filter existiert, bevor der Text aktualisiert wird

    trainerFilter.setAttribute(
        'aria-label',
        aktuelleSprache === 'de' ? 'Bekannte Trainer-Teams' : 'Famous Trainer Teams'
    ); // Setzt das ARIA-Label des Trainer-Filters basierend auf der aktuellen Sprache, um die Zugänglichkeit zu verbessern

    if (trainerKey) { // Wenn ein Trainer ausgewählt ist, wird der Text der Standardoption auf "Zurück zur Übersicht" oder "Back to Overview" gesetzt
        defaultOpt.text = aktuelleSprache === 'de'
            ? 'Zurück zur Übersicht'
            : 'Back to Overview';
    } else { // Wenn kein Trainer ausgewählt ist, wird der Text der Standardoption auf "Bekannte Trainer-Teams" oder "Famous Trainer Teams" gesetzt
        defaultOpt.text = aktuelleSprache === 'de'
        ? 'Bekannte Trainer-Teams'
        : 'Famous Trainer Teams';
    } // Setzt den Text der Standardoption basierend auf der aktuellen Sprache und ob ein Trainer ausgewählt ist
} // Aktualisiert die Standardoption im Trainer-Filter basierend auf der aktuellen Sprache und ob ein Trainer ausgewählt ist

function aktualisiereTrainerBanner(trainerKey) { // Aktualisiert das Banner, das Informationen über den ausgewählten Trainer anzeigt
    aktualisiereTrainerStandardOption(trainerKey);

    const banner = document.getElementById('trainer-banner');
    if (!banner) return;

    if (!trainerKey || !trainerInfos[trainerKey]) { // Wenn kein Trainer ausgewählt ist oder keine Informationen für den ausgewählten Trainer vorhanden sind, wird das Banner ausgeblendet
        banner.classList.add('d-none');
        banner.innerHTML = '';
        return;
    } // Wenn ein Trainer ausgewählt ist und Informationen vorhanden sind, wird das Banner mit den entsprechenden Informationen aktualisiert

    const info = trainerInfos[trainerKey]; // Holt die Informationen für den ausgewählten Trainer aus dem trainerInfos-Objekt
    const regionText = aktuelleSprache === 'de' ? info.region.de : info.region.en;
    const spezialText = aktuelleSprache === 'de' ? info.spezial.de : info.spezial.en;
    const zitatText = aktuelleSprache === 'de' ? info.zitat.de : info.zitat.en;
    const labelSpezial = aktuelleSprache === 'de' ? 'Fokus' : 'Specialty';
    const textSchliessen = aktuelleSprache === 'de' ? 'Filter aufheben' : 'Clear filter';

    const spezialBadge = info.typKey
        ? `<span class="typ-badge typ-${info.typKey}">${spezialText}</span>`
        : `<span class="badge bg-dark">${spezialText}</span>`;

    banner.innerHTML = `
        <div class="card border-danger shadow-sm">
            <div class="card-body d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3">
                <div>
                    <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
                        <h5 class="fw-bold text-danger mb-0">${info.name}</h5>
                        <span class="badge bg-secondary">Region: ${regionText}</span>
                        <span class="small text-muted">${labelSpezial}:</span> ${spezialBadge}
                    </div>
                    <p class="mb-0 fst-italic text-muted small">${zitatText}</p>
                </div>
                <button type="button" class="btn btn-outline-secondary btn-sm text-nowrap"
                        onclick="document.getElementById('trainer-filter').value=''; ladeTrainerTeam('');">
                    ✕ ${textSchliessen}
                </button>
            </div>
        </div>
    `; // Setzt den inneren HTML-Inhalt des Banners auf die erstellte HTML-Struktur, die Informationen über den ausgewählten Trainer enthält, einschließlich Name, Region, Spezialität und Zitat; fügt einen Button hinzu, um den Filter zurückzusetzen
    banner.classList.remove('d-none');
} // Entfernt die Klasse "d-none", um das Banner anzuzeigen, wenn ein Trainer ausgewählt ist und Informationen vorhanden sind

async function ladeTrainerTeam(trainerKey) { // Lädt das Team eines ausgewählten Trainers basierend auf dem Trainer-Key
    aktualisiereTrainerBanner(trainerKey);

    if (!trainerKey) { // Wenn kein Trainer ausgewählt ist, wird die Generation erneut geladen, um zur Übersicht zurückzukehren
        ladeGeneration(genFilter ? genFilter.value : '1');
        return;
    } // Wenn ein Trainer ausgewählt ist, wird das Team des Trainers geladen und angezeigt

    kartenRaster.innerHTML = '<div class="col-12 text-center p-5"><span class="spinner-border text-danger" role="status"></span></div>';

    try { // try-Block, um Fehler beim Laden des Trainer-Teams abzufangen
        const ids = trainerTeams[trainerKey] || [];

        const teamListe = await Promise.all(ids.map(async (id) => {
            const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
            const pokemon = await res.json();

            const speciesRes = await fetch(pokemon.species.url);
            const speciesDaten = await speciesRes.json();

            const deObj = speciesDaten.names.find(n => n.language.name === 'de');
            pokemon.nameEN = pokemon.name;
            pokemon.nameDE = deObj ? deObj.name : pokemon.name;
            pokemon.deName = pokemon.nameDE;
            pokemon.evolutionUrl = speciesDaten.evolution_chain.url;
            return pokemon; // Gibt die vollständigen Pokémon-Daten zurück, einschließlich der deutschen und englischen Namen sowie der Evolutionskette-URL
        })); // Lädt die Daten für jedes Pokémon im Team des Trainers asynchron und fügt die deutschen Namen und Evolutionsketten-URLs hinzu

        aktuellePokemonDaten = teamListe; // Aktualisiert die globale Variable mit den geladenen Pokémon-Daten des Trainer-Teams
        zeigePokemon(teamListe); // Zeigt die geladenen Pokémon-Daten des Trainer-Teams im Raster an
    } catch (fehler) {
        console.error('Fehler beim Laden des Trainer-Teams:', fehler);
        kartenRaster.innerHTML = `<p class="text-danger text-center">${aktuelleSprache === 'de' ? 'Fehler beim Laden des Teams.' : 'Error loading team.'}</p>`;
    } // Fehlerbehandlung, falls das Laden des Trainer-Teams fehlschlägt; zeigt eine Fehlermeldung im Raster an
} // Lädt das Team eines ausgewählten Trainers basierend auf dem Trainer-Key

// --- Event Listener ---
typFilter.addEventListener('change', datenFilternUndSortieren);

sortierButton.addEventListener('click', () => {
    alphabetischSortiert = !alphabetischSortiert;
    aktualisiereSortierButtonText();
    datenFilternUndSortieren();
}); // Wechselt den Sortiermodus zwischen alphabetisch und nach ID, aktualisiert den Text des Sortier-Buttons und filtert und sortiert die Pokémon-Daten erneut

genFilter.addEventListener('change', (event) => {
    suchfeld.value = '';
    typFilter.value = 'alle';
    if (trainerFilter) trainerFilter.value = '';
    aktualisiereTrainerBanner('');
    ladeGeneration(event.target.value);
}); // Lädt die ausgewählte Generation, setzt das Suchfeld und die Filter zurück und aktualisiert das Trainer-Banner, wenn der Generation-Filter geändert wird

spracheFilter.addEventListener('change', (event) => {
    aktuelleSprache = event.target.value;
    aktualisiereFilterSprache();
    datenFilternUndSortieren();
}); // Aktualisiert die aktuelle Sprache, übersetzt die Filter-Elemente und filtert und sortiert die Pokémon-Daten erneut, wenn der Sprachfilter geändert wird

if (trainerFilter) {
    trainerFilter.addEventListener('change', (e) => {
        ladeTrainerTeam(e.target.value);
    }); // Lädt das Team des ausgewählten Trainers, wenn der Trainer-Filter geändert wird
} // Lädt das Team des ausgewählten Trainers, wenn der Trainer-Filter geändert wird

const pokemonModalEl = document.getElementById('pokemonModal');
if (pokemonModalEl) {
    pokemonModalEl.addEventListener('hidden.bs.modal', () => {
        if (letztesFokusElement && document.body.contains(letztesFokusElement)) {
            letztesFokusElement.focus();
        } // Stellt den Fokus auf das zuletzt fokussierte Element zurück, wenn das Pokémon-Modal geschlossen wird, um die Benutzerfreundlichkeit zu verbessern
    }); // Stellt den Fokus auf das zuletzt fokussierte Element zurück, wenn das Pokémon-Modal geschlossen wird, um die Benutzerfreundlichkeit zu verbessern
} // Stellt den Fokus auf das zuletzt fokussierte Element zurück, wenn das Pokémon-Modal geschlossen wird, um die Benutzerfreundlichkeit zu verbessern

// Applikation starten
ladeGeneration('1'); // Lädt die erste Generation (Kanto) beim Start der Anwendung, um die Pokémon-Daten anzuzeigen