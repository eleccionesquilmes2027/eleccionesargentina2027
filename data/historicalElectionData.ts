export type PresidentialDistrictResult2023 = {
  jurisdiction: string;
  firstRound: { massa:number; milei:number; bullrich:number; schiaretti:number; bregman:number; emitted:number; participation:number };
  runoff: { milei:number; massa:number; emitted:number; participation:number };
};

// Datos por distrito de la elección presidencial 2023. La CNE publicó las actas definitivas;
// la tabla distrital se transcribió desde la síntesis secundaria enlazada abajo y queda marcada como tal.
export const presidentialDistrictResults2023: PresidentialDistrictResult2023[] = [
  {jurisdiction:"Buenos Aires",firstRound:{massa:4327441,milei:2593075,bullrich:2423384,schiaretti:373087,bregman:359538,emitted:10424914,participation:78.61},runoff:{milei:4801185,massa:4949734,emitted:10073791,participation:76.78}},
  {jurisdiction:"Ciudad Autónoma de Buenos Aires",firstRound:{massa:616182,milei:382488,bullrich:789454,schiaretti:58788,bregman:67666,emitted:1963634,participation:72.97},runoff:{milei:1038310,massa:775356,emitted:1905625,participation:75.42}},
  {jurisdiction:"Catamarca",firstRound:{massa:104322,milei:78017,bullrich:41719,schiaretti:15677,bregman:3841,emitted:264192,participation:77.42},runoff:{milei:125325,massa:111994,emitted:243249,participation:71.40}},
  {jurisdiction:"Chaco",firstRound:{massa:313941,milei:200006,bullrich:173253,schiaretti:26059,bregman:5637,emitted:730919,participation:72.95},runoff:{milei:357106,massa:359789,emitted:730264,participation:73.10}},
  {jurisdiction:"Chubut",firstRound:{massa:111752,milei:121842,bullrich:71343,schiaretti:26722,bregman:15187,emitted:357039,participation:74.83},runoff:{milei:197835,massa:137057,emitted:350457,participation:73.85}},
  {jurisdiction:"Córdoba",firstRound:{massa:309044,milei:773428,bullrich:521310,schiaretti:667447,bregman:31922,emitted:2341103,participation:75.73},runoff:{milei:1639102,massa:574313,emitted:2298396,participation:75.09}},
  {jurisdiction:"Corrientes",firstRound:{massa:262170,milei:189282,bullrich:226371,schiaretti:19215,bregman:7464,emitted:722482,participation:77.40},runoff:{milei:366228,massa:322694,emitted:705589,participation:75.85}},
  {jurisdiction:"Entre Ríos",firstRound:{massa:283136,milei:252719,bullrich:255236,schiaretti:45540,bregman:13248,emitted:899637,participation:78.16},runoff:{milei:529318,massa:331763,emitted:889779,participation:77.76}},
  {jurisdiction:"Formosa",firstRound:{massa:189593,milei:105330,bullrich:55738,schiaretti:8843,bregman:2954,emitted:369403,participation:76.01},runoff:{milei:154306,massa:202288,emitted:362983,participation:75.23}},
  {jurisdiction:"Jujuy",firstRound:{massa:148103,milei:170966,bullrich:91373,schiaretti:31063,bregman:16193,emitted:468938,participation:79.04},runoff:{milei:258754,massa:186315,emitted:456914,participation:77.32}},
  {jurisdiction:"La Pampa",firstRound:{massa:80611,milei:77493,bullrich:50640,schiaretti:17195,bregman:5292,emitted:235550,participation:78.15},runoff:{milei:126794,massa:94546,emitted:229023,participation:76.33}},
  {jurisdiction:"La Rioja",firstRound:{massa:98739,milei:90328,bullrich:28314,schiaretti:20416,bregman:2219,emitted:245576,participation:80.53},runoff:{milei:126357,massa:108817,emitted:240164,participation:78.89}},
  {jurisdiction:"Mendoza",firstRound:{massa:269326,milei:475272,bullrich:289533,schiaretti:48472,bregman:38932,emitted:1156534,participation:75.84},runoff:{milei:784109,massa:317656,emitted:1143401,participation:76.49}},
  {jurisdiction:"Misiones",firstRound:{massa:277836,milei:309077,bullrich:105384,schiaretti:30036,bregman:10228,emitted:757594,participation:76.07},runoff:{milei:405460,massa:309355,emitted:729704,participation:73.74}},
  {jurisdiction:"Neuquén",firstRound:{massa:135881,milei:157187,bullrich:87952,schiaretti:25438,bregman:21356,emitted:447264,participation:80.33},runoff:{milei:254613,massa:166700,emitted:440354,participation:79.48}},
  {jurisdiction:"Río Negro",firstRound:{massa:168235,milei:150079,bullrich:80591,schiaretti:27782,bregman:17847,emitted:465057,participation:77.54},runoff:{milei:236796,massa:199969,emitted:454473,participation:76.26}},
  {jurisdiction:"Salta",firstRound:{massa:304880,milei:323105,bullrich:110702,schiaretti:49587,bregman:14014,emitted:827707,participation:75.49},runoff:{milei:461685,massa:338925,emitted:819282,participation:75.04}},
  {jurisdiction:"San Juan",firstRound:{massa:155794,milei:164117,bullrich:108547,schiaretti:28879,bregman:10455,emitted:479592,participation:78.43},runoff:{milei:277621,massa:179706,emitted:470354,participation:77.43}},
  {jurisdiction:"San Luis",firstRound:{massa:88235,milei:139894,bullrich:67517,schiaretti:20159,bregman:7055,emitted:332794,participation:78.69},runoff:{milei:214938,massa:101232,emitted:326763,participation:77.61}},
  {jurisdiction:"Santa Cruz",firstRound:{massa:67336,milei:64687,bullrich:29234,schiaretti:11757,bregman:5161,emitted:193233,participation:72.41},runoff:{milei:104531,massa:75706,emitted:186251,participation:70.07}},
  {jurisdiction:"Santa Fe",firstRound:{massa:607088,milei:664607,bullrich:549363,schiaretti:184337,bregman:38550,emitted:2088365,participation:73.14},runoff:{milei:1282012,massa:758396,emitted:2120545,participation:74.96}},
  {jurisdiction:"Santiago del Estero",firstRound:{massa:416597,milei:144659,bullrich:50749,schiaretti:13489,bregman:7912,emitted:646721,participation:79.29},runoff:{milei:198805,massa:432433,emitted:640581,participation:78.68}},
  {jurisdiction:"Tierra del Fuego, Antártida e Islas del Atlántico Sur",firstRound:{massa:40889,milei:36202,bullrich:16043,schiaretti:9767,bregman:4137,emitted:110401,participation:74.16},runoff:{milei:55975,massa:48998,emitted:109609,participation:74.07}},
  {jurisdiction:"Tucumán",firstRound:{massa:476361,milei:371130,bullrich:155273,schiaretti:42313,bregman:15253,emitted:1095271,participation:82.65},runoff:{milei:557395,massa:514978,emitted:1094049,participation:82.91}},
];

export const paso2023National = {
  sourceStatus:"secondary-wikipedia" as const,
  sourceUrl:"https://es.wikipedia.org/wiki/Elecciones_primarias_de_Argentina_de_2023",
  affirmative:23269296, blank:1356480, valid:24625776, nullVotes:309807, emitted:24935583, participation:70.43, registered:35405013,
  forces:[
    {name:"La Libertad Avanza",votes:7352244,pct:29.86},
    {name:"Juntos por el Cambio",votes:6895941,pct:28.00},
    {name:"Unión por la Patria",votes:6719042,pct:27.28},
    {name:"Hacemos por Nuestro País",votes:914812,pct:3.71},
    {name:"Frente de Izquierda y de Trabajadores - Unidad",votes:642773,pct:2.61},\n    {name:"Otras fuerzas (agrupadas)",votes:744484,pct:3.02},
  ],
};

export const legislative2023National = {
  sourceStatus:"secondary-wikipedia" as const,
  sourceUrl:"https://es.wikipedia.org/wiki/Elecciones_legislativas_de_Argentina_de_2023",
  affirmative:24546861, blank:2845161, nullVotes:220717, emitted:27612739, participation:77.01,
  senate:{affirmative:11610326,blank:1570128,nullVotes:85567,emitted:13266021,participation:78.30,registered:16942571},
  senateForces:[
    {name:"Unión por la Patria y listas vinculadas",votes:5076244,pct:43.71,seats:13},
    {name:"La Libertad Avanza y listas vinculadas",votes:3007526,pct:25.90,seats:7},
    {name:"Juntos por el Cambio y listas vinculadas",votes:2969070,pct:25.57,seats:2},
    {name:"Frente de Izquierda y de Trabajadores - Unidad",votes:438922,pct:3.78,seats:0},
    {name:"Por Santa Cruz",votes:58500,pct:0.50,seats:2},
    {name:"Hacemos por Nuestro País y listas vinculadas",votes:34079,pct:0.29,seats:0},
    {name:"Partido Agrario y Social",votes:25985,pct:0.22,seats:0},
  ],
  forces:[
    {name:"Unión por la Patria",votes:9298491,pct:37.89,deputies:58,senators:13},
    {name:"La Libertad Avanza",votes:6843049,pct:27.88,deputies:35,senators:7},
    {name:"Juntos por el Cambio",votes:6412133,pct:26.12,deputies:31,senators:2},
    {name:"Hacemos por Nuestro País",votes:946840,pct:3.86,deputies:4,senators:0},
    {name:"Frente de Izquierda y de Trabajadores - Unidad",votes:798396,pct:3.25,deputies:1,senators:0},
    {name:"Otros partidos",votes:247952,pct:1.00,deputies:1,senators:0},
  ],
};

export const legislative2025NationalDeputies = {
  sourceStatus:"secondary-wikipedia" as const,
  sourceUrl:"https://es.wikipedia.org/wiki/Elecciones_legislativas_de_Argentina_de_2025",
  affirmative:23212615,
  affirmativeBasis:"Votos por listas agrupadas por alianza según la síntesis de Wikipedia; el residual agrupa las demás listas y no equivale a una consolidación oficial de la CNE.",
  forces:[
    {name:"La Libertad Avanza",votes:9437860,pct:40.66,seats:64},
    {name:"Fuerza Patria y listas vinculadas",votes:7824427,pct:33.70,seats:47},
    {name:"Provincias Unidas y listas vinculadas",votes:1792675,pct:7.73,seats:8},
    {name:"Frente de Izquierda y de Trabajadores - Unidad",votes:904434,pct:3.90,seats:3},
    {name:"Otras fuerzas (agrupadas)",votes:3253219,pct:14.02,seats:5},
  ],
  seatsRenewed:127,
};

export const legislative2025NationalSenate = {
  sourceStatus:"secondary-wikipedia" as const,
  sourceUrl:"https://es.wikipedia.org/wiki/Elecciones_legislativas_de_Argentina_de_2025",
  affirmative:5286932,
  forces:[
    {name:"La Libertad Avanza",votes:2221163,pct:42.01,seats:13},
    {name:"Fuerza Patria y listas vinculadas",votes:1918234,pct:36.28,seats:9},
    {name:"Innovación Federal y listas vinculadas",votes:303958,pct:5.75,seats:1},
    {name:"Frente de Izquierda y listas vinculadas",votes:174941,pct:3.31,seats:0},
    {name:"Provincias Unidas",votes:151306,pct:2.87,seats:0},
    {name:"La Neuquinidad",votes:120553,pct:2.28,seats:1},
    {name:"Otras fuerzas (agrupadas)",votes:396777,pct:7.50,seats:0},
  ],
  seatsRenewed:24,
  districts:8,
};
