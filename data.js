'use strict';
/* =====================================================================
   Caoimhe's Passport – word data
   Each word: id (also the image + Irish audio file name), en, fr, es, ga,
   gaSay (spelled-for-sound hint an English voice reads for Irish),
   clue (English hint), fact (animals: fun fact), cls (animal group)
   ===================================================================== */
const NAME='Caoimhe', NAME_SAY='Keeva', BRO='Aidan';

const LANGS={
 en:{name:'English',en:'English',flag:'🇬🇧',bg:'england',
   hello:'Hello!',praise:['Well done!','Brilliant!','Amazing!','Super!','Fantastic!'],
   where:w=>`Where is the ${w}?`,find:w=>`Find ${w}`,draw:w=>`Draw a ${w}!`,night:'Goodnight, Aidan!',thanks:'Thank you!',
   order:(o)=>`Can I have ${o}, please?`,
   intro:`English is the language we speak at home and at school. Let's practise reading and spelling the words!`,
   tip:`Look at the letters while you listen – it helps you read them.`},
 fr:{name:'Français',en:'French',flag:'🇫🇷',bg:'france',
   hello:{t:'Bonjour !',en:'Hello!'},praise:[{t:'Bravo !',en:'Well done!'},{t:'Super !',en:'Super!'},{t:'Très bien !',en:'Very good!'},{t:'Génial !',en:'Brilliant!'},{t:'Magnifique !',en:'Wonderful!'}],
   where:w=>`Où est ${w} ?`,draw:w=>`Dessine ${w} !`,night:{t:'Bonne nuit, Aidan !',en:'Goodnight, Aidan!'},thanks:{t:'Merci !',en:'Thank you!'},whereT:'Où est ___ ?',whereEn:'Where is ___?',orderT:"Je voudrais ___, s'il vous plaît.",orderEn:"I'd like ___, please.",
   order:(o)=>`Je voudrais ${o}, s'il vous plaît.`,
   intro:`In France, people speak French. Bonjour means hello!`,
   tip:`French words often have a little helper word in front: le, la or l'. They all mean "the".`},
 es:{name:'Español',en:'Spanish',flag:'🇪🇸',bg:'spain',
   hello:{t:'¡Hola!',en:'Hello!'},praise:[{t:'¡Muy bien!',en:'Very good!'},{t:'¡Genial!',en:'Brilliant!'},{t:'¡Bravo!',en:'Well done!'},{t:'¡Fantástico!',en:'Fantastic!'},{t:'¡Estupendo!',en:'Great!'}],
   where:w=>`¿Dónde está ${w}?`,draw:w=>`¡Dibuja ${w}!`,night:{t:'¡Buenas noches, Aidan!',en:'Goodnight, Aidan!'},thanks:{t:'¡Gracias!',en:'Thank you!'},whereT:'¿Dónde está ___?',whereEn:'Where is ___?',orderT:'Quiero ___, por favor.',orderEn:'I want ___, please.',
   order:(o)=>`Quiero ${o}, por favor.`,
   intro:`In Spain, people speak Spanish. Hola means hello!`,
   tip:`Spanish words have helpers too: el and la both mean "the". Spanish questions start with an upside-down question mark: ¿`},
 ga:{name:'Gaeilge',en:'Irish',flag:'🇮🇪',bg:'ireland',
   hello:{t:'Dia duit!',s:'dee-uh gwitch!',id:'hello',en:'Hello!'},
   praise:[{t:'Maith thú!',s:'mah hoo!',id:'p-well-done',en:'Well done!'},{t:'Iontach!',s:'unn-tokh!',id:'p-brilliant',en:'Wonderful!'},{t:'Ar fheabhas!',s:'er owss!',id:'p-excellent',en:'Excellent!'},{t:'Maith an cailín!',s:'mah un call-yeen!',id:'p-good-girl',en:'Good girl!'}],
   night:{t:'Oíche mhaith, Aidan!',s:'eeha wah, Aidan!',id:'p-goodnight',en:'Goodnight, Aidan!'},thanks:{t:'Go raibh maith agat!',s:'guh rev mah ugut!',id:'thank-you',en:'Thank you!'},
   whereT:'Find: ___',whereEn:'Find: ___',orderT:'___, le do thoil!',orderEn:'___, please!',
   intro:`In Ireland, lots of people speak Irish – it's also called Gaelic. Your name, Caoimhe, is an Irish name! It means gentle and beautiful.`,
   tip:`Irish spelling looks tricky – "bh" can sound like a "v" and "mh" like a "w". Just listen and copy the sound!`}
};
const LANG_ORDER=['fr','es','ga','en'];

const CLASSES={
 mammal:{e:'🐾',t:'Mammals',d:'Mammals have fur or hair, breathe air and feed their babies milk. You are a mammal too!'},
 bird:{e:'🪶',t:'Birds',d:'Birds have feathers and wings, and their babies hatch from eggs.'},
 fish:{e:'🐟',t:'Fish',d:'Fish live in water, breathe with gills and swim with fins.'},
 reptile:{e:'🦎',t:'Reptiles',d:'Reptiles have dry, scaly skin and most of them lay eggs.'},
 amphibian:{e:'🐸',t:'Amphibians',d:'Amphibians start life in water, then can live on land too.'},
 invertebrate:{e:'🐌',t:'No backbone',d:'These creatures have no backbone! Insects, spiders, snails, crabs and octopuses.'}
};

const W=[
/* ---------- MAMMALS AT HOME ---------- */
{id:'cat',t:'home',cls:'mammal',en:'cat',fr:'le chat',es:'el gato',ga:'cat',gaSay:'cot',clue:'It says miaow!',fact:'Cats can sleep for 12 to 16 hours a day!'},
{id:'dog',t:'home',cls:'mammal',en:'dog',fr:'le chien',es:'el perro',ga:'madra',gaSay:'modra',clue:'It says woof!',fact:'Dogs have an amazing sense of smell – much, much better than ours!'},
{id:'rabbit',t:'home',cls:'mammal',en:'rabbit',fr:'le lapin',es:'el conejo',ga:'coinín',gaSay:'cun-yeen',clue:'Long ears and a fluffy tail!',fact:"A rabbit's teeth never stop growing, so they chew lots!"},
{id:'horse',t:'home',cls:'mammal',en:'horse',fr:'le cheval',es:'el caballo',ga:'capall',gaSay:'copple',clue:'It says neigh!',fact:'Horses can sleep standing up!'},
{id:'cow',t:'home',cls:'mammal',en:'cow',fr:'la vache',es:'la vaca',ga:'bó',gaSay:'boe',clue:'It says moo!',fact:'A cow’s tummy has four parts!'},
{id:'pig',t:'home',cls:'mammal',en:'pig',fr:'le cochon',es:'el cerdo',ga:'muc',gaSay:'muck',clue:'It says oink!',fact:'Pigs are very clever – some can learn tricks like dogs!'},
{id:'sheep',t:'home',cls:'mammal',en:'sheep',fr:'le mouton',es:'la oveja',ga:'caora',gaSay:'keera',clue:'It says baa!',fact:'A sheep’s woolly coat keeps growing, so it gets a haircut every year!'},
{id:'goat',t:'home',cls:'mammal',en:'goat',fr:'la chèvre',es:'la cabra',ga:'gabhar',gaSay:'gow-er',clue:'It says maa and loves to climb!',fact:'Goats have rectangle-shaped pupils in their eyes!'},
{id:'mouse',t:'home',cls:'mammal',en:'mouse',fr:'la souris',es:'el ratón',ga:'luch',gaSay:'luck',clue:'Tiny and squeaky!',fact:'Mice can squeak so high that people cannot hear it!'},
/* ---------- WILD MAMMALS ---------- */
{id:'lion',t:'wild',cls:'mammal',en:'lion',fr:'le lion',es:'el león',ga:'leon',gaSay:'lyown',clue:'A big cat that ROARS!',fact:"A lion's roar can be heard miles and miles away!"},
{id:'elephant',t:'wild',cls:'mammal',en:'elephant',fr:"l'éléphant",es:'el elefante',ga:'eilifint',gaSay:'ellifint',clue:'Big ears and a long trunk!',fact:'Elephants are the biggest animals that live on land!'},
{id:'monkey',t:'wild',cls:'mammal',en:'monkey',fr:'le singe',es:'el mono',ga:'moncaí',gaSay:'monkee',clue:'Ooh ooh, aah aah!',fact:'Some monkeys can hold on to branches with their tails!'},
{id:'giraffe',t:'wild',cls:'mammal',en:'giraffe',fr:'la girafe',es:'la jirafa',ga:'sioráf',gaSay:'shirr-awf',clue:'A very, very long neck!',fact:'Giraffes are the tallest animals in the world!'},
{id:'bear',t:'wild',cls:'mammal',en:'bear',fr:"l'ours",es:'el oso',ga:'béar',gaSay:'bare',clue:'Big, furry and loves honey!',fact:'Some bears sleep through the whole winter!'},
{id:'tiger',t:'wild',cls:'mammal',en:'tiger',fr:'le tigre',es:'el tigre',ga:'tíogar',gaSay:'teeger',clue:'Orange with black stripes!',fact:'Tigers love swimming – unlike most cats!'},
{id:'zebra',t:'wild',cls:'mammal',en:'zebra',fr:'le zèbre',es:'la cebra',ga:'séabra',gaSay:'shay-bra',clue:'A stripy horse!',fact:'Every zebra has its very own stripe pattern!'},
{id:'fox',t:'wild',cls:'mammal',en:'fox',fr:'le renard',es:'el zorro',ga:'sionnach',gaSay:'shun-ukh',clue:'Orange, with a big bushy tail!',fact:'Foxes curl their bushy tails around them like a blanket!'},
{id:'whale',t:'wild',cls:'mammal',en:'whale',fr:'la baleine',es:'la ballena',ga:'míol mór',gaSay:'meel more',clue:'The biggest animal in the sea!',fact:'Whales are mammals, not fish – they breathe air through a blowhole!'},
{id:'dolphin',t:'wild',cls:'mammal',en:'dolphin',fr:'le dauphin',es:'el delfín',ga:'deilf',gaSay:'jelf',clue:'A clever sea animal that whistles!',fact:'Dolphins are mammals and call each other with special whistles!'},
/* ---------- BIRDS ---------- */
{id:'duck',t:'birds',cls:'bird',en:'duck',fr:'le canard',es:'el pato',ga:'lacha',gaSay:'lokka',clue:'It says quack!',fact:"Ducks' feathers are waterproof, so they stay dry when they swim!"},
{id:'chicken',t:'birds',cls:'bird',en:'chicken',fr:'la poule',es:'la gallina',ga:'cearc',gaSay:'kyark',clue:'It says cluck and lays eggs!',fact:'Chickens are distant cousins of the dinosaurs!'},
{id:'owl',t:'birds',cls:'bird',en:'owl',fr:'le hibou',es:'el búho',ga:'ulchabhán',gaSay:'ul-ha-wawn',clue:'It says twit-twoo at night!',fact:'Owls can turn their heads nearly all the way round!'},
{id:'penguin',t:'birds',cls:'bird',en:'penguin',fr:'le pingouin',es:'el pingüino',ga:'piongain',gaSay:'pyung-gin',clue:'A black and white bird that waddles!',fact:"Penguins are birds that can't fly – but they're brilliant swimmers!"},
{id:'parrot',t:'birds',cls:'bird',en:'parrot',fr:'le perroquet',es:'el loro',ga:'pearóid',gaSay:'par-oj',clue:'A colourful bird that can talk!',fact:'Some parrots can copy the words people say!'},
{id:'swan',t:'birds',cls:'bird',en:'swan',fr:'le cygne',es:'el cisne',ga:'eala',gaSay:'alla',clue:'A big white bird on the lake!',fact:'Baby swans are called cygnets!'},
{id:'eagle',t:'birds',cls:'bird',en:'eagle',fr:"l'aigle",es:'el águila',ga:'iolar',gaSay:'ill-er',clue:'A big bird with super eyesight!',fact:'Eagles can spot a rabbit from far, far away!'},
/* ---------- FISH ---------- */
{id:'fish',t:'sea',cls:'fish',en:'fish',fr:'le poisson',es:'el pez',ga:'iasc',gaSay:'ee-usk',clue:'It swims and has fins!',fact:'Fish breathe underwater using gills!'},
{id:'shark',t:'sea',cls:'fish',en:'shark',fr:'le requin',es:'el tiburón',ga:'siorc',gaSay:'shirk',clue:'Lots of sharp teeth!',fact:'Sharks were swimming in the sea before the dinosaurs!'},
{id:'tropical-fish',t:'sea',cls:'fish',en:'tropical fish',fr:'le poisson tropical',es:'el pez tropical',ga:'iasc trópaiceach',gaSay:'ee-usk tro-pick-ukh',clue:'A stripy, colourful fish!',fact:'Lots of tropical fish live on coral reefs – like underwater cities!'},
{id:'octopus',t:'sea',cls:'invertebrate',en:'octopus',fr:'la pieuvre',es:'el pulpo',ga:'ochtapas',gaSay:'ukh-ta-pus',clue:'Eight wiggly arms!',fact:'An octopus has eight arms and three hearts – and no bones!'},
{id:'crab',t:'sea',cls:'invertebrate',en:'crab',fr:'le crabe',es:'el cangrejo',ga:'portán',gaSay:'pur-tawn',clue:'It walks sideways and has claws!',fact:'Crabs walk sideways!'},
/* ---------- REPTILES & AMPHIBIANS ---------- */
{id:'snake',t:'reptiles',cls:'reptile',en:'snake',fr:'le serpent',es:'la serpiente',ga:'nathair',gaSay:'nah-her',clue:'Long with no legs – hiss!',fact:'Snakes smell with their tongues!'},
{id:'crocodile',t:'reptiles',cls:'reptile',en:'crocodile',fr:'le crocodile',es:'el cocodrilo',ga:'crogall',gaSay:'crug-ul',clue:'Snappy jaws in the river!',fact:'Crocodiles have been around since the time of the dinosaurs!'},
{id:'turtle',t:'reptiles',cls:'reptile',en:'turtle',fr:'la tortue',es:'la tortuga',ga:'turtar',gaSay:'tur-ter',clue:'It has a shell on its back!',fact:'A turtle carries its home – its shell – everywhere it goes!'},
{id:'lizard',t:'reptiles',cls:'reptile',en:'lizard',fr:'le lézard',es:'el lagarto',ga:'laghairt',gaSay:'lie-urt',clue:'Small and scaly, loves the sun!',fact:'Some lizards can drop their tail to escape – and grow a new one!'},
{id:'dinosaur',t:'reptiles',cls:'reptile',en:'dinosaur',fr:'le dinosaure',es:'el dinosaurio',ga:'dineasár',gaSay:'din-ass-awr',clue:'A giant reptile from long ago!',fact:'Dinosaurs lived millions of years ago – birds are their great-great-grandchildren!'},
{id:'frog',t:'reptiles',cls:'amphibian',en:'frog',fr:'la grenouille',es:'la rana',ga:'frog',gaSay:'frog',clue:'It says ribbit!',fact:'Frogs are amphibians – they start life as tadpoles in the water!'},
/* ---------- MINIBEASTS ---------- */
{id:'bee',t:'bugs',cls:'invertebrate',en:'bee',fr:"l'abeille",es:'la abeja',ga:'beach',gaSay:'bakh',clue:'It buzzes and makes honey!',fact:'Bees do a waggle dance to tell their friends where the flowers are!'},
{id:'butterfly',t:'bugs',cls:'invertebrate',en:'butterfly',fr:'le papillon',es:'la mariposa',ga:'féileacán',gaSay:'fay-lyuh-cawn',clue:'Pretty wings – it used to be a caterpillar!',fact:'Butterflies taste with their feet!'},
{id:'ladybird',t:'bugs',cls:'invertebrate',en:'ladybird',fr:'la coccinelle',es:'la mariquita',ga:'bóín Dé',gaSay:'boe-een jay',clue:'A little red beetle with black spots!',fact:'Ladybirds help gardeners by eating the bugs that hurt plants!'},
{id:'snail',t:'bugs',cls:'invertebrate',en:'snail',fr:"l'escargot",es:'el caracol',ga:'seilide',gaSay:'shell-ih-jeh',clue:'Slow and slimy, with a shell!',fact:'Snails come out to play when it rains!'},
{id:'spider',t:'bugs',cls:'invertebrate',en:'spider',fr:"l'araignée",es:'la araña',ga:'damhán alla',gaSay:'dow-awn alla',clue:'Eight legs and spins a web!',fact:"Spiders aren't insects – they have eight legs, not six!"},
{id:'ant',t:'bugs',cls:'invertebrate',en:'ant',fr:'la fourmi',es:'la hormiga',ga:'seangán',gaSay:'shang-awn',clue:'Tiny, and lives in a big team!',fact:'Ants can carry things much heavier than themselves!'},
/* ---------- COLOURS ---------- */
{id:'red',t:'colours',hex:'#E53935',en:'red',fr:'rouge',es:'rojo',ga:'dearg',gaSay:'jarrug',clue:'Like a strawberry!'},
{id:'blue',t:'colours',hex:'#1E88E5',en:'blue',fr:'bleu',es:'azul',ga:'gorm',gaSay:'gurrum',clue:'Like the sky!'},
{id:'green',t:'colours',hex:'#43A047',en:'green',fr:'vert',es:'verde',ga:'glas',gaSay:'gloss',clue:'Like the grass!'},
{id:'yellow',t:'colours',hex:'#FDD835',en:'yellow',fr:'jaune',es:'amarillo',ga:'buí',gaSay:'bwee',clue:'Like the sun!'},
{id:'orange',t:'colours',hex:'#FB8C00',en:'orange',fr:'orange',es:'naranja',ga:'oráiste',gaSay:'or-awsh-teh',clue:'Like an orange!'},
{id:'pink',t:'colours',hex:'#F48FB1',en:'pink',fr:'rose',es:'rosa',ga:'bándearg',gaSay:'bawn-jarrug',clue:'Like a flamingo!'},
{id:'purple',t:'colours',hex:'#8E24AA',en:'purple',fr:'violet',es:'morado',ga:'corcra',gaSay:'curk-ra',clue:'Like grapes!'},
{id:'black',t:'colours',hex:'#212121',en:'black',fr:'noir',es:'negro',ga:'dubh',gaSay:'duv',clue:'Like the night sky!'},
{id:'white',t:'colours',hex:'#FFFFFF',en:'white',fr:'blanc',es:'blanco',ga:'bán',gaSay:'bawn',clue:'Like snow!'},
{id:'brown',t:'colours',hex:'#795548',en:'brown',fr:'marron',es:'marrón',ga:'donn',gaSay:'dun',clue:'Like chocolate!'},
/* ---------- FOOD ---------- */
{id:'apple',t:'food',en:'apple',fr:'la pomme',es:'la manzana',ga:'úll',gaSay:'ool',clue:'A crunchy fruit, red or green!',ord:{en:'an apple',fr:'une pomme',es:'una manzana'}},
{id:'banana',t:'food',en:'banana',fr:'la banane',es:'el plátano',ga:'banana',gaSay:'banana',clue:'Long and yellow – you peel it!',ord:{en:'a banana',fr:'une banane',es:'un plátano'}},
{id:'bread',t:'food',en:'bread',fr:'le pain',es:'el pan',ga:'arán',gaSay:'a-rawn',clue:'You make toast with it!',ord:{en:'some bread',fr:'du pain',es:'pan'}},
{id:'pizza',t:'food',en:'pizza',fr:'la pizza',es:'la pizza',ga:'píotsa',gaSay:'peet-suh',clue:'Round, cheesy and cut into slices!',ord:{en:'a pizza',fr:'une pizza',es:'una pizza'}},
{id:'carrot',t:'food',en:'carrot',fr:'la carotte',es:'la zanahoria',ga:'cairéad',gaSay:'kar-ade',clue:'An orange vegetable that rabbits love!',ord:{en:'a carrot',fr:'une carotte',es:'una zanahoria'}},
{id:'egg',t:'food',en:'egg',fr:"l'œuf",es:'el huevo',ga:'ubh',gaSay:'uv',clue:'Chickens lay them!',ord:{en:'an egg',fr:'un œuf',es:'un huevo'}},
{id:'orangefruit',t:'food',en:'orange',fr:"l'orange",es:'la naranja',ga:'oráiste',gaSay:'or-awsh-tyeh',clue:'A juicy fruit with the same name as its colour!',ord:{en:'an orange',fr:'une orange',es:'una naranja'}},
{id:'strawberry',t:'food',en:'strawberry',fr:'la fraise',es:'la fresa',ga:'sú talún',gaSay:'soo tal-oon',clue:'A red fruit with tiny seeds on the outside!',ord:{en:'a strawberry',fr:'une fraise',es:'una fresa'}},
{id:'sandwich',t:'food',en:'sandwich',fr:'le sandwich',es:'el sándwich',ga:'ceapaire',gaSay:'kyap-ir-eh',clue:'A filling between two slices of bread!',ord:{en:'a sandwich',fr:'un sandwich',es:'un sándwich'}},
{id:'chocolate',t:'food',en:'chocolate',fr:'le chocolat',es:'el chocolate',ga:'seacláid',gaSay:'shock-lawj',clue:'A sweet treat made from cocoa beans!',ord:{en:'some chocolate',fr:'du chocolat',es:'chocolate'}},
{id:'tomato',t:'food',en:'tomato',fr:'la tomate',es:'el tomate',ga:'tráta',gaSay:'traw-tuh',clue:'Red and round, and used to make ketchup!',ord:{en:'a tomato',fr:'une tomate',es:'un tomate'}},
{id:'pear',t:'food',en:'pear',fr:'la poire',es:'la pera',ga:'piorra',gaSay:'pyurr-uh',clue:'A green fruit, thin at the top and round at the bottom!',ord:{en:'a pear',fr:'une poire',es:'una pera'}},
{id:'grapes',t:'food',en:'grapes',fr:'le raisin',es:'las uvas',ga:'fíonchaora',gaSay:'fee-un-khee-ruh',clue:'Small round fruits that grow in bunches!',ord:{en:'some grapes',fr:'du raisin',es:'uvas'}},
{id:'biscuit',t:'food',en:'biscuit',fr:'le biscuit',es:'la galleta',ga:'briosca',gaSay:'brisk-uh',clue:'Crunchy and great dipped in milk!',ord:{en:'a biscuit',fr:'un biscuit',es:'una galleta'}},
{id:'soup',t:'food',en:'soup',fr:'la soupe',es:'la sopa',ga:'anraith',gaSay:'an-rah',clue:'A hot dinner you eat with a spoon!',ord:{en:'some soup',fr:'de la soupe',es:'sopa'}},
{id:'juice',t:'food',en:'juice',fr:'le jus',es:'el zumo',ga:'sú',gaSay:'soo',clue:'A drink squeezed from fruit!',ord:{en:'some juice',fr:'du jus',es:'zumo'}},
{id:'cheese',t:'food',en:'cheese',fr:'le fromage',es:'el queso',ga:'cáis',gaSay:'kawsh',clue:'Mice love it!',ord:{en:'some cheese',fr:'du fromage',es:'queso'}},
{id:'milk',t:'food',en:'milk',fr:'le lait',es:'la leche',ga:'bainne',gaSay:'bon-yeh',clue:'A white drink that comes from cows!',ord:{en:'some milk',fr:'du lait',es:'leche'}},
{id:'water',t:'food',en:'water',fr:"l'eau",es:'el agua',ga:'uisce',gaSay:'ish-keh',clue:'We drink it when we are thirsty!',ord:{en:'some water',fr:"de l'eau",es:'agua'}},
{id:'cake',t:'food',en:'cake',fr:'le gâteau',es:'el pastel',ga:'cáca',gaSay:'kaw-ka',clue:'Yummy at birthday parties!',ord:{en:'a cake',fr:'un gâteau',es:'un pastel'}},
{id:'ice-cream',t:'food',en:'ice cream',fr:'la glace',es:'el helado',ga:'uachtar reoite',gaSay:'ook-tar roe-tcheh',clue:'Cold and sweet – lick it fast!',ord:{en:'an ice cream',fr:'une glace',es:'un helado'}},
{id:'croissant',t:'food',en:'croissant',fr:'le croissant',es:'el cruasán',ga:'croissant',gaSay:'kwa-son',clue:'A buttery pastry from France!',ord:{en:'a croissant',fr:'un croissant',es:'un cruasán'}},
/* ---------- FAMILY ---------- */
{id:'mum',t:'family',en:'mum',fr:'maman',es:'mamá',ga:'mamaí',gaSay:'mom-ee',clue:'She looks after you!'},
{id:'dad',t:'family',en:'dad',fr:'papa',es:'papá',ga:'daidí',gaSay:'dad-ee',clue:'He looks after you!'},
{id:'baby-brother',t:'family',en:'baby brother',fr:'le petit frère',es:'el hermanito',ga:'deartháir beag',gaSay:'dra-hore byug',clue:"That's Aidan!"},
{id:'sister',t:'family',en:'sister',fr:'la sœur',es:'la hermana',ga:'deirfiúr',gaSay:'dreh-foor',clue:"That's you – Aidan's big sister!"},
{id:'grandma',t:'family',en:'grandma',fr:'mamie',es:'la abuela',ga:'mamó',gaSay:'mam-oh',clue:"Mum or Dad's mum!"},
{id:'grandad',t:'family',en:'grandad',fr:'papi',es:'el abuelo',ga:'daideo',gaSay:'dad-yo',clue:"Mum or Dad's dad!"},
/* ---------- HELLO & MANNERS ---------- */
{id:'hello',t:'hello',en:'hello',fr:'bonjour',es:'hola',ga:'Dia duit',gaSay:'dee-uh gwitch',clue:'What you say when you meet someone!'},
{id:'goodbye',t:'hello',en:'goodbye',fr:'au revoir',es:'adiós',ga:'slán',gaSay:'slawn',clue:'What you say when you leave!'},
{id:'please',t:'hello',en:'please',fr:"s'il vous plaît",es:'por favor',ga:'le do thoil',gaSay:'leh duh hull',clue:'The magic word when you ask for something!'},
{id:'thank-you',t:'hello',en:'thank you',fr:'merci',es:'gracias',ga:'go raibh maith agat',gaSay:'guh rev mah ugut',clue:'What you say when someone helps you!'},
{id:'yes',t:'hello',en:'yes',fr:'oui',es:'sí',ga:'sea',gaSay:'sha',clue:'Nod your head!',fact:'Irish has no single word for yes – "sea" works for lots of answers!'},
{id:'no',t:'hello',en:'no',fr:'non',es:'no',ga:'ní hea',gaSay:'nee ha',clue:'Shake your head!'},
/* ---------- STAGE ACTIONS ---------- */
{id:'clap',t:'actions',en:'clap',fr:'tape des mains',es:'aplaude',ga:'buail bos',gaSay:'bwil buss',clue:'Clap your hands!'},
{id:'jump',t:'actions',en:'jump',fr:'saute',es:'salta',ga:'léim',gaSay:'laym',clue:'Jump up high!'},
{id:'spin',t:'actions',en:'spin',fr:'tourne',es:'gira',ga:'cas thart',gaSay:'koss hart',clue:'Turn around!'},
{id:'sing',t:'actions',en:'sing',fr:'chante',es:'canta',ga:'can',gaSay:'kawn',clue:'La la la!'},
{id:'wave',t:'actions',en:'wave',fr:'fais coucou',es:'saluda',ga:'croith do lámh',gaSay:'kroh duh lawv',clue:'Wave hello!'},
{id:'dance',t:'actions',en:'dance',fr:'danse',es:'baila',ga:'damhsaigh',gaSay:'dow-see',clue:'Boogie!'},
/* ---------- NURSERY ---------- */
{id:'food',t:'nursery',en:'food',fr:'la nourriture',es:'la comida',ga:'bia',gaSay:'bee-uh',clue:'Yummy food in a bowl!'},
{id:'bottle',t:'nursery',en:'bottle',fr:'le biberon',es:'el biberón',ga:'buidéal',gaSay:'bwid-yale',clue:'Milk for babies!'},
{id:'teddy',t:'nursery',en:'teddy',fr:'le nounours',es:'el osito',ga:'teidí',gaSay:'teddy',clue:'A cuddly toy!'},
{id:'bath',t:'nursery',en:'bath',fr:'le bain',es:'el baño',ga:'folcadh',gaSay:'full-ka',clue:'Splish splash!'},
{id:'sock',t:'nursery',en:'sock',fr:'la chaussette',es:'el calcetín',ga:'stoca',gaSay:'stucka',clue:'It goes on your foot!'}
];
const WORD={};W.forEach(w=>WORD[w.id]=w);

/* ---------- NUMBERS 1–50 ---------- */
const NUM={
 en:['','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],
 enT:{20:'twenty',30:'thirty',40:'forty',50:'fifty'},
 fr:['','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize','dix-sept','dix-huit','dix-neuf'],
 frT:{20:'vingt',30:'trente',40:'quarante',50:'cinquante'},
 es:['','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce','trece','catorce','quince','dieciséis','diecisiete','dieciocho','diecinueve','veinte','veintiuno','veintidós','veintitrés','veinticuatro','veinticinco','veintiséis','veintisiete','veintiocho','veintinueve'],
 esT:{30:'treinta',40:'cuarenta',50:'cincuenta'},
 ga:['','a haon','a dó','a trí','a ceathair','a cúig','a sé','a seacht','a hocht','a naoi','a deich'],
 gaS:['','uh hane','uh doe','uh tree','uh kya-her','uh koo-ig','uh shay','uh shakht','uh hukt','uh nee','uh jeh'],
 gaT:{20:['fiche','fih-ha'],30:['tríocha','tree-uh-ha'],40:['daichead','dah-hed'],50:['caoga','kway-ga']}
};
function numItem(n){
 const it={id:'num-'+n,n,isNum:true};
 const t=Math.floor(n/10)*10,u=n%10;
 // English
 it.en=n<20?NUM.en[n]:NUM.enT[t]+(u?'-'+NUM.en[u]:'');
 // French
 it.fr=n<20?NUM.fr[n]:NUM.frT[t]+(u===1?' et un':u?'-'+NUM.fr[u]:'');
 // Spanish
 it.es=n<30?NUM.es[n]:NUM.esT[t]+(u?' y '+NUM.es[u]:'');
 // Irish
 if(n<=10){it.ga=NUM.ga[n];it.gaSay=NUM.gaS[n]}
 else if(n<20){const dh=(u===2)?'dhéag':'déag';it.ga=NUM.ga[u]+' '+dh;it.gaSay=NUM.gaS[u]+' '+(u===2?'yayg':'jayg')}
 else{it.ga=NUM.gaT[t][0]+(u?' '+NUM.ga[u]:'');it.gaSay=NUM.gaT[t][1]+(u?' '+NUM.gaS[u]:'');if(u)it.gaParts=['num-'+t,'num-'+u]}
 it.clue=`It's the number ${n}!`;
 return it}

/* ---------- TOPICS (lessons) ---------- */
const TOPICS=[
 {id:'hello',t:'Hello & manners',e:'hello',intro:"Let's learn how to say hello and goodbye, and the magic words please and thank you!"},
 {id:'colours',t:'Colours',e:'palette',intro:"Let's learn the colours of the rainbow and more!"},
 {id:'num1',t:'Numbers 1–10',e:'num',nums:[1,10],intro:"Let's count from one to ten!"},
 {id:'num2',t:'Numbers 11–20',e:'num',nums:[11,20],intro:"Now the bigger numbers, from eleven to twenty!"},
 {id:'num3',t:'Numbers 21–50',e:'num',nums:[21,50],intro:"Big numbers! Twenty, thirty, forty, fifty – and the numbers in between. They're made by joining two number words together!"},
 {id:'family',t:'My family',e:'baby-brother',intro:"Let's learn the words for your family – including your baby brother Aidan!"},
 {id:'food',t:'Food & drink',e:'croissant',intro:"Let's learn some yummy food words – you'll need them in the Café!"},
 {id:'home',t:'Mammals at home',e:'cat',intro:"These mammals live on farms and in our homes. Mammals have fur or hair and feed their babies milk."},
 {id:'wild',t:'Wild mammals',e:'lion',intro:"These mammals live in the wild – in jungles, on the savanna and even in the sea!"},
 {id:'birds',t:'Birds',e:'owl',intro:"Birds have feathers and wings, and they hatch from eggs. Not all birds can fly!"},
 {id:'sea',t:'Under the sea',e:'tropical-fish',intro:"Fish live in water and breathe with gills. Some other sea creatures, like the octopus and crab, aren't fish at all!"},
 {id:'reptiles',t:'Reptiles & amphibians',e:'turtle',intro:"Reptiles have dry, scaly skin. Amphibians, like frogs, start life in water!"},
 {id:'bugs',t:'Minibeasts',e:'butterfly',intro:"Minibeasts are tiny creatures with no backbone, like bees, snails and spiders!"},
 {id:'actions',t:'Stage moves',e:'dance',intro:"Action words for the Big Stage – clap, jump, spin, sing, wave and dance!"}
];
const TOPIC={};TOPICS.forEach(t=>TOPIC[t.id]=t);
const ANIMAL_TOPICS=['home','wild','birds','sea','reptiles','bugs'];
function topicItems(tid){const t=TOPIC[tid];if(t.nums){const out=[];if(tid==='num3'){[20,21,22,25,30,33,40,44,50].forEach(n=>out.push(numItem(n)))}else for(let n=t.nums[0];n<=t.nums[1];n++)out.push(numItem(n));return out}return W.filter(w=>w.t===tid)}

/* ---------- AWARDS ---------- */
const AWARDS=[
 {id:'first',e:'🌟',t:'First Star',d:'Your very first star'},
 {id:'s25',e:'⭐',t:'Star Collector',d:'25 stars'},
 {id:'s100',e:'💫',t:'Super Star',d:'100 stars'},
 {id:'s250',e:'🌠',t:'Shooting Star',d:'250 stars'},
 {id:'s500',e:'🏆',t:'Superstar Traveller',d:'500 stars'},
 {id:'lesson1',e:'🎒',t:'First Lesson',d:'Finished your first lesson'},
 {id:'w25',e:'📗',t:'Word Collector',d:'Learned 25 words'},
 {id:'w75',e:'📚',t:'Word Wizard',d:'Learned 75 words'},
 {id:'w150',e:'🧙',t:'Word Champion',d:'Learned 150 words'},
 {id:'fr10',e:'🇫🇷',t:'French Superstar',d:'10 French answers'},
 {id:'es10',e:'🇪🇸',t:'Spanish Superstar',d:'10 Spanish answers'},
 {id:'ga10',e:'🇮🇪',t:'Irish Superstar',d:'10 Irish answers'},
 {id:'en10',e:'🇬🇧',t:'Reading Star',d:'10 English answers'},
 {id:'world',e:'🌍',t:'World Traveller',d:'Played in French, Spanish and Irish'},
 {id:'animal',e:'🦁',t:'Animal Expert',d:'Finished a safari in every animal group'},
 {id:'scientist',e:'🔬',t:'Little Scientist',d:'Sorted animals into their groups'},
 {id:'rainbow',e:'🌈',t:'Rainbow Brain',d:'20 colours right'},
 {id:'count',e:'🔢',t:'Counting Champion',d:'20 number answers right'},
 {id:'fifty',e:'5️⃣',t:'Fifty Hero',d:'Bounce Park with numbers up to 50'},
 {id:'speller',e:'🔤',t:'Super Speller',d:'Finished a Word Builder round'},
 {id:'memory',e:'🃏',t:'Memory Master',d:'Finished a Memory Match'},
 {id:'cafe',e:'☕',t:'Café Star',d:'Served every customer in the Café'},
 {id:'stage',e:'🎭',t:'Showstopper',d:'Finished a show on the Big Stage'},
 {id:'artist',e:'🎨',t:'Little Artist',d:'Saved your first drawing'},
 {id:'gallery',e:'🖼️',t:'Gallery Star',d:'Saved 5 drawings'},
 {id:'sister',e:'💛',t:'Super Big Sister',d:'Looked after Aidan'},
 {id:'lullaby',e:'🌙',t:'Lullaby Hero',d:'Put Aidan to bed 3 times'},
 {id:'bounce',e:'🤸',t:'Bounce Boss',d:'Finished a Bounce Park round'},
 {id:'perfect',e:'🎯',t:'Bouncing Brilliant',d:'Bounce Park with no misses'},
 {id:'maths',e:'🧮',t:'Maths Whizz',d:'Finished a maths test'},
 {id:'mathsfull',e:'💯',t:'Full Marks!',d:'10 out of 10 in a maths test'},
 {id:'mathsall',e:'🎓',t:'Maths Champion',d:'7 or more in every maths test'},
 {id:'flags',e:'🏳️',t:'Flag Spotter',d:'Finished a flag quiz'},
 {id:'flagexpert',e:'🚩',t:'Flag Expert',d:'8 or more on the Hard flag quiz'},
 {id:'explorer',e:'🧭',t:'World Explorer',d:'Played a flag quiz for every continent'},
 {id:'nohint',e:'🦸',t:'No Hints Needed',d:'A whole game without a hint'},
 {id:'days3',e:'📅',t:'Keep It Up!',d:'Played on 3 different days'},
 {id:'days10',e:'🗓️',t:'Super Learner',d:'Played on 10 different days'}
];

/* ---------- BUDDIES ---------- */
const BUDDIES=[{id:'fox',img:'fox'},{id:'penguin',img:'penguin'},{id:'cat',img:'cat'},{id:'rabbit',img:'rabbit'},{id:'unicorn',img:'b-unicorn'},{id:'panda',img:'b-panda'},{id:'koala',img:'b-koala'},{id:'dog',img:'dog'}];

/* ---------- YOUR ART ----------
   Pictures you've added to art/. When you upload a new one (for example
   art/words/dog.png), add it here so it shows straight away. */
const ART_FILES=["art/aidan-happy.png","art/bg-room.jpg","art/bg-shop.jpg","art/bg-daily.jpg","art/outfit-champion.png","art/outfit-goldqueen.png","art/outfit-goldstar.png","art/outfit-santa.png","art/outfit-jumper.png","art/outfit-snowqueen.png","art/outfit-christmasday.png","art/bg-lapland.jpg","art/outfit-explorer.png","art/outfit-astronaut.png","art/outfit-stage.png","art/outfit-pirate.png","art/outfit-chef.png","art/outfit-winter.png","art/outfit-pyjamas.png","art/outfit-superhero.png","art/outfit-rainbow.png",
 "art/aidan-sleep.png",
 "art/aidan.png",
 "art/buddy-cat.png",
 "art/buddy-dog.png",
 "art/buddy-fox.png",
 "art/buddy-koala.png",
 "art/buddy-panda.png",
 "art/buddy-penguin.png",
 "art/buddy-rabbit.png",
 "art/buddy-unicorn.png",
 "art/caoimhe-cheer.png",
 "art/caoimhe.png",
 "art/words/baby-brother.png",
 "art/words/sister.png"];

/* ---------- MUSIC (edit freely) ----------
   Files in music/. They play quietly on shuffle, one after another, all
   through the game. To add a song: upload music/my-song.mp3 and add
   'my-song' to this list. Keep songs calm and under ~1 MB each. */
const MUSIC=['track-01','track-02','track-03','track-04','track-05','track-06','track-07','track-08','track-09','track-10','track-11'];

/* ---------- IRISH CLIPS ----------
   Real Irish recordings in audio/ga/ (e.g. audio/ga/dog.mp3). List each
   file name here (without .mp3) so the game knows to use it; anything
   not listed uses the phone's voice with the spelled-for-sound hint. */
const GA_CLIPS=[];

/* ---------- CREDITS (edit freely) ---------- */
const CREDITS=[
 'Made for Caoimhe by Sam',
 '3D pictures: Microsoft Fluent Emoji (MIT licence)',
 'Music: “Happy Background Music” by MrSnooze',
 'Sound effects: made in code for this game',
 'Flags: flag-icons by Panayiotis Lipiridis (MIT licence)',
 'Globe: Natural Earth map data (public domain) drawn with d3-geo by Mike Bostock (ISC licence)',
 'Font: Andika by SIL International (Open Font Licence)'
];

/* ---------- FLAG QUIZ ---------- t: 1 easy, 2 medium, 3 hard · lang: a language she's learning */
const CONTINENTS={europe:{t:'Europe',e:'🏰'},namerica:{t:'North America',e:'🗽'},samerica:{t:'South America',e:'🦙'},asia:{t:'Asia',e:'🏯'},africa:{t:'Africa',e:'🦒'},oceania:{t:'Oceania',e:'🦘'}};
const COUNTRIES=[
 {c:'gb',n:'United Kingdom',cap:'London',ct:'europe',t:1,lang:'en'},
 {c:'gb-eng',n:'England',cap:'London',ct:'europe',t:1,lang:'en',fact:'England is where you live – it has a red cross on a white flag!'},
 {c:'gb-sct',n:'Scotland',cap:'Edinburgh',ct:'europe',t:2,lang:'en'},
 {c:'gb-wls',n:'Wales',cap:'Cardiff',ct:'europe',t:1,lang:'en',fact:'The Welsh flag has a red dragon on it!'},
 {c:'ie',n:'Ireland',cap:'Dublin',ct:'europe',t:1,lang:'ga',fact:'People in Ireland speak English and Irish – like your name, Caoimhe!'},
 {c:'fr',n:'France',cap:'Paris',ct:'europe',t:1,lang:'fr',fact:'France is home to the Eiffel Tower!'},
 {c:'es',n:'Spain',cap:'Madrid',ct:'europe',t:1,lang:'es'},
 {c:'it',n:'Italy',cap:'Rome',ct:'europe',t:1,fact:'Pizza and pasta come from Italy!'},
 {c:'de',n:'Germany',cap:'Berlin',ct:'europe',t:1},
 {c:'pt',n:'Portugal',cap:'Lisbon',ct:'europe',t:2},
 {c:'nl',n:'Netherlands',cap:'Amsterdam',ct:'europe',t:2,fact:'The Netherlands has lots of windmills and bikes!'},
 {c:'be',n:'Belgium',cap:'Brussels',ct:'europe',t:2,lang:'fr'},
 {c:'ch',n:'Switzerland',cap:'Bern',ct:'europe',t:2,lang:'fr',fact:'Switzerland has a square flag!'},
 {c:'gr',n:'Greece',cap:'Athens',ct:'europe',t:2},
 {c:'se',n:'Sweden',cap:'Stockholm',ct:'europe',t:2},
 {c:'no',n:'Norway',cap:'Oslo',ct:'europe',t:2},
 {c:'dk',n:'Denmark',cap:'Copenhagen',ct:'europe',t:2,fact:'Lego was invented in Denmark!'},
 {c:'pl',n:'Poland',cap:'Warsaw',ct:'europe',t:2},
 {c:'ua',n:'Ukraine',cap:'Kyiv',ct:'europe',t:2},
 {c:'at',n:'Austria',cap:'Vienna',ct:'europe',t:3},
 {c:'fi',n:'Finland',cap:'Helsinki',ct:'europe',t:3},
 {c:'is',n:'Iceland',cap:'Reykjavík',ct:'europe',t:3},
 {c:'ro',n:'Romania',cap:'Bucharest',ct:'europe',t:3},
 {c:'hr',n:'Croatia',cap:'Zagreb',ct:'europe',t:3},
 {c:'lu',n:'Luxembourg',cap:'Luxembourg',ct:'europe',t:3,lang:'fr'},
 {c:'mc',n:'Monaco',cap:'Monaco',ct:'europe',t:3,lang:'fr'},
 {c:'cz',n:'Czechia',cap:'Prague',ct:'europe',t:3},
 {c:'hu',n:'Hungary',cap:'Budapest',ct:'europe',t:3},
 {c:'us',n:'United States',cap:'Washington, D.C.',ct:'namerica',t:1,lang:'en',fact:'The USA flag has 50 stars – one for each state!'},
 {c:'ca',n:'Canada',cap:'Ottawa',ct:'namerica',t:1,lang:'fr',fact:'Canada has a maple leaf on its flag, and people there speak English and French!'},
 {c:'mx',n:'Mexico',cap:'Mexico City',ct:'namerica',t:1,lang:'es'},
 {c:'br',n:'Brazil',cap:'Brasília',ct:'samerica',t:1,fact:'Brazil has the biggest rainforest in the world – the Amazon!'},
 {c:'ar',n:'Argentina',cap:'Buenos Aires',ct:'samerica',t:2,lang:'es'},
 {c:'pe',n:'Peru',cap:'Lima',ct:'samerica',t:2,lang:'es'},
 {c:'jm',n:'Jamaica',cap:'Kingston',ct:'namerica',t:2,lang:'en'},
 {c:'cl',n:'Chile',cap:'Santiago',ct:'samerica',t:3,lang:'es'},
 {c:'co',n:'Colombia',cap:'Bogotá',ct:'samerica',t:3,lang:'es'},
 {c:'cu',n:'Cuba',cap:'Havana',ct:'namerica',t:3,lang:'es'},
 {c:'cr',n:'Costa Rica',cap:'San José',ct:'namerica',t:3,lang:'es',fact:'Costa Rica is full of rainforests, sloths and noisy howler monkeys!'},
 {c:'pa',n:'Panama',cap:'Panama City',ct:'namerica',t:3,lang:'es',fact:'Ships use the Panama Canal as a shortcut between two oceans!'},
 {c:'bs',n:'The Bahamas',cap:'Nassau',ct:'namerica',t:3,lang:'en',fact:'The Bahamas has about 700 islands, and some beaches have pink sand!'},
 {c:'gt',n:'Guatemala',cap:'Guatemala City',ct:'namerica',t:3,lang:'es'},
 {c:'ve',n:'Venezuela',cap:'Caracas',ct:'samerica',t:3,lang:'es',fact:'Venezuela has the tallest waterfall in the world, Angel Falls!'},
 {c:'ec',n:'Ecuador',cap:'Quito',ct:'samerica',t:3,lang:'es',fact:'Giant tortoises live on Ecuador\'s Galápagos Islands!'},
 {c:'uy',n:'Uruguay',cap:'Montevideo',ct:'samerica',t:3,lang:'es'},
 {c:'bo',n:'Bolivia',cap:'Sucre',ct:'samerica',t:3,lang:'es',fact:'Bolivia has a huge salt flat that looks like a giant mirror when it rains!'},
 {c:'py',n:'Paraguay',cap:'Asunción',ct:'samerica',t:3,lang:'es'},
 {c:'vu',n:'Vanuatu',cap:'Port Vila',ct:'oceania',t:3,lang:'en',fact:'Vanuatu has a post office under the sea!'},
 {c:'sb',n:'Solomon Islands',cap:'Honiara',ct:'oceania',t:3,lang:'en'},
 {c:'ws',n:'Samoa',cap:'Apia',ct:'oceania',t:3,lang:'en'},
 {c:'to',n:'Tonga',cap:'Nukuʻalofa',ct:'oceania',t:3,lang:'en',fact:'Humpback whales visit Tonga to have their babies!'},
 {c:'jp',n:'Japan',cap:'Tokyo',ct:'asia',t:1,fact:'Japan’s flag is a red sun!'},
 {c:'cn',n:'China',cap:'Beijing',ct:'asia',t:1,fact:'China has the Great Wall – it’s super long!'},
 {c:'in',n:'India',cap:'New Delhi',ct:'asia',t:1},
 {c:'kr',n:'South Korea',cap:'Seoul',ct:'asia',t:2,fact:'K-pop comes from South Korea!'},
 {c:'th',n:'Thailand',cap:'Bangkok',ct:'asia',t:2},
 {c:'tr',n:'Türkiye',cap:'Ankara',ct:'asia',t:2},
 {c:'vn',n:'Vietnam',cap:'Hanoi',ct:'asia',t:3},
 {c:'id',n:'Indonesia',cap:'Jakarta',ct:'asia',t:3},
 {c:'ph',n:'Philippines',cap:'Manila',ct:'asia',t:3},
 {c:'pk',n:'Pakistan',cap:'Islamabad',ct:'asia',t:3},
 {c:'np',n:'Nepal',cap:'Kathmandu',ct:'asia',t:3,fact:'Nepal’s flag isn’t a rectangle – it’s two triangles!'},
 {c:'sa',n:'Saudi Arabia',cap:'Riyadh',ct:'asia',t:3},
 {c:'eg',n:'Egypt',cap:'Cairo',ct:'africa',t:2,fact:'Egypt has the ancient pyramids!'},
 {c:'za',n:'South Africa',cap:'Pretoria',ct:'africa',t:2,fact:'South Africa has three capital cities!'},
 {c:'ng',n:'Nigeria',cap:'Abuja',ct:'africa',t:2,lang:'en'},
 {c:'ke',n:'Kenya',cap:'Nairobi',ct:'africa',t:2,fact:'You can see lions, zebras and giraffes in Kenya!'},
 {c:'ma',n:'Morocco',cap:'Rabat',ct:'africa',t:3},
 {c:'gh',n:'Ghana',cap:'Accra',ct:'africa',t:3,lang:'en'},
 {c:'et',n:'Ethiopia',cap:'Addis Ababa',ct:'africa',t:3},
 {c:'sn',n:'Senegal',cap:'Dakar',ct:'africa',t:3,lang:'fr'},
 {c:'ci',n:'Ivory Coast',cap:'Yamoussoukro',ct:'africa',t:3,lang:'fr'},
 {c:'td',n:'Chad',cap:'N’Djamena',ct:'africa',t:3,lang:'fr'},
 {c:'cm',n:'Cameroon',cap:'Yaoundé',ct:'africa',t:3,lang:'fr'},
 {c:'tz',n:'Tanzania',cap:'Dodoma',ct:'africa',t:3},
 {c:'au',n:'Australia',cap:'Canberra',ct:'oceania',t:1,lang:'en',fact:'Kangaroos and koalas live in Australia!'},
 {c:'nz',n:'New Zealand',cap:'Wellington',ct:'oceania',t:2,lang:'en'},
 {c:'fj',n:'Fiji',cap:'Suva',ct:'oceania',t:3},
 {c:'pg',n:'Papua New Guinea',cap:'Port Moresby',ct:'oceania',t:3}
];
/* flags that look alike – used as tricky wrong answers on Hard */
const LOOKALIKE=[['td','ro'],['id','mc','pl'],['nl','lu','hr'],['ie','ci','it'],['au','nz'],['no','is','dk','se','fi'],['gb','gb-eng'],['co','ro','ua']];

/* =====================================================================
   ADVENTURE (v2) DATA – English first, UK Year 1
   ===================================================================== */
/* phonics words – every one has a picture in img/<word>.webp */
const PHON={
 cvc:['pan','jet','bag','cap','pot','ten','six','nut','ram','sad','hot','cat','dog','pig','hen','fox','bus','sun','bed','hat','map','pin','van','web','box','bat','bug','log','pen','rat','leg','hut','net','cup','mug','bin','fan'],
 dig:['shark','clock','bath','sing','sleep','food','watch','ship','shell','fish','chick','chips','moon','book','bird','girl','shirt','snow','star','car','corn','fork','tree','bee','sheep','spoon','ring','rock','sock','duck','light','night','chair','boy','cloud','mouth','queen','king','tent','frog','drum','crab','nest','hand','milk','lamp','bell','key'],
 split:['cake','snake','kite','bone']
};
const GRAPHEMES=['igh','sh','ch','th','ck','ee','oo','ai','oa','ar','or','ow','oi','ng','ll','ss','a-e','i-e','o-e','air','ir','ou','oy','ay','qu','nk','ear','ure','tch','dge'];
const RHYMES=[['cat','hat','bat','rat'],['dog','log','frog'],['bug','mug'],['moon','spoon'],['car','star'],['cake','snake'],['goat','boat'],['sock','rock','clock'],['house','mouse'],['bee','tree','key'],['fox','box'],['hen','pen'],['fan','van'],['pin','bin'],['train','rain'],['bell','shell'],['light','kite']];
/* Year 1 common exception ("tricky") words */
const TRICKY=['the','said','was','you','they','are','my','she','he','we','me','be','go','no','so','do','to','of','here','there','where','come','some','one','love','your','says','were','push','pull','put','full','school','friend','house','our'];
/* read the sentence, find the picture */
const SENTENCES=[
 {s:'I can see a big red bus.',a:'bus'},{s:'My friend has a kite.',a:'kite'},{s:'We go on a train.',a:'train'},
 {s:'She said hello to the owl.',a:'owl'},{s:'Here is a pink pig.',a:'pig'},{s:'They were in a boat.',a:'boat'},
 {s:'Do you like my hat?',a:'hat'},{s:'There is a fish in the sea.',a:'fish'},{s:'Come and look at the moon.',a:'moon'},
 {s:'I love my teddy.',a:'teddy'},{s:'The sheep was in the field.',a:'sheep'},{s:'Push the big drum.',a:'drum'},
 {s:'Look at the star!',a:'star'},{s:'Put the cup on the table.',a:'cup'},{s:'One frog can jump.',a:'frog'},
 {s:'The dog has a bone.',a:'bone'},{s:'Where is the key?',a:'key'},{s:'Some rain is coming.',a:'rain'},
 {s:'The cat sat on the mat.',a:'cat'},{s:'A duck is on the pond.',a:'duck'},{s:'The bee is on a flower.',a:'bee'},
 {s:'The snail is very slow.',a:'snail'},{s:'Look at my new sock!',a:'sock'},{s:'Dad can kick the ball.',a:'ball'},
 {s:'The cow said moo.',a:'cow'},{s:'We slept in a tent.',a:'tent'},{s:'A crab is on the sand.',a:'crab'},
 {s:'I have a red apple.',a:'apple'},{s:'The baby is in his bed.',a:'bed'},{s:'I found a shell at the beach.',a:'shell'},
 {s:'Ring the bell!',a:'bell'},{s:'There is a nest in the tree.',a:'nest'},{s:'Can you see the lamp?',a:'lamp'}
];
/* made-up "alien" words, like the Year 1 phonics check */
const ALIENS={
 easy:['vap','tob','zid','jom','fup','kib','yeb','dax','gub','vog','muz','hig','rop','nep','wib','jad','lom','sut'],
 hard:['shom','chab','thip','steb','blorn','zarn','quob','feep','voosh','choop','grint','plok','sharn','theck','koid','yoat','vaip','starp','jigh','droop']
};
/* how many legs (Year 1 science) */
const LEGS={cat:4,dog:4,rabbit:4,horse:4,cow:4,pig:4,sheep:4,goat:4,mouse:4,lion:4,elephant:4,giraffe:4,bear:4,tiger:4,zebra:4,fox:4,
 duck:2,chicken:2,owl:2,penguin:2,parrot:2,swan:2,eagle:2,fish:0,shark:0,snake:0,crocodile:4,turtle:4,lizard:4,frog:4,
 bee:6,butterfly:6,ladybird:6,ant:6,spider:8,snail:0,whale:0,dolphin:0};
/* what animals eat (Year 1 science) */
const DIET={cat:'meat',lion:'meat',tiger:'meat',shark:'meat',owl:'meat',eagle:'meat',crocodile:'meat',snake:'meat',frog:'meat',penguin:'meat',dolphin:'meat',
 rabbit:'plants',horse:'plants',cow:'plants',sheep:'plants',goat:'plants',elephant:'plants',giraffe:'plants',zebra:'plants',
 dog:'both',pig:'both',mouse:'both',monkey:'both',bear:'both',fox:'both',duck:'both',chicken:'both'};
const DIETS={meat:{t:'Meat',e:'🍖',d:'Carnivores eat meat.'},plants:{t:'Plants',e:'🌿',d:'Herbivores eat plants.'},both:{t:'Both',e:'🍖🌿',d:'Omnivores eat meat and plants.'}};
/* UK coins */
const COINS=[{v:1,l:'1p',k:'cu',s:.78},{v:2,l:'2p',k:'cu',s:1},{v:5,l:'5p',k:'ag',s:.72},{v:10,l:'10p',k:'ag',s:.98},{v:20,l:'20p',k:'ag',s:.86,h:1},{v:50,l:'50p',k:'ag',s:1.04,h:1},{v:100,l:'£1',k:'au',s:.95},{v:200,l:'£2',k:'bi',s:1.08}];
const SHOP=['apple','banana','cake','milk','bread','cheese','ice-cream','croissant','teddy','ball'];
const UK=[{c:'gb-eng',n:'England',cap:'London'},{c:'gb-sct',n:'Scotland',cap:'Edinburgh'},{c:'gb-wls',n:'Wales',cap:'Cardiff'},{c:null,n:'Northern Ireland',cap:'Belfast'},{c:'ie',n:'Ireland',cap:'Dublin'}];
/* buddies unlock as she earns stars */
const BUDDY_STARS={fox:0,cat:0,penguin:6,rabbit:12,panda:20,koala:30,dog:42,unicorn:56};
const BADGES=[
 {id:'first',e:'🌟',t:'First Stop',d:'Finished your first stop'},
 {id:'perfect',e:'⭐',t:'Three Stars',d:'Got 3 stars on a stop'},
 {id:'s20',e:'💫',t:'Star Collector',d:'20 stars'},
 {id:'s40',e:'🌠',t:'Super Star',d:'40 stars'},
 {id:'s72',e:'🏆',t:'All the Stars!',d:'Every single star'},
 {id:'p-home',e:'💛',t:'Super Big Sister',d:"All of Aidan's House"},
 {id:'p-farm',e:'🔤',t:'Phonics Champion',d:'All of Phonics Farm'},
 {id:'p-market',e:'🪙',t:'Money Whizz',d:'All of Money Market'},
 {id:'p-bounce',e:'🤸',t:'Bounce Boss',d:'All of the Trampoline Park'},
 {id:'p-safari',e:'🔬',t:'Little Scientist',d:'All of the Safari'},
 {id:'p-stage',e:'🎭',t:'Showstopper',d:'All of the Theatre'},
 {id:'p-harbour',e:'🧭',t:'World Explorer',d:'All of the Harbour'},
 {id:'p-cafe',e:'☕',t:'Café Star',d:'All of the World Café'},
 {id:'p-guess',e:'🔍',t:'Animal Detective',d:'All of Guess My Animal'},
 {id:'st-teddy',e:'🧸',t:'Teddy Finder',d:'Found every ending of The Lost Teddy'},
 {id:'st-passport',e:'🛂',t:'World Traveller',d:'Found every ending of The Magic Passport'},
 {id:'st-show',e:'🎭',t:'Show Stopper',d:'Found every ending of Showtime!'},
 {id:'cafe3',e:'🛂',t:'Three Languages',d:'Served customers in French, Spanish and Irish'},
 {id:'p-treasure',e:'👑',t:'Treasure Finder',d:'All of Treasure Island'},
 {id:'artist',e:'🎨',t:'Little Artist',d:'Saved a drawing'},
 {id:'words10',e:'📗',t:'Word Collector',d:'Collected 10 bonus words'},
 {id:'days3',e:'📅',t:'Keep It Up!',d:'Played on 3 different days'}
];

/* every picture in img/ (loaded on the start screen) */
const IMG_FILES=["santa","candle","bell","sweet","pinata","snowflake","lantern","crown","web","shootingstar","ribbon","letter","lolly","reindeer","xmastree","angel","glowstar","dove","sock2","camel","rocket","sled","jam","hill","lock","pizza","carrot","orangefruit","strawberry","sandwich","chocolate","tomato","pear","grapes","biscuit","soup","juice","pan","jet","bag","cap","pot","ten","six","nut","ram","sad","hot","king","queen","chair","ear","watch","bridge","night","snow","boy","girl","bird","shirt","thumb","mouth","cloud","abc", "ant", "apple", "b-koala", "b-panda", "b-unicorn", "baby-brother", "ball", "balloon", "banana", "bat", "bath", "bear", "bed", "bee", "bell", "bin", "boat", "bone", "book", "bottle", "box", "bread", "bug", "bulb", "bus", "butterfly", "cake", "car", "cards", "cartwheel", "cat", "cheese", "chick", "chicken", "chips", "clap", "clock", "coffee", "coin", "corn", "cow", "crab", "crocodile", "croissant", "cup", "cupcake", "dad", "dance", "dinosaur", "dog", "dolphin", "drum", "duck", "eagle", "egg", "elephant", "fan", "fish", "food", "fork", "fox", "frog", "gift", "giraffe", "globe", "goat", "goodbye", "grandad", "grandma", "hand", "hat", "heart", "hello", "hen", "horse", "house", "hut", "ice-cream", "jump", "key", "kite", "ladybird", "lamp", "learn", "leg", "light", "lion", "lizard", "log", "map", "medal", "microscope", "milk", "monkey", "moon", "mouse", "mug", "mum", "music", "nest", "net", "no", "octopus", "owl", "palette", "parrot", "passport", "pen", "penguin", "pig", "pin", "please", "rabbit", "rain", "rat", "ring", "rock", "shark", "sheep", "shell", "ship", "sing", "sister", "sleep", "snail", "snake", "sock", "sparkles", "spider", "spin", "spoon", "star", "sun", "swan", "teddy", "tent", "thank-you", "theatre", "tiger", "train", "tree", "trophy", "tropical-fish", "turtle", "van", "water", "wave", "web", "whale", "yes", "zebra"];

/* every flag in flags/ (loaded on the start screen) */
const FLAG_FILES=["fi","de","nl","tr","is","il","no","it","ph","se","ua","au","jp","pl","ca","br","in","bo","bs","cr","ec","gt","pa","py","sb","to","uy","ve","vu","ws","ar", "at", "au", "be", "br", "ca", "ch", "ci", "cl", "cm", "cn", "co", "cu", "cz", "de", "dk", "eg", "es", "et", "fi", "fj", "fr", "gb", "gb-eng", "gb-sct", "gb-wls", "gh", "gr", "hr", "hu", "id", "ie", "in", "is", "it", "jm", "jp", "ke", "kr", "lu", "ma", "mc", "mx", "ng", "nl", "no", "np", "nz", "pe", "pg", "ph", "pk", "pl", "pt", "ro", "sa", "se", "sn", "td", "th", "tr", "tz", "ua", "us", "vn", "za"];

/* Trampoline Park sounds, following Read Write Inc. (Set 1 special friends, Set 2 sounds, then trigraphs) */
const TRAMP={
 set1:[['sh','ship'],['sh','shell'],['sh','fish'],['sh','sheep'],['ch','chick'],['ch','chips'],['ch','cheese'],['th','bath'],['th','thumb'],['th','mouth'],['ng','ring'],['ng','king'],['qu','queen'],['ck','duck'],['ck','sock'],['ck','rock'],['ck','clock']],
 set2:[['ay','may I play'],['ee','what can you see'],['igh','fly high'],['ow','blow the snow'],['oo','poo at the zoo'],['oo','look at a book'],['ar','start the car'],['or','shut the door'],['air',"that's not fair"],['ir','whirl and twirl'],['ou','shout it out'],['oy','toy for a boy']],
 set3:[['igh','light'],['igh','night'],['air','chair'],['ear','ear'],['tch','watch'],['dge','bridge'],['ar','car'],['ar','star'],['or','fork'],['or','corn'],['ee','tree'],['ee','bee'],['ir','bird'],['ir','girl'],['ir','shirt'],['ou','cloud'],['ou','mouth'],['oy','boy'],['ow','snow'],['oo','moon']],
 pool1:['sh','ch','th','ng','nk','qu','ck'],
 pool2:['ay','ee','igh','ow','oo','ar','or','air','ir','ou','oy'],
 pool3:['igh','air','ear','ure','tch','dge','ar','or','ee','ir','ou','oy','ow','oo','ay']
};
/* Guess My Animal: what each animal is like (yes/no answers) */
const GUESS_ANIMALS={
 cat:{pet:1,meat:1}, dog:{pet:1,meat:1}, rabbit:{pet:1}, horse:{farm:1,big:1}, cow:{farm:1,big:1}, pig:{farm:1,meat:1}, sheep:{farm:1}, goat:{farm:1},
 mouse:{meat:1}, lion:{big:1,meat:1}, elephant:{big:1}, giraffe:{big:1,spots:1}, bear:{big:1,meat:1}, tiger:{big:1,meat:1,stripes:1}, zebra:{big:1,stripes:1}, fox:{meat:1},
 whale:{sea:1,big:1,meat:1}, dolphin:{sea:1,big:1,meat:1}, shark:{sea:1,big:1,meat:1},
 duck:{fly:1,farm:1,meat:1}, owl:{fly:1,meat:1}, penguin:{meat:1}, parrot:{fly:1,pet:1}, eagle:{fly:1,meat:1},
 snake:{meat:1}, crocodile:{big:1,meat:1}, frog:{meat:1},
 bee:{fly:1,stripes:1}, butterfly:{fly:1}, ladybird:{fly:1,meat:1,spots:1}, snail:{}, spider:{meat:1}
};
const GUESS_QS=[
 {id:'mammal',e:'🐾',q:'Is it a mammal?',t:a=>a.cls==='mammal'},
 {id:'bird',e:'🪶',q:'Is it a bird?',t:a=>a.cls==='bird'},
 {id:'fly',e:'🕊️',q:'Can it fly?',t:a=>!!GUESS_ANIMALS[a.id].fly},
 {id:'legs4',e:'🦵',q:'Does it have 4 legs?',t:a=>LEGS[a.id]===4},
 {id:'big',e:'🐘',q:'Is it bigger than a grown-up?',t:a=>!!GUESS_ANIMALS[a.id].big},
 {id:'farm',e:'🚜',q:'Does it live on a farm?',t:a=>!!GUESS_ANIMALS[a.id].farm},
 {id:'sea',e:'🌊',q:'Does it live in the sea?',t:a=>!!GUESS_ANIMALS[a.id].sea},
 {id:'pet',e:'🏠',q:'Can it be a pet?',t:a=>!!GUESS_ANIMALS[a.id].pet},
 {id:'meat',e:'🍖',q:'Does it eat meat?',t:a=>!!GUESS_ANIMALS[a.id].meat,lv:1},
 {id:'stripes',e:'🦓',q:'Does it have stripes?',t:a=>!!GUESS_ANIMALS[a.id].stripes,lv:1},
 {id:'spots',e:'🐞',q:'Does it have spots?',t:a=>!!GUESS_ANIMALS[a.id].spots,lv:2},
 {id:'legs0',e:'🐍',q:'Does it have no legs?',t:a=>LEGS[a.id]===0,lv:1},
 {id:'reptile',e:'🦎',q:'Is it a reptile?',t:a=>a.cls==='reptile',lv:2},
 {id:'minibeast',e:'🐛',q:'Is it a minibeast?',t:a=>a.cls==='invertebrate',lv:2}
];

/* ---------- STORY CORNER ----------
   Three choose-your-own-adventure stories at Read Write Inc. Green moving into Orange.
   {B} = her buddy's animal name. cast: me (Caoimhe in her outfit), buddy, aidan, aidan-happy, aidan-sleep.
   game: a short game moment before the page's Next button. */
const STORIES=[
{id:'teddy',t:'The Lost Teddy',icon:'teddy',outfit:'explorer',pages:{
 p1:{bg:'nursery',cast:['aidan'],props:['sad'],text:'Aidan is sad. His ted is lost!',next:'p2'},
 p2:{bg:'nursery',cast:['me','buddy','mum'],text:'"Can you help?" said Mummy. Caoimhe and {B} will look for it.',choices:[{t:'Look in the shed',pic:'hut',to:'p3'},{t:'Look in the van',pic:'van',to:'p6'}]},
 p3:{bg:'garden',cast:['me','buddy'],props:['hut','box','lock'],text:'The shed is a mess. In the shed is a big red box. It has a lock.',game:{type:'read',say:'Read the word to open the box!',word:'box',opts:['box','hen','bed']},next:'p4'},
 p4:{bg:'garden',cast:['me','buddy'],props:['box','hen'],text:'Click! In the box is a hen. "Cluck, cluck!" said the hen. The ted is not in the box.',choices:[{t:'Ask the hen',pic:'hen',to:'p5'},{t:'Go to the van',pic:'van',to:'p6'}]},
 p5:{bg:'farm',cast:['me','buddy'],props:['hen','duck','teddy'],text:'The hen ran to the pond. A duck sat on the ted! "Quack!" said the duck.',next:'eA'},
 eA:{bg:'farm',end:'The Duck Pond',cast:['me','aidan-happy'],props:['duck','teddy'],text:'Caoimhe got the ted back. It was wet, but Aidan did not mind. He had a big grin.',sticker:'duck'},
 p6:{bg:'garden',cast:['dad','buddy'],props:['van'],text:'Daddy is in the van. "No ted in the van," said Daddy. But {B} can sniff. Sniff, sniff!',choices:[{t:'Run up the hill with {B}',pic:'hill',to:'p7'},{t:'Look in the bath',pic:'bath',to:'p8'}]},
 p7:{bg:'garden',cast:['me','buddy'],props:['hill','tent','teddy','jam'],text:'{B} ran up the hill to a big tent. The ted was in the tent, next to a pot of jam!',next:'eB'},
 eB:{bg:'garden',end:'The Camp',cast:['me','dad','buddy'],props:['tent','sun'],text:'"Let\'s camp!" said Daddy. They had a picnic in the sun.',sticker:'tent',outfit:'explorer'},
 p8:{bg:'nursery',cast:['me','buddy'],props:['bath','duck'],text:'Splish, splash! The ted is in the bath, with lots of ducks.',game:{type:'count',item:'duck',say:'How many ducks are in the bath?'},next:'eC'},
 eC:{bg:'nursery',end:'Bath Time',cast:['aidan-sleep'],props:['teddy','bath'],text:'Aidan and his ted had a bath. Then Aidan and his ted had a nap.',sticker:'teddy'}}},
{id:'passport',t:'The Magic Passport',icon:'passport',outfit:'astronaut',pages:{
 p1:{bg:'world',cast:['me','buddy'],props:['passport'],text:'Caoimhe has a passport. It is magic! "Tap it and we can go far!" said {B}.',next:'p2'},
 p2:{bg:'world',cast:['me','buddy'],props:['passport'],text:'Where will they go?',choices:[{t:'Go to the hot sand',pic:'sun',to:'p3',game:{type:'globe',target:'africa',say:'Tap Africa on the globe!'}},{t:'Go to the snow',pic:'snow',to:'p6',game:{type:'globe',target:'antarctica',say:'Tap Antarctica on the globe! It is at the bottom.'}}]},
 p3:{bg:'safari',cast:['me','buddy'],props:['camel','sun'],text:'Zoom! They land on hot sand. A camel sits by a tree. "Hop on!" said the camel.',choices:[{t:'Hop on the camel',pic:'camel',to:'p4'},{t:'Swim in the sea',pic:'fish',to:'p5'}]},
 p4:{bg:'market',cast:['me','buddy'],props:['camel','nut'],text:'The camel trots to a big market. Caoimhe can get six nuts.',game:{type:'coins',say:'How much do the nuts cost?'},next:'eA'},
 eA:{bg:'market',end:'The Market',cast:['me','buddy'],props:['nut','camel'],text:'Caoimhe and {B} had the nuts by a tree. Yum!',sticker:'nut'},
 p5:{bg:'sea',cast:['me','buddy'],props:['fish'],text:'Splash! In the sea, a big fish did a flip!',next:'eB'},
 eB:{bg:'sea',end:'The Sea',cast:['me','buddy'],props:['fish','sun'],text:'Caoimhe and {B} swim with the fish in the sun.',sticker:'fish'},
 p6:{bg:'sky',cast:['me','buddy'],props:['snow','penguin'],text:'Brr! The snow is deep. A penguin skids in the snow.',choices:[{t:'Skid with the penguin',pic:'penguin',to:'p7'},{t:'Look up at the stars',pic:'star',to:'p8'}]},
 p7:{bg:'sky',cast:['me','buddy'],props:['sled','penguin'],text:'Whee! Caoimhe and {B} skid down the hill on a sled. The penguin skids next to them.',next:'eC'},
 eC:{bg:'sky',end:'The Snow Hill',cast:['me','buddy'],props:['penguin','snow'],text:'They skid and skid until the sun sets.',sticker:'penguin'},
 p8:{bg:'sky',cast:['me','buddy'],props:['star','rocket'],text:'The stars are bright. A rocket sits on the snow. "Hop in!" said {B}.',game:{type:'count',item:'star',say:'How many stars can you see?'},next:'eD'},
 eD:{bg:'sky',end:'The Moon',cast:['me','buddy'],props:['rocket','moon'],text:'Zoom! Up, up to the moon! Caoimhe hops on the moon with {B}.',sticker:'rocket',outfit:'astronaut'}}},
{id:'show',t:'Showtime!',icon:'theatre',outfit:'stage',pages:{
 p1:{bg:'stage',cast:['me'],props:['sing','dance'],text:'It is the big show tonight! Caoimhe will sing and dance.',next:'p2'},
 p2:{bg:'stage',cast:['buddy'],props:['sad','hat'],text:'But {B} is sad. "I lost my hat for the show!" said {B}.',choices:[{t:'Help {B} look for the hat',pic:'hat',to:'p3'},{t:'Go to the show',pic:'theatre',to:'p5'}]},
 p3:{bg:'stage',cast:['me','buddy'],props:['box','hat'],text:'Caoimhe and {B} look in a big box. In the box are lots of hats!',game:{type:'hats',say:'Find the hat that says hat!',word:'hat',opts:['hat','hot','hut']},next:'p4'},
 p4:{bg:'stage',cast:['buddy'],props:['hat'],text:'{B} got the hat! "Thank you!" said {B}.',choices:[{t:'Sing a song',pic:'sing',to:'eA'},{t:'Go to the show',pic:'theatre',to:'p5'}]},
 eA:{bg:'stage',end:'The Song',cast:['me','buddy','mum','dad'],props:['sing'],text:'Caoimhe and {B} sing a song in hats. Mummy and Daddy clap and clap!',sticker:'sing'},
 p5:{bg:'stage',cast:['me'],props:['star'],text:'The lights are bright! Caoimhe steps into the spotlight.',game:{type:'pattern',say:'Which dance move comes next?',seq:['clap','jump','clap','jump'],ans:'clap',opts:['clap','jump','spin']},choices:[{t:'Put on the star top',pic:'star',to:'eB'},{t:'Ask Aidan to join in',pic:'clap',to:'eC'}]},
 eB:{bg:'stage',end:'The Star',cast:['me'],props:['star'],text:'Caoimhe spins and spins in her star top. She is a star!',sticker:'star',outfit:'stage'},
 eC:{bg:'stage',end:'The Big Finish',cast:['me','aidan-happy','mum','dad'],props:['clap'],text:'Aidan claps and kicks his legs. Mummy and Daddy clap for them both.',sticker:'dance'}}}
];

/* ---------- CAOIMHE'S WARDROBE ---------- */
const OUTFITS=[
 {id:'everyday',t:'Everyday',art:'art/caoimhe.png',how:''},
 {id:'explorer',t:'Explorer',art:'art/outfit-explorer.png',how:'Find the camping ending in The Lost Teddy'},
 {id:'astronaut',t:'Astronaut',art:'art/outfit-astronaut.png',how:'Fly to the moon in The Magic Passport'},
 {id:'stage',t:'Stage star',art:'art/outfit-stage.png',how:'Be a star in Showtime!'},
 {id:'pirate',t:'Pirate',art:'art/outfit-pirate.png',how:'Finish all 3 levels of Treasure Island'},
 {id:'chef',t:'Chef',art:'art/outfit-chef.png',how:'Finish level 3 of the World Café'},
 {id:'winter',t:'Winter coat',art:'art/outfit-winter.png',how:'Find the Arctic on the globe at the Harbour'},
 {id:'pyjamas',t:'Pyjamas',art:'art/outfit-pyjamas.png',how:"Finish all 3 levels of Aidan's House"},
 {id:'superhero',t:'Superhero',art:'art/outfit-superhero.png',how:'Collect 40 stars'},
 {id:'rainbow',t:'Rainbow party dress',art:'art/outfit-rainbow.png',how:'Collect 70 stars'},
 {id:'champion',t:'Gold champion',art:'art/outfit-champion.png',how:'Win 3 gold trophies',gold:3},
 {id:'goldqueen',t:'Golden princess',art:'art/outfit-goldqueen.png',how:'Win 6 gold trophies',gold:6},
 {id:'goldstar',t:'Golden superstar',art:'art/outfit-goldstar.png',how:'Win every gold trophy',gold:'all'},
 {id:'santa',t:"Santa's helper",art:'art/outfit-santa.png',how:'Open 5 doors in Lapland',xmas:5},
 {id:'jumper',t:'Christmas jumper',art:'art/outfit-jumper.png',how:'Open 12 doors in Lapland',xmas:12},
 {id:'snowqueen',t:'Snow princess',art:'art/outfit-snowqueen.png',how:'Open 20 doors in Lapland',xmas:20},
 {id:'christmasday',t:'Christmas Day dress',art:'art/outfit-christmasday.png',how:'Open door 25 in Lapland',xmas:25}
];

/* ---------- LAPLAND ADVENT (1 to 25 December, then it hides until next year) ----------
   One short, simple door a day. c = flag, at = where the globe points (lon, lat),
   g = greeting {t: shown, say: what the voice reads, lang}, o = decoration for the tree. */
const ADVENT=[
 {c:'fi',n:'Finland',at:[26,67],t:'Santa lives in Lapland, in the north of Finland. It is so cold there that it snows all winter!',g:{t:'Hyvää joulua!',lang:'fi'},o:'santa'},
 {c:'de',n:'Germany',t:'Germany has Christmas markets with twinkly lights, gingerbread and wooden toys.',g:{t:'Frohe Weihnachten!',lang:'de'},o:'biscuit'},
 {c:'ie',n:'Ireland',t:'In Ireland, families put a candle in the window on Christmas Eve, to welcome Mary and Joseph.',g:{t:'Nollaig Shona!',say:'Null-ig Hunna',lang:'en'},o:'candle'},
 {n:'Advent',icon:'candle',t:'Advent means "coming". Each Sunday, one more candle is lit on the Advent wreath, until Christmas comes.',o:'bell'},
 {c:'nl',n:'The Netherlands',t:'In the Netherlands, Sinterklaas comes on 5 December. Children leave a shoe out for a treat.',g:{t:'Vrolijk kerstfeest!',lang:'nl'},o:'sweet'},
 {n:'St Nicholas Day',icon:'gift',t:'Today is St Nicholas Day. He was a kind bishop who gave secret presents to children. That is why Santa is sometimes called St Nick!',o:'gift'},
 {c:'is',n:'Iceland',t:'In Iceland, 13 cheeky Yule Lads visit, one each night. Good children find a treat in their shoe!',g:{t:'Gleðileg jól!',lang:'is'},o:'snowflake'},
 {c:'mx',n:'Mexico',t:'In Mexico, children take turns to hit a star-shaped piñata full of sweets.',g:{t:'¡Feliz Navidad!',lang:'es'},o:'pinata'},
 {n:'Hanukkah',icon:'glowstar',t:'This week, Jewish families celebrate Hanukkah, the festival of lights. They light one more candle each night.',g:{t:'Happy Hanukkah!',lang:'en'},o:'glowstar'},
 {c:'no',n:'Norway',t:'In Norway, families leave out a bowl of porridge on Christmas Eve for Nisse, a little Christmas gnome!',g:{t:'God jul!',lang:'nb'},o:'sweet'},
 {c:'it',n:'Italy',t:'In Italy, St Francis made the very first nativity scene, about 800 years ago, with a real ox and donkey!',g:{t:'Buon Natale!',lang:'it'},o:'angel'},
 {c:'ph',n:'The Philippines',t:'In the Philippines, homes are lit up with star-shaped lanterns called parols.',g:{t:'Maligayang Pasko!',lang:'fil'},o:'lantern'},
 {c:'se',n:'Sweden',t:'Today is St Lucia\'s Day. Children dress in white, and one girl wears a crown of candles while everyone sings.',g:{t:'God jul!',lang:'sv'},o:'crown'},
 {c:'ua',n:'Ukraine',t:'In Ukraine, Christmas trees are hung with sparkly spider webs. An old story says a kind spider decorated a poor family\'s tree!',g:{t:'Veseloho Rizdva!',say:'Веселого Різдва!',lang:'uk'},o:'web'},
 {c:'au',n:'Australia',t:'In Australia, Christmas is in summer! Lots of families have a picnic on the beach.',g:{t:'Merry Christmas!',lang:'en'},o:'sun'},
 {c:'jp',n:'Japan',t:'In Japan, lots of families eat a special Christmas cake with strawberries and cream.',g:{t:'Merii Kurisumasu!',say:'メリークリスマス',lang:'ja'},o:'strawberry'},
 {c:'pl',n:'Poland',t:'In Poland, families watch for the first star in the sky before they eat their Christmas Eve dinner.',g:{t:'Wesołych Świąt!',lang:'pl'},o:'shootingstar'},
 {c:'es',n:'Spain',t:'In Spain, the Three Kings bring presents on 6 January, as well as Santa at Christmas!',g:{t:'¡Feliz Navidad!',lang:'es'},o:'ribbon'},
 {c:'ca',n:'Canada',t:'Children in Canada can post a letter to Santa, and Santa writes back!',g:{t:'Joyeux Noël!',lang:'fr'},o:'letter'},
 {c:'br',n:'Brazil',t:'In Brazil, Santa is called Papai Noel. Christmas there is hot and sunny!',g:{t:'Feliz Natal!',lang:'pt'},o:'lolly'},
 {n:'The shortest day',icon:'moon',t:'Today is the shortest day of the year! From tomorrow, the days start to get longer again.',o:'snowflake'},
 {c:'gb',n:'The UK',t:'In the UK, people pull Christmas crackers and wear paper crowns at Christmas dinner.',g:{t:'Merry Christmas!',lang:'en'},o:'sock2'},
 {c:'in',n:'India',t:'In India, some families decorate mango or banana trees with lights for Christmas!',g:{t:'Merry Christmas!',lang:'en'},o:'banana'},
 {c:'fi',n:'Christmas Eve',at:[26,67],t:'Tonight Santa sets off from Lapland with his reindeer! Remember to leave out a carrot for them.',g:{t:'Hyvää joulua!',lang:'fi'},o:'reindeer'},
 {n:'Christmas Day',icon:'xmastree',t:'Happy Christmas! Today we celebrate the birth of baby Jesus in Bethlehem.',g:{t:'Happy Christmas!',lang:'en'},o:'glowstar',top:true,greets:[['fr','Joyeux Noël!'],['es','¡Feliz Navidad!'],['en','Nollaig Shona!','Null-ig Hunna'],['de','Frohe Weihnachten!'],['it','Buon Natale!']]}
];

/* ---------- GOLD LEVELS (level 4: unlocked after finishing levels 1 to 3) ---------- */
/* RWI Orange and early Yellow words with pictures */
PHON.gold=['star','shark','car','fork','corn','horse','bird','girl','shirt','turtle','cloud','mouth','house','boy','coin','chair','rain','train','snail','boat','goat','snow','crown','whale','snake','cake','kite','bone','sweet','spoon','light','night','letter','rocket','spider','teddy'];
/* the ones whose sounds split cleanly (for counting, building and missing sounds) */
PHON.goldSafe=['star','shark','car','fork','corn','bird','girl','shirt','cloud','mouth','boy','coin','chair','rain','train','snail','boat','goat','snow','crown','spoon','light','night','sweet'];
const TRICKY2=['once','could','would','should','who','why','any','many','what','want','water','two','four','eight','walk','talk','because','laughed','their','people'];
const SENTENCES2=[
 {s:'The shark swam fast in the deep sea.',a:'shark'},{s:'A goat ate my coat on the farm.',a:'goat'},{s:'I can see a star shine in the night.',a:'star'},
 {s:'The snail left a trail on the path.',a:'snail'},{s:'We got on the train in the rain.',a:'train'},{s:'The boy found a coin in the sand.',a:'coin'},
 {s:'A bird sat on the branch and sang.',a:'bird'},{s:'Mummy put a crown on my head.',a:'crown'},{s:'The cloud went dark and grey.',a:'cloud'},
 {s:'Can you sit on the big red chair?',a:'chair'},{s:'The whale made a huge splash!',a:'whale'},{s:'Daddy flew my kite up high.',a:'kite'}
];
TRAMP.set4=[['ai','rain'],['ai','snail'],['ai','train'],['oa','boat'],['oa','goat'],['oi','coin'],['ow','crown'],['ee','sweet'],['ar','shark'],['or','horse'],['ur','turtle'],['er','letter'],['a-e','whale'],['a-e','snake'],['i-e','kite'],['o-e','bone'],['ou','house'],['igh','light']];
TRAMP.pool4=['ai','oa','oi','ow','ee','ar','or','ur','er','a-e','i-e','o-e','ou','igh','air','aw'];
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
BADGES.push(
 {id:'g1',e:'🏆',t:'Gold Trophy',d:'Finished a gold level'},
 {id:'g5',e:'🥇',t:'Gold Collector',d:'5 gold trophies'},
 {id:'gall',e:'👑',t:'Golden Champion',d:'Every gold trophy'},
 {id:'shop1',e:'🛍️',t:'First Buy',d:'Bought something in the shop'},
 {id:'shop10',e:'🏠',t:'Cosy Room',d:'10 things in your room'},
 {id:'daily7',e:'📅',t:'Daily Star',d:'7 daily challenges'},
 {id:'week1',e:'🗓️',t:'Super Week',d:'5 daily challenges in one week'}
);

/* ---------- THE SHOP AND CAOIMHE'S ROOM ----------
   p = price in pence · k: w = goes on the wall, f = on the floor · s = size */
const ROOM_ITEMS=[
 {id:'tulip',t:'Tulips',p:5,k:'f',s:9},{id:'puzzle',t:'Jigsaw',p:5,k:'f',s:9},{id:'yoyo',t:'Yo-yo',p:6,k:'f',s:8},{id:'football',t:'Football',p:6,k:'f',s:9},
 {id:'books',t:'Books',p:7,k:'f',s:11},{id:'sunflower',t:'Sunflower',p:8,k:'f',s:11},{id:'cactus',t:'Cactus',p:8,k:'f',s:10},{id:'butterfly',t:'Butterfly',p:9,k:'w',s:9},
 {id:'picture',t:'Painting',p:10,k:'w',s:15},{id:'moon',t:'Moon light',p:11,k:'w',s:11},{id:'mushroom',t:'Toadstool',p:11,k:'f',s:10},{id:'chair',t:'Chair',p:12,k:'f',s:15},
 {id:'dolls',t:'Nesting dolls',p:13,k:'f',s:11},{id:'mclock',t:'Clock',p:14,k:'w',s:12},{id:'mirror',t:'Mirror',p:15,k:'w',s:14},{id:'backpack',t:'School bag',p:16,k:'f',s:12},
 {id:'cherry',t:'Blossom',p:17,k:'w',s:11},{id:'wand',t:'Magic wand',p:19,k:'f',s:11},{id:'ballet',t:'Ballet shoes',p:21,k:'f',s:12},{id:'crystal',t:'Crystal ball',p:23,k:'f',s:11},
 {id:'guitar',t:'Guitar',p:24,k:'f',s:15},{id:'rainbow',t:'Rainbow',p:25,k:'w',s:20},{id:'goldfish',t:'Goldfish',p:26,k:'f',s:12},{id:'skate',t:'Roller skate',p:27,k:'f',s:12},
 {id:'planet',t:'Planet',p:29,k:'w',s:14},{id:'bed',t:'Bed',p:30,k:'f',s:30},{id:'piano',t:'Keyboard',p:32,k:'f',s:20},{id:'hamster',t:'Hamster',p:34,k:'f',s:11},
 {id:'disco',t:'Disco ball',p:35,k:'w',s:13},{id:'scooter',t:'Scooter',p:38,k:'f',s:16},{id:'sofa',t:'Sofa',p:40,k:'f',s:28},{id:'telescope',t:'Telescope',p:42,k:'f',s:16},
 {id:'hedgehog',t:'Hedgehog',p:44,k:'f',s:12},{id:'tv',t:'TV',p:45,k:'f',s:20},{id:'tortoise',t:'Tortoise',p:47,k:'f',s:13},{id:'carousel',t:'Carousel',p:48,k:'f',s:18},
 {id:'tub',t:'Bubble bath',p:50,k:'f',s:24},{id:'bunny',t:'Bunny',p:52,k:'f',s:14},{id:'ufo',t:'Flying saucer',p:55,k:'w',s:16},{id:'tent',t:'Play tent',p:56,k:'f',s:26},
 {id:'flamingo',t:'Flamingo',p:58,k:'f',s:14},{id:'castle',t:'Toy castle',p:60,k:'f',s:22},{id:'otter',t:'Otter',p:62,k:'f',s:14},{id:'kitten',t:'Kitten',p:65,k:'f',s:15},
 {id:'sloth',t:'Sloth',p:70,k:'w',s:15},{id:'puppy',t:'Puppy',p:75,k:'f',s:17},{id:'trex',t:'Dinosaur',p:85,k:'f',s:22},{id:'unicorn',t:'Unicorn',p:100,k:'f',s:22}
];
const PETS=['goldfish','hamster','hedgehog','tortoise','bunny','flamingo','otter','kitten','sloth','puppy','trex','unicorn'];
const HATS=[{id:'bow',t:'Bow',p:10},{id:'shades',t:'Sunglasses',p:12},{id:'cap',t:'Cap',p:15},{id:'sunhat',t:'Sun hat',p:18},{id:'tophat',t:'Top hat',p:20},{id:'grad',t:'Clever cap',p:25},{id:'crown',t:'Crown',p:30}];
/* where each buddy's head is in its picture (x%, top of head y%, head width %, eyes y%) so hats sit right */
const BUDDY_HEAD={fox:[57,11,36,23],cat:[50,13,46,23],penguin:[50,7,52,31],rabbit:[48,26,48,36],panda:[46,9,62,28],koala:[47,12,56,24],dog:[52,9,48,21],unicorn:[55,13,44,29]};
const WEEK_STICKERS=['medal','glowstar','shootingstar','rocket','crown','sparkles','heart','star','trophy','balloon'];
const SHOP_FILES=[...ROOM_ITEMS.map(i=>'r-'+i.id),...HATS.map(h=>'r-'+h.id),'r-toybox','r-shop','r-coin2'];
