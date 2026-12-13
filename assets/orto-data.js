/* Spelling and accent rules data for the "Ortografia" pages (ESO 1-4 and Bachillerato 1-2).
   Words: "word|category|level". Categories: a aguda, l llana, e esdrujula, s sobresdrujula, h hiato, d diptongo, m monosilabo.
   Levels: 1 = 1 ESO ... 4 = 4 ESO, 5 = 1 Bach, 6 = 2 Bach. Spanish content is standard RAE orthography.
   Basque content (EU_*) is limited to widely known batua spelling and still needs a fluent reader to review. */
(function () {
  const W = (s) => s.trim().split(/\s+/).map((x) => { const [w, c, l] = x.split("|"); return { w, c, l: +l }; });
  const T = [];
  const add = (cat, lv, list) => W(list.split(" ").map((w) => w + "|" + cat + "|" + lv).join(" ")).forEach((x) => T.push(x));
  // agudas with tilde (end in n, s or vowel)
  add("a", 1, "camión canción café sofá jamás además también corazón ratón león papá mamá autobús inglés francés razón televisión lección estación pasión avión balcón botón colchón jardín sillón limón melón salón cajón");
  add("a", 2, "algún según champú bebé menú bambú esquí adiós anís compás interés revés quizás después atún común alemán sartén andén desván huracán capitán volcán pantalón dragón cañón");
  // agudas without tilde (end in consonant other than n or s)
  add("a", 1, "reloj color papel hotel doctor animal feliz verdad ciudad capaz mujer pared cantar comer salud español amor actriz profesor universidad libertad terminar vivir hablar escribir");
  // llanas with tilde (do not end in n, s or vowel)
  add("l", 1, "árbol lápiz fácil difícil útil móvil césped cárcel ángel azúcar carácter débil ágil álbum récord cómic");
  add("l", 3, "tórax hábil dócil cóndor hámster mármol cáliz mástil");
  // llanas without tilde (end in n, s or vowel)
  add("l", 1, "casa mesa libro examen joven lunes crisis virus tesis origen imagen volumen orden crimen margen virgen cantan comen hablas nombre cuaderno zapato ventana camiseta escuela amigo tiempo perro gato niño verano invierno playa montaña silla puerta cocina bosque mochila martes jueves viernes");
  // esdrujulas (always tilde)
  add("e", 1, "música teléfono páginas médico plátano pájaro sábado miércoles número lámpara éxito rápido último árboles bolígrafo matemáticas gramática física química océano público análisis cómodo pétalo");
  add("e", 3, "fábrica cámara pirámide sílaba máquina hélice lágrima tímido vehículo ejército política económico histórico científico sábana clásico básico típico ídolo párrafo kilómetro hipótesis cálido mágico plástico");
  // sobresdrujulas (always tilde)
  add("s", 4, "cómpratelo llévatelo dígamelo cuéntamelo devuélvemelo tráigamelo");
  // hiatos (tilde breaks the diphthong)
  add("h", 2, "día río país maíz baúl tío mío frío policía geografía librería panadería heroína raíz increíble ataúd reír oír grúa búho Raúl ahí María tía sonreír leído caída oído");
  // diptongos and monosilabos (no tilde)
  add("d", 2, "cuidado huevo fiesta bueno viuda causa aire cielo puente siete ruido peine auto euro reina baile fuego pueblo cuento");
  add("m", 2, "fue fui dio vio pie sol mar tres pan luz sal fe ve ti guion truhan");

  // sentences with a gap: "text|option1/option2|answer index|rule (es)|rule (eu)"
  const DIA = [
    "___ eres muy simpático.|Tu/Tú|1|Pronombre personal: lleva tilde (tú).|Pertsona-izenordaina: azentua du (tú).|3",
    "Dame ___ mochila, por favor.|tu/tú|0|Posesivo (acompaña a un nombre): sin tilde.|Jabetzazkoa (izen bat laguntzen du): azenturik gabe.|3",
    "___ viene mañana a la fiesta.|El/Él|1|Pronombre personal: lleva tilde (él).|Pertsona-izenordaina: azentua du (él).|3",
    "___ perro se llama Toby.|El/Él|0|Artículo (acompaña a un nombre): sin tilde.|Artikulua: azenturik gabe.|3",
    "Este regalo es para ___.|mi/mí|1|Pronombre tras preposición: mí con tilde.|Preposizioaren ondoren: mí azentuarekin.|3",
    "___ hermana vive en Vitoria.|Mi/Mí|0|Posesivo: sin tilde.|Jabetzazkoa: azenturik gabe.|3",
    "—¿Vienes? —___, claro.|Si/Sí|1|Afirmación: sí con tilde.|Baiezkoa: sí azentuarekin.|3",
    "___ llueve, nos quedaremos en casa.|Si/Sí|0|Condicional: si sin tilde.|Baldintzazkoa: si azenturik gabe.|3",
    "Yo no ___ la respuesta.|se/sé|1|Verbo saber: sé con tilde.|Saber aditza: sé azentuarekin.|3",
    "Ella ___ lava las manos.|se/sé|0|Pronombre: se sin tilde.|Izenordaina: se azenturik gabe.|3",
    "Me gusta el ___ con limón.|te/té|1|Infusión: té con tilde.|Infusioa: té azentuarekin.|3",
    "Ya ___ lo dije ayer.|te/té|0|Pronombre: te sin tilde.|Izenordaina: te azenturik gabe.|3",
    "Quiero que me ___ el libro.|de/dé|1|Verbo dar: dé con tilde.|Dar aditza: dé azentuarekin.|3",
    "El libro ___ Ana está aquí.|de/dé|0|Preposición: de sin tilde.|Preposizioa: de azenturik gabe.|3",
    "Quiero ___ agua, por favor.|mas/más|1|Cantidad: más con tilde.|Kopurua: más azentuarekin.|3",
    "Lo intentó, ___ no pudo.|mas/más|0|Conjunción (= pero): mas sin tilde.|Juntagailua (= pero): mas azenturik gabe.|3",
    "___ no ha llegado el tren.|Aun/Aún|1|Significa «todavía»: aún con tilde.|«Oraindik» esan nahi du: aún azentuarekin.|3",
    "___ así, no quiso venir.|Aun/Aún|0|Significa «incluso»: aun sin tilde.|«Nahiz» esan nahi du: aun azenturik gabe.|3",
    "No sé ___ está la estación.|dónde/donde|0|Pregunta indirecta: dónde con tilde.|Zeharkako galdera: dónde azentuarekin.|3",
    "Esta es la casa ___ nací.|dónde/donde|1|Relativo (= en la que): donde sin tilde.|Erlatiboa: donde azenturik gabe.|3",
    "¿___ has comprado esa camiseta?|Cuándo/Cuando|0|Pregunta: cuándo con tilde.|Galdera: cuándo azentuarekin.|3",
    "Llámame ___ llegues.|cuándo/cuando|1|Conjunción de tiempo: cuando sin tilde.|Denbora-juntagailua: cuando azenturik gabe.|3",
    "¿___ es tu nombre?|Cuál/Cual|0|Pregunta: cuál con tilde.|Galdera: cuál azentuarekin.|3",
    "¿___ vas a estudiar?|Qué/Que|0|Pregunta: qué con tilde.|Galdera: qué azentuarekin.|3",
    "Dijo ___ vendría tarde.|qué/que|1|Conjunción: que sin tilde.|Juntagailua: que azenturik gabe.|3",
    "¿___ está el gato?|Cómo/Como|0|Pregunta: cómo con tilde.|Galdera: cómo azentuarekin.|3",
    "Hazlo ___ te dije.|cómo/como|1|Comparación: como sin tilde.|Konparazioa: como azenturik gabe.|3",
    "No sé ___ ha dicho eso.|quién/quien|0|Pregunta indirecta: quién con tilde.|Zeharkako galdera: quién azentuarekin.|3",
    "El chico ___ vino ayer es mi primo.|quién/quien|1|Relativo: quien sin tilde.|Erlatiboa: quien azenturik gabe.|3",
    "¡___ bonito es este paisaje!|Qué/Que|0|Exclamación: qué con tilde.|Harridura: qué azentuarekin.|3"
  ];
  // homophones: "text|opt1/opt2/opt3|answer index|rule es|rule eu|level"
  const HOM = [
    "Mañana vamos ___ el partido.|a ver/haber|0|«A ver» = mirar (preposición + verbo ver).|«A ver» = begiratu.|2",
    "Debe ___ llegado ya.|a ver/haber|1|«Haber» es el verbo auxiliar.|«Haber» aditz laguntzailea da.|2",
    "___ muchos niños en el parque.|Hay/Ahí/Ay|0|«Hay» es del verbo haber.|«Hay» haber aditzekoa da.|2",
    "Déjalo ___, sobre la mesa.|hay/ahí/ay|1|«Ahí» indica lugar.|«Ahí» lekua adierazten du.|2",
    "¡___, qué dolor!|Hay/Ahí/Ay|2|«Ay» es una interjección.|«Ay» interjekzioa da.|2",
    "No quiero helado ___ tarta.|sino/si no|0|«Sino» contrapone: no… sino…|«Sino» kontrajartzen du.|2",
    "___ estudias, no aprobarás.|Sino/Si no|1|«Si no» = condición negativa.|«Si no» = baldintza ezezkoa.|2",
    "Ella canta ___ como su madre.|tan bien/también|0|«Tan bien» = adverbio de cantidad + bien.|«Tan bien» = kopuru-adberbioa + bien.|2",
    "Yo ___ quiero ir.|tan bien/también|1|«También» = además, igualmente.|«También» = ere.|2",
    "He ___ la tarea.|hecho/echo|0|«Hecho» es el participio de hacer.|«Hecho» hacer aditzaren partizipioa da.|2",
    "Yo ___ de menos a mi familia.|hecho/echo|1|«Echo» es del verbo echar.|«Echo» echar aditzekoa da.|2",
    "___ la ciudad vamos.|Hacia/Hacía|0|«Hacia» es una preposición.|«Hacia» preposizioa da.|2",
    "Antes ___ más calor.|hacia/hacía|1|«Hacía» es el verbo hacer en pasado.|«Hacía» hacer aditza da, iraganean.|2",
    "¿___ no viniste?|Por qué/Porque/Porqué|0|Pregunta: «por qué» separado y con tilde.|Galdera: «por qué» bananduta eta azentuarekin.|2",
    "No vine ___ estaba enfermo.|por qué/porque/porqué|1|Respuesta o causa: «porque» junto y sin tilde.|Erantzuna: «porque» elkarrekin eta azenturik gabe.|2",
    "No sé el ___ de su enfado.|por qué/porque/porqué|2|Sustantivo (el motivo): «porqué» junto y con tilde.|Izena (arrazoia): «porqué» elkarrekin eta azentuarekin.|2",
    "Vamos ___ la playa.|a/ha|0|«A» es preposición.|«A» preposizioa da.|2",
    "Ella ___ llegado tarde.|a/ha|1|«Ha» es del verbo haber.|«Ha» haber aditzekoa da.|2",
    "Salta la ___ del jardín.|valla/vaya|0|«Valla» = cerca. «Vaya» es del verbo ir.|«Valla» = hesia. «Vaya» ir aditzekoa da.|3",
    "Quiero que ___ a casa ahora.|valla/vaya|1|«Vaya» es del verbo ir.|«Vaya» ir aditzekoa da.|3"
  ];
  // choose the correct spelling: "correct|wrong1/wrong2|rule es|rule eu|level"
  const SP = [
    "caballo|cavallo|«Caballo» se escribe con b.|«Caballo» b-rekin idazten da.|1", "llevar|yevar|«Llevar» se escribe con ll.|«Llevar» ll-rekin idazten da.|1",
    "vaca|vaka|Se usa v, no k.|v erabiltzen da, ez k.|1", "hervir|herbir|Los verbos acabados en -vir llevan v (hervir, servir).|-vir bukaerako aditzek v dute.|2",
    "subir|suvir|«Subir» se escribe con b.|«Subir» b-rekin idazten da.|1", "escribir|escrivir|Los verbos acabados en -bir llevan b (escribir, subir).|-bir bukaerako aditzek b dute.|1",
    "invierno|inbierno|Delante de v no se escribe n+b: «invierno».|«Invierno» v-rekin idazten da.|2", "nube|nuve|«Nube» se escribe con b.|«Nube» b-rekin idazten da.|1",
    "vestido|bestido|«Vestido» se escribe con v.|«Vestido» v-rekin idazten da.|1", "vecino|becino|«Vecino» se escribe con v.|«Vecino» v-rekin idazten da.|1",
    "volver|bolver|«Volver» se escribe con v.|«Volver» v-rekin idazten da.|1", "bicicleta|vicicleta|«Bicicleta» se escribe con b.|«Bicicleta» b-rekin idazten da.|1",
    "jirafa|girafa|«Jirafa» se escribe con j.|«Jirafa» j-rekin idazten da.|1", "gente|jente|«Gente» se escribe con g (ge, gi suenan /je/, /ji/).|«Gente» g-rekin idazten da.|1",
    "viaje|viage|Las palabras acabadas en -aje llevan j (viaje, mensaje).|-aje bukaerako hitzek j dute.|1", "mensaje|mensage|Las palabras acabadas en -aje llevan j.|-aje bukaerako hitzek j dute.|1",
    "agenda|ajenda|«Agenda» se escribe con g.|«Agenda» g-rekin idazten da.|1", "ingeniero|injeniero|Las palabras con «inge-» llevan g.|«Inge-» duten hitzek g dute.|2",
    "página|pájina|«Página» se escribe con g.|«Página» g-rekin idazten da.|1", "ejército|egército|«Ejército» se escribe con j.|«Ejército» j-rekin idazten da.|2",
    "religión|relijión|Las palabras acabadas en -gión llevan g.|-gión bukaerako hitzek g dute.|2", "coger|cojer|Los verbos acabados en -ger llevan g (coger, elegir, proteger).|-ger bukaerako aditzek g dute.|2",
    "elegir|elejir|Los verbos acabados en -gir llevan g (elegir, dirigir).|-gir bukaerako aditzek g dute.|2", "dibujo|dibugo|«Dibujo» se escribe con j.|«Dibujo» j-rekin idazten da.|1",
    "extranjero|extrangero|«Extranjero» se escribe con j.|«Extranjero» j-rekin idazten da.|2", "gimnasia|jimnasia|«Gimnasia» se escribe con g.|«Gimnasia» g-rekin idazten da.|1",
    "hueso|ueso|«Hueso» lleva h (palabras que empiezan por hue-).|«Hueso» h-rekin hasten da.|1", "huevo|uevo|Las palabras que empiezan por hue- llevan h.|hue- hasiera duten hitzek h dute.|1",
    "hielo|ielo|Las palabras que empiezan por hie- llevan h.|hie- hasiera duten hitzek h dute.|1", "hospital|ospital|Las palabras que empiezan por hosp- llevan h.|hosp- hasiera duten hitzek h dute.|1",
    "humo|umo|«Humo» lleva h inicial.|«Humo» h-rekin hasten da.|1", "ahora|aora|«Ahora» lleva h intercalada.|«Ahora» h bat du erdian.|1",
    "alcohol|alcool|«Alcohol» lleva h intercalada.|«Alcohol» h bat du erdian.|2", "zanahoria|sanahoria|«Zanahoria» se escribe con z y lleva h.|«Zanahoria» z-rekin idazten da eta h du.|2",
    "prohibir|proibir|«Prohibir» lleva h intercalada.|«Prohibir» h bat du erdian.|2", "hombre|ombre|«Hombre» lleva h inicial.|«Hombre» h-rekin hasten da.|1",
    "historia|istoria|«Historia» lleva h inicial.|«Historia» h-rekin hasten da.|1", "hermano|ermano|«Hermano» lleva h inicial.|«Hermano» h-rekin hasten da.|1",
    "habitación|abitación|«Habitación» lleva h inicial.|«Habitación» h-rekin hasten da.|1", "llave|yave|«Llave» se escribe con ll.|«Llave» ll-rekin idazten da.|1",
    "yema|llema|«Yema» se escribe con y.|«Yema» y-rekin idazten da.|1", "calle|caye|«Calle» se escribe con ll.|«Calle» ll-rekin idazten da.|1",
    "payaso|pallaso|«Payaso» se escribe con y.|«Payaso» y-rekin idazten da.|1", "zapato|sapato|Se escribe z delante de a, o, u: zapato.|a, o, u aurrean z idazten da: zapato.|1",
    "cielo|zielo|Delante de e, i se escribe c: cielo.|e, i aurrean c idazten da: cielo.|1", "queso|keso|El sonido /k/ delante de e, i se escribe qu: queso.|/k/ soinua e, i aurrean qu idazten da: queso.|1",
    "cerca|zerca|Delante de e, i se escribe c: cerca.|e, i aurrean c idazten da: cerca.|1", "cabeza|cabesa|«Cabeza» se escribe con z.|«Cabeza» z-rekin idazten da.|1",
    "campo|canpo|Antes de p se escribe m: campo.|p aurretik m idazten da: campo.|1", "cambio|canbio|Antes de b se escribe m: cambio.|b aurretik m idazten da: cambio.|1",
    "siempre|sienpre|Antes de p se escribe m: siempre.|p aurretik m idazten da: siempre.|1", "importante|inportante|Antes de p se escribe m: importante.|p aurretik m idazten da: importante.|1",
    "extraño|estraño|Se escribe x antes de «tra»: extraño.|«tra» aurretik x idazten da: extraño.|2", "explicar|esplicar|Las palabras con «expl-» llevan x.|«Expl-» duten hitzek x dute.|2",
    "excelente|escelente|Las palabras con «exce-» llevan x.|«Exce-» duten hitzek x dute.|2", "exacto|esacto|«Exacto» se escribe con x.|«Exacto» x-rekin idazten da.|2",
    "examen|eksamen|«Examen» se escribe con x.|«Examen» x-rekin idazten da.|1", "abrazo|avrazo|«Abrazo» se escribe con b.|«Abrazo» b-rekin idazten da.|1"
  ];

  // Basque (batua). A fluent reader must review before classes: "correct|wrong1/wrong2|hint es|hint eu|level"
  const EU = [
    "etxe|eche/etche|En euskera /tx/ se escribe tx: etxe.|Euskaraz /tx/ tx idazten da: etxe.|1", "txakur|chakur/xakur|Se escribe tx: txakur.|tx idazten da: txakur.|1",
    "gutxi|guchi/guxi|Se escribe tx: gutxi.|tx idazten da: gutxi.|1", "hitz|itz/jitz|Se escribe con h: hitz.|h-rekin idazten da: hitz.|1",
    "hiru|iru/jiru|Se escribe con h: hiru.|h-rekin idazten da: hiru.|1", "hamar|amar/jamar|Se escribe con h: hamar.|h-rekin idazten da: hamar.|1",
    "herri|erri/jerri|Se escribe con h: herri.|h-rekin idazten da: herri.|1", "zuhaitz|zuaitz/suhaitz|Se escribe con z y con h: zuhaitz.|z-rekin eta h-rekin idazten da: zuhaitz.|2",
    "zazpi|sazpi/zaspi|Se escribe con z: zazpi.|z-rekin idazten da: zazpi.|1", "zuri|suri/zhuri|Se escribe con z: zuri.|z-rekin idazten da: zuri.|1",
    "gizon|gison/jizon|Se escribe con g y z: gizon.|g eta z-rekin idazten da: gizon.|1", "zer|ser/cer|Se escribe con z: zer.|z-rekin idazten da: zer.|1",
    "hemengo|hemenko/hemengoa|Después de n se usa -go: hemengo.|n ondoren -go erabiltzen da: hemengo.|3", "oraingo|orainko/oraigo|Después de n se usa -go: oraingo.|n ondoren -go erabiltzen da: oraingo.|3",
    "Donostiako|Donostigo/Donostiko|Después de vocal se usa -ko: Donostiako.|Bokal ondoren -ko erabiltzen da: Donostiako.|3", "Bilboko|Bilbogo/Bilbokoa|Después de vocal se usa -ko: Bilboko.|Bokal ondoren -ko erabiltzen da: Bilboko.|3",
    "bihar|biar/bijar|En batua se escribe con h: bihar.|Batuan h-rekin idazten da: bihar.|2"
  ];
  const EUS = [
    "___ eskolara joan nintzen. (ayer)|atzo/atso|0|«Atzo» = ayer (tz). «Atso» = anciana.|«Atzo» = ayer (tz). «Atso» = atsoa.|3",
    "___ etxera joan behar dut. (mañana)|bihar/biar|0|En batua: bihar.|Batuan: bihar.|3"
  ];

  const DICT_ES = [
    ["Mi hermano toca el piano en la escuela.", 1, "llanas"], ["Los niños comen una manzana en el jardín.", 1, "jardín"], ["El camión pasó por la plaza del pueblo.", 1, "agudas con tilde"],
    ["Mañana iremos a la playa con mis primos.", 1, "ñ, b/v"], ["La profesora escribió una frase en la pizarra.", 1, "agudas"],
    ["Mi tío vive en un país muy lejano.", 2, "hiatos"], ["Cada día lee un libro de geografía.", 2, "hiatos"], ["El pájaro volaba sobre los árboles.", 2, "esdrújulas y llanas"],
    ["Ese lápiz es muy útil para dibujar.", 2, "llanas con tilde"], ["Tengo un examen de matemáticas el sábado.", 2, "esdrújulas"], ["¿Dónde has dejado la mochila?", 2, "interrogativos"],
    ["La música de la película me gustó mucho.", 2, "esdrújulas"],
    ["Tú puedes ayudarme si tienes tiempo.", 3, "tú / si"], ["No sé si él vendrá a la reunión de mañana.", 3, "él / si"], ["Aún no sé qué quiero estudiar el año que viene.", 3, "aún / qué"],
    ["Quiero más té con limón, por favor.", 3, "más / té"], ["Ayer, cuando llegué, ya había salido.", 3, "cuando"], ["Me dijo que sí, pero no sé cuándo vendrá.", 3, "sí / cuándo"],
    ["Habrá que ir a ver qué ha pasado.", 3, "a ver / qué"], ["Hay un hombre ahí, junto a la ventana.", 3, "hay / ahí"],
    ["Lo hizo rápidamente, aunque el examen era difícil.", 4, "adverbios en -mente"], ["Dímelo cuando llegues, y cuéntamelo todo.", 4, "sobresdrújulas"],
    ["El héroe del cuento oyó un ruido y sonrió.", 4, "hiatos"], ["No lo hizo por pereza, sino porque estaba cansado.", 4, "sino / porque"],
    ["¿Por qué no me explicas el porqué de tu enfado?", 4, "por qué / porqué"],
    ["Aunque el análisis era complicado, el científico llegó a una conclusión útil.", 5, "esdrújulas"], ["Ni él ni ella supieron qué decir cuando les preguntaron quién había sido.", 5, "diacríticas"],
    ["Había leído la novela, pero aún no había visto la película.", 5, "aún"], ["Solo quiero que me digas la verdad.", 5, "solo sin tilde"],
    ["Según el periodista, la situación económica mejorará paulatinamente, aunque nadie sabe cuándo.", 6, "tildes mixtas"],
    ["Ojalá hubiera sabido entonces lo que sé ahora; habría actuado de otro modo.", 6, "sé / ojalá"], ["El ingeniero revisó el análisis y propuso una solución más económica.", 6, "g/j, esdrújulas"],
    ["¡Qué rápido pasa el tiempo cuando uno está a gusto!", 6, "exclamativos"]
  ];
  const DICT_EU = [
    ["Gaur eskolara joan naiz lagunekin.", 1], ["Nire amona herri txiki batean bizi da.", 1], ["Atzo etxe berrira joan ginen.", 2], ["Zuhaitz handi bat dago parkean.", 2],
    ["Ikasleek liburutegian irakurtzen dute.", 2], ["Hemengo jendea oso atsegina da.", 3], ["Bihar arratsaldean futbolean jokatuko dugu.", 3], ["Hamar txakur eta hiru katu ikusi ditut.", 3],
    ["Donostiako hondartza oso handia da.", 4], ["Gure herriko jaiak abuztuan izaten dira.", 4], ["Oraingo ikasleek mugikorra asko erabiltzen dute.", 5],
    ["Etxera iristean, zerbait jan dut eta ohera joan naiz.", 6]
  ];
  const split = (rows, n) => rows.map((r) => { const p = r.split("|"); return p; });
  window.ORTO = {
    tilde: T,
    dia: split(DIA).map((p) => ({ t: p[0], o: p[1].split("/"), a: +p[2], es: p[3], eu: p[4], l: +p[5] })),
    hom: split(HOM).map((p) => ({ t: p[0], o: p[1].split("/"), a: +p[2], es: p[3], eu: p[4], l: +p[5] })),
    sp: split(SP).map((p) => ({ w: p[0], bad: p[1].split("/"), es: p[2], eu: p[3], l: +p[4] })),
    eu: split(EU).map((p) => ({ w: p[0], bad: p[1].split("/"), es: p[2], eu: p[3], l: +p[4] })),
    eus: split(EUS).map((p) => ({ t: p[0], o: p[1].split("/"), a: +p[2], es: p[3], eu: p[4], l: +p[5] })),
    dictEs: DICT_ES.map((r, i) => ({ id: "es" + (i + 1), s: r[0], l: r[1], f: r[2] })),
    dictEu: DICT_EU.map((r, i) => ({ id: "eu" + (i + 1), s: r[0], l: r[1] }))
  };
})();
