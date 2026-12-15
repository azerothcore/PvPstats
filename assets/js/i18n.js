// PvPstats interface texts. Default language: English. One entry per language in every table.

const T = {
en:{dh:["Most damage","Most healing"],th:["Player","Wins","Win%"],st:["KB","Dmg","Heal"],nav:["Summary","Players","Battles","Guilds","Classes"],per:["Today","Last 7 days","Last 30 days","All time"],kp:["Battles","Players","Killing blows","Win rate A/H"],
 top:"Top players",guilds:"Top guilds",bgs:"Most played",more:"See all",wins:"victories",cap:"Victories by team · last 30 days · cross-faction",mixed:"MIXED",
 note:"Summary of the last periods. Open a tab for full rankings and filters.",cls:{1:"Warrior",2:"Paladin",3:"Hunter",4:"Rogue",5:"Priest",6:"Death Knight",7:"Shaman",8:"Mage",9:"Warlock",11:"Druid"},
 bg:["Alterac Valley","Warsong Gulch","Arathi Basin","Eye of the Storm","Strand of the Ancients","Isle of Conquest"],a:"Alliance",h:"Horde"},
es:{dh:["Más daño","Más sanación"],th:["Jugador","Vict.","% vict."],st:["GdG","Daño","Sanación"],nav:["Resumen","Jugadores","Batallas","Hermandades","Clases"],per:["Hoy","Últimos 7 días","Últimos 30 días","Total"],kp:["Batallas","Jugadores","Golpes de gracia","% victoria A/H"],
 top:"Mejores jugadores",guilds:"Mejores hermandades",bgs:"Más jugados",more:"Ver todo",wins:"victorias",cap:"Victorias por bando · últimos 30 días · cross-faction",mixed:"MIXTA",
 note:"Resumen de los últimos periodos. Abre una pestaña para ver rankings completos y filtros.",cls:{1:"Guerrero",2:"Paladín",3:"Cazador",4:"Pícaro",5:"Sacerdote",6:"Caballero de la Muerte",7:"Chamán",8:"Mago",9:"Brujo",11:"Druida"},
 bg:["Valle de Alterac","Garganta Grito de Guerra","Cuenca de Arathi","Ojo de la Tormenta","Playa de los Ancestros","Isla de la Conquista"],a:"Alianza",h:"Horda"},
fr:{dh:["Plus de dégâts","Plus de soins"],th:["Joueur","Vict.","% vict."],st:["CF","Dégâts","Soins"],nav:["Résumé","Joueurs","Batailles","Guildes","Classes"],per:["Aujourd'hui","7 derniers jours","30 derniers jours","Depuis le début"],kp:["Batailles","Joueurs","Coups fatals","Victoires A/H"],
 top:"Meilleurs joueurs",guilds:"Meilleures guildes",bgs:"Plus joués",more:"Tout voir",wins:"victoires",cap:"Victoires par camp · 30 derniers jours · inter-factions",mixed:"MIXTE",
 note:"Résumé des dernières périodes. Ouvrez un onglet pour les classements complets et les filtres.",cls:{1:"Guerrier",2:"Paladin",3:"Chasseur",4:"Voleur",5:"Prêtre",6:"Chevalier de la mort",7:"Chaman",8:"Mage",9:"Démoniste",11:"Druide"},
 bg:["Vallée d'Alterac","Goulet des Chanteguerres","Bassin Arathi","L'Œil du cyclone","Rivage des Anciens","Île des Conquérants"],a:"Alliance",h:"Horde"},
de:{dh:["Höchster Schaden","Höchste Heilung"],th:["Spieler","Siege","Sieg%"],st:["TS","Schaden","Heilung"],nav:["Übersicht","Spieler","Schlachten","Gilden","Klassen"],per:["Heute","Letzte 7 Tage","Letzte 30 Tage","Gesamt"],kp:["Schlachten","Spieler","Todesstöße","Siege A/H"],
 top:"Beste Spieler",guilds:"Beste Gilden",bgs:"Meistgespielt",more:"Alle anzeigen",wins:"Siege",cap:"Siege nach Seite · letzte 30 Tage · fraktionsübergreifend",mixed:"GEMISCHT",
 note:"Übersicht der letzten Zeiträume. Öffne einen Reiter für vollständige Ranglisten und Filter.",cls:{1:"Krieger",2:"Paladin",3:"Jäger",4:"Schurke",5:"Priester",6:"Todesritter",7:"Schamane",8:"Magier",9:"Hexenmeister",11:"Druide"},
 bg:["Alteractal","Kriegshymnenschlucht","Arathibecken","Auge des Sturms","Strand der Uralten","Insel der Eroberung"],a:"Allianz",h:"Horde"},
it:{dh:["Più danni","Più cure"],th:["Giocatore","Vitt.","% vitt."],st:["CdG","Danni","Cure"],nav:["Riepilogo","Giocatori","Battaglie","Gilde","Classi"],per:["Oggi","Ultimi 7 giorni","Ultimi 30 giorni","Totale"],kp:["Battaglie","Giocatori","Colpi di grazia","Vittorie A/O"],
 top:"Migliori giocatori",guilds:"Migliori gilde",bgs:"Più giocati",more:"Vedi tutto",wins:"vittorie",cap:"Vittorie per schieramento · ultimi 30 giorni · interfazione",mixed:"MISTA",
 note:"Riepilogo degli ultimi periodi. Apri una scheda per classifiche complete e filtri.",cls:{1:"Guerriero",2:"Paladino",3:"Cacciatore",4:"Ladro",5:"Sacerdote",6:"Cavaliere della Morte",7:"Sciamano",8:"Mago",9:"Stregone",11:"Druido"},
 bg:["Valle d'Alterac","Forra dei Cantaguerra","Bacino d'Arathi","Occhio del Ciclone","Lido degli Antichi","Isola della Conquista"],a:"Alleanza",h:"Orda"}};

// Detail pages
const U = {
en:{results:"Results",combat:"Combat",perf:"Performance",losses:"Losses",perBattle:"per battle",bestKb:"Killing blows",bestW:"Wins",armory:"View in armory",kbL:"Killing blows",hkL:"Honorable kills",all:"All",level:"Level",bracket:"Bracket",bgAll:"All battlegrounds",search:"Search player…",player:"Player",guild:"Guild",
  wins:"Wins",played:"Played",rate:"Win%",kb:"KB",deaths:"Deaths",kd:"K/D",hk:"HK",dmg:"Damage",heal:"Healing",honor:"Bonus honor",
  date:"Date",bg:"Battleground",winner:"Winner",players:"Players",best:"Best player",members:"Active members",mixed:"MIXED",
  prev:"‹ Prev",next:"Next ›",page:"Page",of:"of",back:"‹ Back",noGuild:"No guild",lastBattles:"Last battles",byBg:"By battleground",
  team:"Team",won:"Victory",lost:"Defeat",perGame:"per battle",share:"of players",races:"Races",classes:"Classes",
  avg:"Average",none:"No data for this filter.",level80:"Level",profile:"Profile",total:"Total",objectives:"Objectives",
  sumNote:"Summary figures are mock-up samples; the detail pages are computed from the test database."},
es:{results:"Resultados",combat:"Combate",perf:"Rendimiento",losses:"Derrotas",perBattle:"por batalla",bestKb:"Golpes de gracia",bestW:"Victorias",armory:"Ver en la armería",kbL:"Golpes de gracia",hkL:"Muertes con honor",all:"Todo",level:"Nivel",bracket:"Tramo",bgAll:"Todos los campos",search:"Buscar jugador…",player:"Jugador",guild:"Hermandad",
  wins:"Victorias",played:"Jugadas",rate:"% vict.",kb:"GdG",deaths:"Muertes",kd:"K/D",hk:"MH",dmg:"Daño",heal:"Sanación",honor:"Honor extra",
  date:"Fecha",bg:"Campo de batalla",winner:"Ganador",players:"Jugadores",best:"Mejor jugador",members:"Miembros activos",mixed:"MIXTA",
  prev:"‹ Anterior",next:"Siguiente ›",page:"Página",of:"de",back:"‹ Volver",noGuild:"Sin hermandad",lastBattles:"Últimas batallas",byBg:"Por campo de batalla",
  team:"Equipo",won:"Victoria",lost:"Derrota",perGame:"por batalla",share:"de los jugadores",races:"Razas",classes:"Clases",
  avg:"Media",none:"No hay datos para este filtro.",level80:"Nivel",profile:"Perfil",total:"Total",objectives:"Objetivos",
  sumNote:"Las cifras del resumen son de ejemplo; las páginas de detalle se calculan con la BD de prueba."},
fr:{results:"Résultats",combat:"Combat",perf:"Performance",losses:"Défaites",perBattle:"par bataille",bestKb:"Coups fatals",bestW:"Victoires",armory:"Voir dans l'armurerie",kbL:"Coups fatals",hkL:"Victoires honorables",all:"Tout",level:"Niveau",bracket:"Tranche",bgAll:"Tous les champs",search:"Chercher un joueur…",player:"Joueur",guild:"Guilde",
  wins:"Victoires",played:"Jouées",rate:"% vict.",kb:"CF",deaths:"Morts",kd:"K/D",hk:"VH",dmg:"Dégâts",heal:"Soins",honor:"Honneur bonus",
  date:"Date",bg:"Champ de bataille",winner:"Vainqueur",players:"Joueurs",best:"Meilleur joueur",members:"Membres actifs",mixed:"MIXTE",
  prev:"‹ Préc.",next:"Suiv. ›",page:"Page",of:"sur",back:"‹ Retour",noGuild:"Sans guilde",lastBattles:"Dernières batailles",byBg:"Par champ de bataille",
  team:"Équipe",won:"Victoire",lost:"Défaite",perGame:"par bataille",share:"des joueurs",races:"Races",classes:"Classes",
  avg:"Moyenne",none:"Aucune donnée pour ce filtre.",level80:"Niveau",profile:"Profil",total:"Total",objectives:"Objectifs",
  sumNote:"Les chiffres du résumé sont des exemples ; les pages détaillées sont calculées depuis la base de test."},
de:{results:"Ergebnisse",combat:"Kampf",perf:"Leistung",losses:"Niederlagen",perBattle:"pro Schlacht",bestKb:"Todesstöße",bestW:"Siege",armory:"Im Arsenal ansehen",kbL:"Todesstöße",hkL:"Ehrenhafte Siege",all:"Alle",level:"Stufe",bracket:"Stufenbereich",bgAll:"Alle Schlachtfelder",search:"Spieler suchen…",player:"Spieler",guild:"Gilde",
  wins:"Siege",played:"Gespielt",rate:"Sieg%",kb:"TS",deaths:"Tode",kd:"K/D",hk:"EK",dmg:"Schaden",heal:"Heilung",honor:"Bonusehre",
  date:"Datum",bg:"Schlachtfeld",winner:"Sieger",players:"Spieler",best:"Bester Spieler",members:"Aktive Mitglieder",mixed:"GEMISCHT",
  prev:"‹ Zurück",next:"Weiter ›",page:"Seite",of:"von",back:"‹ Zurück",noGuild:"Keine Gilde",lastBattles:"Letzte Schlachten",byBg:"Nach Schlachtfeld",
  team:"Team",won:"Sieg",lost:"Niederlage",perGame:"pro Schlacht",share:"der Spieler",races:"Völker",classes:"Klassen",
  avg:"Schnitt",none:"Keine Daten für diesen Filter.",level80:"Stufe",profile:"Profil",total:"Gesamt",objectives:"Ziele",
  sumNote:"Die Zahlen der Übersicht sind Beispiele; die Detailseiten werden aus der Testdatenbank berechnet."},
it:{results:"Risultati",combat:"Combattimento",perf:"Prestazioni",losses:"Sconfitte",perBattle:"per battaglia",bestKb:"Colpi di grazia",bestW:"Vittorie",armory:"Vedi nell'armeria",kbL:"Colpi di grazia",hkL:"Uccisioni onorevoli",all:"Tutto",level:"Livello",bracket:"Fascia",bgAll:"Tutti i campi",search:"Cerca giocatore…",player:"Giocatore",guild:"Gilda",
  wins:"Vittorie",played:"Giocate",rate:"% vitt.",kb:"CdG",deaths:"Morti",kd:"K/D",hk:"UO",dmg:"Danni",heal:"Cure",honor:"Onore bonus",
  date:"Data",bg:"Campo di battaglia",winner:"Vincitore",players:"Giocatori",best:"Miglior giocatore",members:"Membri attivi",mixed:"MISTA",
  prev:"‹ Prec.",next:"Succ. ›",page:"Pagina",of:"di",back:"‹ Indietro",noGuild:"Senza gilda",lastBattles:"Ultime battaglie",byBg:"Per campo di battaglia",
  team:"Squadra",won:"Vittoria",lost:"Sconfitta",perGame:"per battaglia",share:"dei giocatori",races:"Razze",classes:"Classi",
  avg:"Media",none:"Nessun dato per questo filtro.",level80:"Livello",profile:"Profilo",total:"Totale",objectives:"Obiettivi",
  sumNote:"Le cifre del riepilogo sono esempi; le pagine di dettaglio sono calcolate dal database di prova."}};

const RACES = {
en:{1:"Human",2:"Orc",3:"Dwarf",4:"Night Elf",5:"Undead",6:"Tauren",7:"Gnome",8:"Troll",10:"Blood Elf",11:"Draenei"},
es:{1:"Humano",2:"Orco",3:"Enano",4:"Elfo de la noche",5:"No-muerto",6:"Tauren",7:"Gnomo",8:"Trol",10:"Elfo de sangre",11:"Draenei"},
fr:{1:"Humain",2:"Orc",3:"Nain",4:"Elfe de la nuit",5:"Mort-vivant",6:"Tauren",7:"Gnome",8:"Troll",10:"Elfe de sang",11:"Draeneï"},
de:{1:"Mensch",2:"Orc",3:"Zwerg",4:"Nachtelf",5:"Untoter",6:"Tauren",7:"Gnom",8:"Troll",10:"Blutelf",11:"Draenei"},
it:{1:"Umano",2:"Orco",3:"Nano",4:"Elfo della Notte",5:"Non Morto",6:"Tauren",7:"Gnomo",8:"Troll",10:"Elfo del Sangue",11:"Draenei"}};

// Objectives stored in attr_1..attr_5, by battleground type
const OBJ = {
  en:{1:["Graveyards assaulted","Graveyards defended","Towers assaulted","Towers defended","Mines captured"],2:["Flags captured","Flags returned"],
      3:["Bases assaulted","Bases defended"],7:["Flags captured"],9:["Demolishers destroyed","Gates destroyed"],30:["Bases assaulted","Bases defended"]},
  es:{1:["Cementerios asaltados","Cementerios defendidos","Torres asaltadas","Torres defendidas","Minas capturadas"],2:["Banderas capturadas","Banderas devueltas"],
      3:["Bases asaltadas","Bases defendidas"],7:["Banderas capturadas"],9:["Demoledores destruidos","Puertas destruidas"],30:["Bases asaltadas","Bases defendidas"]},
  fr:{1:["Cimetières attaqués","Cimetières défendus","Tours attaquées","Tours défendues","Mines capturées"],2:["Drapeaux capturés","Drapeaux rendus"],
      3:["Bases attaquées","Bases défendues"],7:["Drapeaux capturés"],9:["Démolisseurs détruits","Portes détruites"],30:["Bases attaquées","Bases défendues"]},
  de:{1:["Friedhöfe angegriffen","Friedhöfe verteidigt","Türme angegriffen","Türme verteidigt","Minen erobert"],2:["Flaggen erobert","Flaggen zurückgebracht"],
      3:["Basen angegriffen","Basen verteidigt"],7:["Flaggen erobert"],9:["Verwüster zerstört","Tore zerstört"],30:["Basen angegriffen","Basen verteidigt"]},
  it:{1:["Cimiteri assaltati","Cimiteri difesi","Torri assaltate","Torri difese","Miniere conquistate"],2:["Bandiere catturate","Bandiere riportate"],
      3:["Basi assaltate","Basi difese"],7:["Bandiere catturate"],9:["Demolitori distrutti","Porte distrutte"],30:["Basi assaltate","Basi difese"]}};

// Class colors (the names come from T[lang].cls)
const CLASS_COLOR = {1:"#C79C6E",2:"#F58CBA",3:"#ABD473",4:"#FFF569",5:"#E8E8E8",6:"#C41F3B",7:"#0070DE",8:"#69CCF0",9:"#9482C9",11:"#FF7D0A"};

// Language selector flags (inline SVG: flag emojis are not drawn on Windows)
const FLAG = {
en:`<svg viewBox="0 0 60 30"><clipPath id="u"><path d="M0 0v30h60V0z"/></clipPath><path d="M0 0v30h60V0z" fill="#012169"/><path d="M0 0l60 30m0-30L0 30" stroke="#fff" stroke-width="6" clip-path="url(#u)"/><path d="M0 0l60 30m0-30L0 30" stroke="#C8102E" stroke-width="2"/><path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#C8102E" stroke-width="6"/></svg>`,
es:`<svg viewBox="0 0 3 2"><path fill="#AA151B" d="M0 0h3v2H0z"/><path fill="#F1BF00" d="M0 .5h3v1H0z"/></svg>`,
fr:`<svg viewBox="0 0 3 2"><path fill="#002395" d="M0 0h1v2H0z"/><path fill="#fff" d="M1 0h1v2H1z"/><path fill="#ED2939" d="M2 0h1v2H2z"/></svg>`,
de:`<svg viewBox="0 0 5 3"><path d="M0 0h5v1H0z"/><path fill="#D00" d="M0 1h5v1H0z"/><path fill="#FFCE00" d="M0 2h5v1H0z"/></svg>`,
it:`<svg viewBox="0 0 3 2"><path fill="#009246" d="M0 0h1v2H0z"/><path fill="#fff" d="M1 0h1v2H1z"/><path fill="#CE2B37" d="M2 0h1v2H2z"/></svg>`};
