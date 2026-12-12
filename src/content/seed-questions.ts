import type { Question } from "@/lib/game/types";

/**
 * Seed-Fragen für die Entwicklung (Phase 1).
 * Von KI erstellt und daher verified = false: Sie erscheinen in Produktion erst,
 * wenn sie im Admin-Bereich geprüft wurden (oder QUIZ_INCLUDE_UNVERIFIED=true gesetzt ist).
 * Erscheinungsjahr = Jahr der Erstaufführung.
 */
const SOURCE = "KI-generiert (Claude), ungeprüft";

type Seed = Omit<Question, "source" | "verified" | "difficulty"> & { difficulty?: Question["difficulty"] };

const seed = (q: Seed): Question => ({ difficulty: 2, ...q, source: SOURCE, verified: false });

const plot: Question[] = [
  seed({
    id: "plot-001",
    type: "plot",
    prompt:
      "Ein Junge erfährt an seinem elften Geburtstag, dass er ein Zauberer ist, und kommt an eine Zauberschule.",
    correct: "Harry Potter und der Stein der Weisen",
    distractors: [
      "Die Chroniken von Narnia: Der König von Narnia",
      "Der Hobbit: Eine unerwartete Reise",
      "Percy Jackson – Diebe im Olymp",
    ],
    movie: {
      title: "Harry Potter and the Philosopher's Stone",
      titleDe: "Harry Potter und der Stein der Weisen",
      year: 2001,
    },
    difficulty: 1,
  }),
  seed({
    id: "plot-002",
    type: "plot",
    prompt: "Ein Hacker erfährt, dass die Welt, in der er lebt, eine Computersimulation ist.",
    correct: "Matrix",
    distractors: ["Inception", "Tron: Legacy", "Minority Report"],
    movie: { title: "The Matrix", titleDe: "Matrix", year: 1999 },
    difficulty: 1,
  }),
  seed({
    id: "plot-003",
    type: "plot",
    prompt: "Ein Dieb dringt in die Träume anderer Menschen ein, um ihnen eine Idee einzupflanzen.",
    correct: "Inception",
    distractors: ["Matrix", "Shutter Island", "Interstellar"],
    movie: { title: "Inception", titleDe: "Inception", year: 2010 },
  }),
  seed({
    id: "plot-004",
    type: "plot",
    prompt: "Ein riesiger Hai terrorisiert einen Badeort, und der Polizeichef macht Jagd auf ihn.",
    correct: "Der weisse Hai",
    distractors: ["Deep Blue Sea", "Meg", "Piranha 3D"],
    movie: { title: "Jaws", titleDe: "Der weisse Hai", year: 1975 },
    difficulty: 1,
  }),
  seed({
    id: "plot-005",
    type: "plot",
    prompt:
      "Ein Teenager reist mit einem umgebauten DeLorean in die 1950er-Jahre und muss dafür sorgen, dass sich seine Eltern verlieben.",
    correct: "Zurück in die Zukunft",
    distractors: [
      "Peggy Sue hat geheiratet",
      "Bill & Teds verrückte Reise durch die Zeit",
      "Hot Tub – Der Whirlpool … ist 'ne verdammte Zeitmaschine!",
    ],
    movie: { title: "Back to the Future", titleDe: "Zurück in die Zukunft", year: 1985 },
    difficulty: 1,
  }),
  seed({
    id: "plot-006",
    type: "plot",
    prompt: "Ein Clownfisch-Vater durchquert den Ozean, um seinen verschleppten Sohn zu finden.",
    correct: "Findet Nemo",
    distractors: ["Arielle, die Meerjungfrau", "Grosse Haie – Kleine Fische", "Vaiana"],
    movie: { title: "Finding Nemo", titleDe: "Findet Nemo", year: 2003 },
    difficulty: 1,
  }),
  seed({
    id: "plot-007",
    type: "plot",
    prompt: "Ein Archäologe mit Hut und Peitsche will die Bundeslade vor den Nazis finden.",
    correct: "Jäger des verlorenen Schatzes",
    distractors: ["Die Mumie", "Das Vermächtnis der Tempelritter", "Auf der Jagd nach dem grünen Diamanten"],
    movie: { title: "Raiders of the Lost Ark", titleDe: "Jäger des verlorenen Schatzes", year: 1981 },
  }),
  seed({
    id: "plot-008",
    type: "plot",
    prompt: "Ein Spielzeug-Cowboy fühlt sich von einer neuen Astronauten-Actionfigur verdrängt.",
    correct: "Toy Story",
    distractors: ["Cars", "Die Monster AG", "Ralph reicht's"],
    movie: { title: "Toy Story", titleDe: "Toy Story", year: 1995 },
    difficulty: 1,
  }),
  seed({
    id: "plot-009",
    type: "plot",
    prompt:
      "Ein junger Löwe flieht nach dem Tod seines Vaters und muss später sein Königreich zurückerobern.",
    correct: "Der König der Löwen",
    distractors: ["Das Dschungelbuch", "Madagascar", "Bambi"],
    movie: { title: "The Lion King", titleDe: "Der König der Löwen", year: 1994 },
    difficulty: 1,
  }),
  seed({
    id: "plot-010",
    type: "plot",
    prompt:
      "Ein Mann ohne Kurzzeitgedächtnis sucht mithilfe von Tattoos und Polaroids den Mörder seiner Frau.",
    correct: "Memento",
    distractors: ["Shutter Island", "Fight Club", "Prestige – Die Meister der Magie"],
    movie: { title: "Memento", titleDe: "Memento", year: 2000 },
    difficulty: 3,
  }),
  seed({
    id: "plot-011",
    type: "plot",
    prompt: "Ein schlafloser Büroangestellter gründet mit einem Seifenverkäufer einen Untergrund-Kampfclub.",
    correct: "Fight Club",
    distractors: ["American Psycho", "Der Maschinist", "Sieben"],
    movie: { title: "Fight Club", titleDe: "Fight Club", year: 1999 },
  }),
  seed({
    id: "plot-012",
    type: "plot",
    prompt: "Ein Astronaut bleibt allein auf dem Mars zurück und muss dort überleben, bis Rettung kommt.",
    correct: "Der Marsianer – Rettet Mark Watney",
    distractors: ["Gravity", "Interstellar", "Apollo 13"],
    movie: { title: "The Martian", titleDe: "Der Marsianer – Rettet Mark Watney", year: 2015 },
  }),
  seed({
    id: "plot-013",
    type: "plot",
    prompt:
      "Eine Gruppe Astronauten reist durch ein Wurmloch, um einen neuen Planeten für die Menschheit zu finden.",
    correct: "Interstellar",
    distractors: ["Ad Astra", "Der Marsianer – Rettet Mark Watney", "Gravity"],
    movie: { title: "Interstellar", titleDe: "Interstellar", year: 2014 },
  }),
  seed({
    id: "plot-014",
    type: "plot",
    prompt: "Ein Schiffbrüchiger teilt sich ein Rettungsboot mit einem bengalischen Tiger.",
    correct: "Life of Pi: Schiffbruch mit Tiger",
    distractors: ["Cast Away – Verschollen", "All Is Lost", "Im Herzen der See"],
    movie: { title: "Life of Pi", titleDe: "Life of Pi: Schiffbruch mit Tiger", year: 2012 },
  }),
  seed({
    id: "plot-015",
    type: "plot",
    prompt: "Ein FedEx-Mitarbeiter strandet nach einem Flugzeugabsturz allein auf einer einsamen Insel.",
    correct: "Cast Away – Verschollen",
    distractors: ["Life of Pi: Schiffbruch mit Tiger", "Die blaue Lagune", "Robinson Crusoe"],
    movie: { title: "Cast Away", titleDe: "Cast Away – Verschollen", year: 2000 },
  }),
  seed({
    id: "plot-016",
    type: "plot",
    prompt:
      "Ein gutmütiger Mann aus Alabama erlebt ungewollt zentrale Momente der amerikanischen Geschichte.",
    correct: "Forrest Gump",
    distractors: ["Rain Man", "Big Fish", "Der seltsame Fall des Benjamin Button"],
    movie: { title: "Forrest Gump", titleDe: "Forrest Gump", year: 1994 },
    difficulty: 1,
  }),
  seed({
    id: "plot-017",
    type: "plot",
    prompt:
      "Ein unschuldig verurteilter Bankangestellter plant über Jahrzehnte seine Flucht aus dem Gefängnis.",
    correct: "Die Verurteilten",
    distractors: ["The Green Mile", "Flucht von Alcatraz", "Papillon"],
    movie: { title: "The Shawshank Redemption", titleDe: "Die Verurteilten", year: 1994 },
  }),
  seed({
    id: "plot-018",
    type: "plot",
    prompt: "Der jüngste Sohn einer New Yorker Mafiafamilie wird widerwillig zu ihrem neuen Oberhaupt.",
    correct: "Der Pate",
    distractors: ["GoodFellas", "Scarface", "Es war einmal in Amerika"],
    movie: { title: "The Godfather", titleDe: "Der Pate", year: 1972 },
  }),
  seed({
    id: "plot-019",
    type: "plot",
    prompt:
      "Ein Freizeitpark mit geklonten Dinosauriern gerät ausser Kontrolle, als die Sicherheitssysteme ausfallen.",
    correct: "Jurassic Park",
    distractors: ["King Kong", "Godzilla", "Westworld"],
    movie: { title: "Jurassic Park", titleDe: "Jurassic Park", year: 1993 },
    difficulty: 1,
  }),
  seed({
    id: "plot-020",
    type: "plot",
    prompt:
      "Zwei Freundinnen fliehen nach einem Vorfall auf einem Parkplatz in einem Ford Thunderbird vor der Polizei.",
    correct: "Thelma & Louise",
    distractors: ["Bonnie und Clyde", "Natural Born Killers", "True Romance"],
    movie: { title: "Thelma & Louise", titleDe: "Thelma & Louise", year: 1991 },
    difficulty: 3,
  }),
  seed({
    id: "plot-021",
    type: "plot",
    prompt:
      "Auf der Jungfernfahrt eines angeblich unsinkbaren Schiffes verlieben sich ein armer Künstler und eine junge Frau aus reichem Haus.",
    correct: "Titanic",
    distractors: ["Poseidon", "Pearl Harbor", "Wie ein einziger Tag"],
    movie: { title: "Titanic", titleDe: "Titanic", year: 1997 },
    difficulty: 1,
  }),
  seed({
    id: "plot-022",
    type: "plot",
    prompt: "Ein ehemaliger Auftragskiller nimmt Rache an Gangstern, die seinen Hund getötet haben.",
    correct: "John Wick",
    distractors: ["96 Hours", "Nobody", "The Equalizer"],
    movie: { title: "John Wick", titleDe: "John Wick", year: 2014 },
  }),
  seed({
    id: "plot-023",
    type: "plot",
    prompt: "Eine junge Meerjungfrau tauscht bei einer Meerhexe ihre Stimme gegen menschliche Beine.",
    correct: "Arielle, die Meerjungfrau",
    distractors: ["Rapunzel – Neu verföhnt", "Die Eiskönigin – Völlig unverfroren", "Vaiana"],
    movie: { title: "The Little Mermaid", titleDe: "Arielle, die Meerjungfrau", year: 1989 },
    difficulty: 1,
  }),
  seed({
    id: "plot-024",
    type: "plot",
    prompt: "Eine Königin mit magischen Eiskräften versetzt ihr Reich versehentlich in ewigen Winter.",
    correct: "Die Eiskönigin – Völlig unverfroren",
    distractors: ["Rapunzel – Neu verföhnt", "Merida – Legende der Highlands", "Vaiana"],
    movie: { title: "Frozen", titleDe: "Die Eiskönigin – Völlig unverfroren", year: 2013 },
    difficulty: 1,
  }),
  seed({
    id: "plot-025",
    type: "plot",
    prompt:
      "Ein Oger lebt allein in seinem Sumpf, bis er eine Prinzessin aus einem von einem Drachen bewachten Turm befreien soll.",
    correct: "Shrek – Der tollkühne Held",
    distractors: ["Ice Age", "Madagascar", "Kung Fu Panda"],
    movie: { title: "Shrek", titleDe: "Shrek – Der tollkühne Held", year: 2001 },
    difficulty: 1,
  }),
  seed({
    id: "plot-026",
    type: "plot",
    prompt:
      "Eine FBI-Anwärterin bittet einen inhaftierten kannibalischen Psychiater um Hilfe bei der Jagd auf einen Serienmörder.",
    correct: "Das Schweigen der Lämmer",
    distractors: ["Sieben", "Zodiac – Die Spur des Killers", "Roter Drache"],
    movie: { title: "The Silence of the Lambs", titleDe: "Das Schweigen der Lämmer", year: 1991 },
  }),
  seed({
    id: "plot-027",
    type: "plot",
    prompt: "Ein kleiner Junge kann Tote sehen und vertraut sich einem Kinderpsychologen an.",
    correct: "The Sixth Sense",
    distractors: ["The Others", "Insidious", "Poltergeist"],
    movie: { title: "The Sixth Sense", titleDe: "The Sixth Sense", year: 1999 },
  }),
  seed({
    id: "plot-028",
    type: "plot",
    prompt: "Ein Paar lässt nach der Trennung die Erinnerungen an die gemeinsame Beziehung löschen.",
    correct: "Vergiss mein nicht!",
    distractors: ["Her", "(500) Days of Summer", "Lost in Translation"],
    movie: { title: "Eternal Sunshine of the Spotless Mind", titleDe: "Vergiss mein nicht!", year: 2004 },
    difficulty: 3,
  }),
  seed({
    id: "plot-029",
    type: "plot",
    prompt: "Ein einsamer Mann verliebt sich in das Betriebssystem seines Computers.",
    correct: "Her",
    distractors: ["Ex Machina", "Vergiss mein nicht!", "Lost in Translation"],
    movie: { title: "Her", titleDe: "Her", year: 2013 },
  }),
  seed({
    id: "plot-030",
    type: "plot",
    prompt:
      "Ein junger Schlagzeuger wird an einer Musikhochschule von einem gnadenlosen Dirigenten bis an seine Grenzen getrieben.",
    correct: "Whiplash",
    distractors: ["La La Land", "Black Swan", "A Star Is Born"],
    movie: { title: "Whiplash", titleDe: "Whiplash", year: 2014 },
  }),
];

const year = (id: string, titleDe: string, title: string, y: number, others: [number, number, number]) =>
  seed({
    id,
    type: "year",
    prompt: `In welchem Jahr kam «${titleDe}» in die Kinos?`,
    correct: String(y),
    distractors: [String(others[0]), String(others[1]), String(others[2])],
    movie: { title, titleDe, year: y },
  });

const director = (
  id: string,
  titleDe: string,
  title: string,
  y: number,
  correct: string,
  others: [string, string, string],
) =>
  seed({
    id,
    type: "director",
    prompt: `Wer führte bei «${titleDe}» (${y}) Regie?`,
    correct,
    distractors: others,
    movie: { title, titleDe, year: y },
  });

const cast = (
  id: string,
  titleDe: string,
  title: string,
  y: number,
  role: string,
  correct: string,
  others: [string, string, string],
) =>
  seed({
    id,
    type: "cast",
    prompt: `Wer spielt in «${titleDe}» (${y}) die Rolle von ${role}?`,
    correct,
    distractors: others,
    movie: { title, titleDe, year: y },
  });

const facts: Question[] = [
  year("year-001", "Matrix", "The Matrix", 1999, [1997, 2001, 2003]),
  year("year-002", "Titanic", "Titanic", 1997, [1995, 1999, 2001]),
  year("year-003", "Jurassic Park", "Jurassic Park", 1993, [1990, 1995, 1997]),
  year("year-004", "Der König der Löwen", "The Lion King", 1994, [1991, 1996, 1998]),
  year("year-005", "Zurück in die Zukunft", "Back to the Future", 1985, [1982, 1987, 1989]),
  year("year-006", "Der Pate", "The Godfather", 1972, [1968, 1975, 1979]),
  year("year-007", "Krieg der Sterne", "Star Wars", 1977, [1974, 1980, 1983]),
  year("year-008", "Avatar – Aufbruch nach Pandora", "Avatar", 2009, [2006, 2011, 2013]),
  year("year-009", "Pulp Fiction", "Pulp Fiction", 1994, [1991, 1996, 1998]),
  year("year-010", "E.T. – Der Ausserirdische", "E.T. the Extra-Terrestrial", 1982, [1979, 1984, 1986]),

  director("dir-001", "Pulp Fiction", "Pulp Fiction", 1994, "Quentin Tarantino", [
    "Robert Rodriguez",
    "Guy Ritchie",
    "Martin Scorsese",
  ]),
  director("dir-002", "Jurassic Park", "Jurassic Park", 1993, "Steven Spielberg", [
    "James Cameron",
    "George Lucas",
    "Robert Zemeckis",
  ]),
  director("dir-003", "Titanic", "Titanic", 1997, "James Cameron", [
    "Ridley Scott",
    "Michael Bay",
    "Steven Spielberg",
  ]),
  director("dir-004", "Inception", "Inception", 2010, "Christopher Nolan", [
    "Denis Villeneuve",
    "David Fincher",
    "Ridley Scott",
  ]),
  director(
    "dir-005",
    "Der Herr der Ringe: Die Gefährten",
    "The Lord of the Rings: The Fellowship of the Ring",
    2001,
    "Peter Jackson",
    ["Guillermo del Toro", "Sam Raimi", "Chris Columbus"],
  ),
  director("dir-006", "Fight Club", "Fight Club", 1999, "David Fincher", [
    "Darren Aronofsky",
    "Christopher Nolan",
    "Danny Boyle",
  ]),
  director("dir-007", "Parasite", "Parasite", 2019, "Bong Joon-ho", [
    "Park Chan-wook",
    "Kim Jee-woon",
    "Hirokazu Kore-eda",
  ]),
  director("dir-008", "Alien", "Alien", 1979, "Ridley Scott", [
    "John Carpenter",
    "James Cameron",
    "David Cronenberg",
  ]),
  director("dir-009", "Shining", "The Shining", 1980, "Stanley Kubrick", [
    "Brian De Palma",
    "John Carpenter",
    "Roman Polanski",
  ]),
  director("dir-010", "Lost in Translation", "Lost in Translation", 2003, "Sofia Coppola", [
    "Greta Gerwig",
    "Kathryn Bigelow",
    "Jane Campion",
  ]),

  cast("cast-001", "Forrest Gump", "Forrest Gump", 1994, "Forrest Gump", "Tom Hanks", [
    "Kevin Costner",
    "Jim Carrey",
    "Bill Murray",
  ]),
  cast("cast-002", "Titanic", "Titanic", 1997, "Jack Dawson", "Leonardo DiCaprio", [
    "Matt Damon",
    "Brad Pitt",
    "Johnny Depp",
  ]),
  cast(
    "cast-003",
    "Fluch der Karibik",
    "Pirates of the Caribbean: The Curse of the Black Pearl",
    2003,
    "Jack Sparrow",
    "Johnny Depp",
    ["Orlando Bloom", "Jude Law", "Hugh Jackman"],
  ),
  cast("cast-004", "Matrix", "The Matrix", 1999, "Neo", "Keanu Reeves", [
    "Will Smith",
    "Brad Pitt",
    "Tom Cruise",
  ]),
  cast(
    "cast-005",
    "Das Schweigen der Lämmer",
    "The Silence of the Lambs",
    1991,
    "Clarice Starling",
    "Jodie Foster",
    ["Julia Roberts", "Meg Ryan", "Michelle Pfeiffer"],
  ),
  cast("cast-006", "The Dark Knight", "The Dark Knight", 2008, "Joker", "Heath Ledger", [
    "Joaquin Phoenix",
    "Jared Leto",
    "Jack Nicholson",
  ]),
  cast("cast-007", "Pretty Woman", "Pretty Woman", 1990, "Vivian Ward", "Julia Roberts", [
    "Sandra Bullock",
    "Meg Ryan",
    "Sharon Stone",
  ]),
  cast("cast-008", "Gladiator", "Gladiator", 2000, "Maximus", "Russell Crowe", [
    "Gerard Butler",
    "Mel Gibson",
    "Joaquin Phoenix",
  ]),
  cast(
    "cast-009",
    "Der Teufel trägt Prada",
    "The Devil Wears Prada",
    2006,
    "Miranda Priestly",
    "Meryl Streep",
    ["Glenn Close", "Helen Mirren", "Anne Hathaway"],
  ),
  cast("cast-010", "Barbie", "Barbie", 2023, "Ken", "Ryan Gosling", [
    "Chris Evans",
    "Zac Efron",
    "Ryan Reynolds",
  ]),
];

/**
 * Pixel-Reveal mit eigenen Platzhalterbildern (Filmtitel als Text, kein Filmmaterial).
 * Nur für die Entwicklung des Ablaufs; echte Bilder folgen in Phase 3.
 */
const pixelFilms: [string, string, string, number][] = [
  ["ph-matrix", "Matrix", "The Matrix", 1999],
  ["ph-titanic", "Titanic", "Titanic", 1997],
  ["ph-jurassic-park", "Jurassic Park", "Jurassic Park", 1993],
  ["ph-der-weisse-hai", "Der weisse Hai", "Jaws", 1975],
  ["ph-inception", "Inception", "Inception", 2010],
  ["ph-forrest-gump", "Forrest Gump", "Forrest Gump", 1994],
  ["ph-toy-story", "Toy Story", "Toy Story", 1995],
  ["ph-findet-nemo", "Findet Nemo", "Finding Nemo", 2003],
  ["ph-der-pate", "Der Pate", "The Godfather", 1972],
  ["ph-interstellar", "Interstellar", "Interstellar", 2014],
];

const pixel: Question[] = pixelFilms.map(([assetId, titleDe, title, y], i) => ({
  id: `pixel-${String(i + 1).padStart(3, "0")}`,
  type: "pixel",
  prompt: "Welcher Film ist das?",
  correct: titleDe,
  distractors: [1, 3, 6].map((offset) => pixelFilms[(i + offset) % pixelFilms.length][1]) as unknown as [
    string,
    string,
    string,
  ],
  movie: { title, titleDe, year: y },
  difficulty: 1,
  source: "Entwicklungs-Platzhalter (Quizit!)",
  verified: false,
  mediaAssetId: assetId,
}));

export const seedQuestions: readonly Question[] = [...pixel, ...plot, ...facts];
