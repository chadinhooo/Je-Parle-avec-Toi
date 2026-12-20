/* Mot ajouté par un adulte : deviner tout seul son type (lieu, objet, action…), son genre et la façon de le dire.
   « piscine » → Lieu, la piscine (« Je vais à la piscine ») ; « chez Mamie » → Lieu, chez… ; « Lucas » → prénom ;
   « faire du vélo » → Action. Ce n'est qu'une proposition : l'adulte peut tout changer dans la fiche. */
const GUESS = (() => {
  const N = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const low = (s) => String(s || '').toLowerCase().replace(/[’]/g, "'").replace(/\s+/g, ' ').trim();
  const DICT = { fr: {}, en: {} };
  /* Code : « type façon genre » en français (genre m, f, mp, fp), « type façon [p] » en anglais (p = pluriel) */
  const add = (lang, code, list) => {
    const [k, a, g] = code.split(' '), o = { k };
    if (lang === 'fr') { o.a = a; o.g = (g || 'm')[0]; if (g && g[1] === 'p') o.pl = 1; } else { o.t = a; if (g === 'p') o.pl = 1; }
    list.split(',').forEach((w) => { const key = N(w); if (key && !DICT[lang][key]) DICT[lang][key] = o; });
  };
  /* ---------- Français ---------- */
  add('fr', 'place def f', "boulangerie,pharmacie,mairie,bibliothèque,médiathèque,ludothèque,crèche,garderie,halte-garderie,gare,église,mosquée,synagogue,chapelle,cathédrale,ferme,ferme pédagogique,montagne,forêt,campagne,mer,cour,cour de récré,récré,récréation,classe,cantine,pâtisserie,boucherie,poste,banque,patinoire,fête foraine,ville,salle de sport,salle de jeux,salle des fêtes,laverie,aire de jeux,plaine de jeux,épicerie,boutique,librairie,clinique,caserne,colonie,colo,rivière,cabane,tente,terrasse,cave,véranda,salle à manger,maternelle,école maternelle,fac,université,salle d'attente,douche,maison de retraite,résidence,école de musique,kermesse,station de ski,place,rue,route,prairie,grotte,île,jungle,savane,pizzeria,crêperie,cafétéria,salle,maison de mamie,maison de papi,maison de mes grands-parents,grande récré,mosquée");
  add('fr', 'place def m', "ciné,supermarché,hypermarché,marché,zoo,musée,stade,gymnase,cirque,centre commercial,hôtel,aéroport,bureau,travail,square,terrain de foot,terrain de jeux,manège,bowling,château,village,lac,port,camping,salon,garage,grenier,sous-sol,balcon,couloir,skatepark,karting,parking,centre de loisirs,centre aéré,accueil de loisirs,aquarium,planétarium,théâtre,conservatoire,collège,lycée,parc d'attractions,parc de jeux,potager,bois,champ,désert,cabinet,cabinet médical,club,dojo,centre équestre,poney club,city stade,jardin d'enfants,trampoline park,laser game,cimetière,quartier,immeuble,appartement,jardin public,salon de coiffure,bord de mer");
  add('fr', 'person name f', 'tata,tatie,tati,nounou,mamy,mami,mémé,mémère,mamita,mamoune,maminou,mamou');
  add('fr', 'person name m', 'tonton,papy,pépé,pépère,papou,papinou,père noël,papa noël');
  add('fr', 'person poss m', "oncle,cousin,voisin,ami,meilleur ami,parrain,grand-père,grand frère,petit frère,beau-père,demi-frère,chéri,mari,compagnon,fils,petit-fils,neveu,copain d'école,amoureux");
  add('fr', 'person poss f', "tante,cousine,voisine,amie,meilleure amie,marraine,grand-mère,grande sœur,petite sœur,belle-mère,demi-sœur,famille,chérie,femme,compagne,petite-fille,nièce,amoureuse");
  add('fr', 'person poss mp', 'grands-parents,parents,cousins,amis,copains,enfants,petits-enfants,frères,voisins,frères et sœurs');
  add('fr', 'person poss fp', 'sœurs,cousines,copines,amies');
  add('fr', 'person def m', "maître,prof,professeur,éducateur,éduc,psychologue,psy,kiné,kinésithérapeute,médecin,dentiste,pédiatre,ergothérapeute,ergo,psychomotricien,psychomot,orthophoniste,orthoptiste,ostéopathe,infirmier,aide-soignant,chauffeur,chauffeur de bus,chauffeur de taxi,facteur,policier,gendarme,coiffeur,boulanger,boucher,vendeur,monsieur,homme,enfant,directeur,animateur,moniteur,aesh,avs,atsem,clown,magicien,pharmacien,vétérinaire,véto,pilote,cuisinier,serveur,caissier,papa de lucas,bébé de la voisine");
  add('fr', 'person def f', "infirmière,éducatrice,directrice,animatrice,monitrice,psychomotricienne,coiffeuse,vendeuse,boulangère,madame,dame,baby-sitter,babysitter,maîtresse d'école,caissière,serveuse,cuisinière,pharmacienne,auxiliaire de vie,assistante maternelle,fée,princesse,sorcière,reine");
  add('fr', 'food part m', "beurre,sucre,sel,poivre,ketchup,miel,saucisson,couscous,gratin,hachis parmentier,potage,porridge,thé,café,chocolat chaud,sirop,jus d'orange,jus de pomme,lait chocolaté,fromage blanc,pain de mie,maïs,ananas,raisin,concombre,brocoli,chou,chou-fleur,poireau,potiron,taboulé,poisson pané,jambon,steak haché,pâté,popcorn,pop-corn,chewing-gum,nutella,coca,ice tea,poulet rôti,rôti,thon,saumon,bœuf,porc,veau,agneau,cassoulet,curry,melon,pain perdu,riz au lait,caramel,pain d'épices,muesli,flan,petit déj,cacao,lait d'amande,sirop de grenadine,ketchup,sucre glace,blé,quinoa,tofu,houmous,guacamole,cordon bleu,steak,doliprane,médicament");
  add('fr', 'food part f', "confiture,compote,purée,salade,viande,crème,crème fraîche,chantilly,mousse au chocolat,tarte,tarte aux pommes,quiche,raclette,fondue,semoule,polenta,sauce,sauce tomate,mayonnaise,mayo,moutarde,vinaigrette,limonade,grenadine,eau gazeuse,brioche,pastèque,salade de fruits,ratatouille,paëlla,choucroute,pâte à tartiner,tisane,menthe à l'eau,orangeade,citronnade,barbe à papa,guimauve,blanquette,courgette,aubergine,betterave,citrouille,viande hachée,dinde,soupe de légumes,galette des rois,charcuterie,pâte feuilletée,moussaka,lasagne,vache qui rit");
  add('fr', 'food part mp', 'épinards,haricots,haricots verts,petits pois,légumes,fruits,nuggets,spaghettis,macaronis,raviolis,pois chiches,bonbons,gâteaux,biscuits,cookies,œufs,croissants,chocapics,fruits secs,noix,marshmallows,cornichons,champignons,sushis');
  add('fr', 'food part fp', 'lasagnes,nouilles,crevettes,framboises,myrtilles,cerises,lentilles,tagliatelles,coquillettes,crudités,carottes râpées,mûres,olives,frites maison,chips au fromage,pommes de terre,patates,tomates,saucisses,knackis,fraises tagada,crêpes,gaufres');
  add('fr', 'food ind m', "croissant,pain au chocolat,chocolatine,hot dog,kebab,tacos,sandwich,croque-monsieur,cookie,muffin,donut,beignet,cornet de glace,petit-suisse,avocat,kiwi,abricot,citron,petit pain,pain au lait,nem,éclair,macaron,chausson aux pommes,cupcake,bretzel,burrito,wrap,bagel,hamburger frites,œuf dur,œuf à la coque,verre d'eau,verre de lait,bol de céréales,biberon de lait,dessert,goûter,dîner,déjeuner,petit déjeuner,repas,souper,plat,menu,pique-nique");
  add('fr', 'food ind f', "glace,gaufre,crêpe,madeleine,tartine,baguette,galette,poire,pêche,clémentine,mandarine,prune,mangue,tomate,pomme de terre,patate,saucisse,merguez,sucette,omelette,part de gâteau,crème dessert,boisson,bouteille d'eau,brique de lait,compote à boire,barre de céréales,figue,noix de coco,orange pressée,tranche de jambon,knacki,frite,olive,clementine,fraise tagada,sucrerie,friandise,chips");
  add('fr', 'animal def m', "âne,ours,singe,éléphant,serpent,papillon,escargot,lion,tigre,zèbre,loup,renard,cheval,poney,mouton,canard,dauphin,requin,pingouin,manchot,hibou,moustique,ver de terre,hérisson,écureuil,hamster,cochon d'inde,chaton,chiot,perroquet,crocodile,dinosaure,dino,kangourou,koala,panda,dragon,chameau,dromadaire,hippopotame,rhinocéros,phoque,crabe,poussin,cerf,coq,taureau,poisson rouge,lézard,castor,raton laveur,paon,aigle,corbeau,pigeon,moineau,chevreuil,sanglier,morse,gorille,guépard,léopard,jaguar,bison,yack,lama,alpaga,furet,cygne,flamant rose,pélican,toucan,bourdon,scarabée,criquet,ver,têtard,homard,hippocampe,orque,ours polaire,ours brun,lionceau,veau,agneau,mulet,bouc");
  add('fr', 'animal def f', "chèvre,poule,souris,tortue,girafe,grenouille,abeille,baleine,chouette,coccinelle,fourmi,araignée,mouche,licorne,pieuvre,oie,biche,chauve-souris,brebis,jument,guêpe,sauterelle,chenille,limace,méduse,étoile de mer,autruche,panthère,hyène,loutre,mouette,colombe,taupe,marmotte,belette,puce,libellule,cigale,truite,sardine,raie,otarie,gazelle,antilope,dinde,cane,vache laitière,pintade,perruche,tourterelle,mésange,pie,hirondelle,chatte,chienne,lapine");
  add('fr', 'animal def mp', 'animaux,chats,chiens,dinosaures,oiseaux,poissons');
  add('fr', 'thing poss m', "blouson,gilet,pull,sweat,short,slip,caleçon,maillot de bain,maillot,survêtement,jogging,body,cartable,sac,sac à dos,oreiller,plaid,bracelet,collier,appareil dentaire,appareil auditif,fauteuil roulant,fauteuil,déambulateur,portable,cahier,bavoir,chapeau,foulard,k-way,imperméable,anorak,cardigan,débardeur,polo,jean,legging,doudou lapin,cahier de liaison,classeur,agenda,cache-cou,tour de cou,casque antibruit,lit,chouchou,goûter d'école,sac de piscine,maillot de foot,cadeau d'anniversaire,téléphone portable,smartphone");
  add('fr', 'thing poss f', "veste,robe,jupe,culotte,chemise,chemise de nuit,couche,tétine,écharpe,casquette,montre,brosse à dents,brosse,gourde,trousse,couverture,couette,poupée,peluche,console,manette,poussette,salopette,combinaison,doudoune,cape,ceinture,cravate,robe de chambre,tenue,boîte à goûter,valise,bague,barrette,chambre de bébé,turbulette,gigoteuse,serviette de bain,sacoche,canne,attelle,minerve,carte vitale");
  add('fr', 'thing poss mp', "gants,chaussons,jouets,cheveux,devoirs,legos,lego,playmobils,playmobil,feutres,bijoux,vêtements,habits,lacets,collants,rollers,patins,bouchons d'oreilles,médicaments,cahiers,livres,crayons de couleur,stickers,habits de sport");
  add('fr', 'thing poss fp', "bottes,baskets,sandales,pantoufles,moufles,affaires,dents,billes,boucles d'oreilles,bretelles,lunettes de soleil,tongs,chaussures de sport,cartes pokémon,cartes,barrettes,mains,oreilles");
  add('fr', 'thing def m', "canapé,tapis,miroir,robinet,frigo,frigidaire,four,micro-ondes,lave-vaisselle,aspirateur,ventilateur,radiateur,chauffage,escalier,toboggan,trampoline,bac à sable,piano,tambour,xylophone,train,avion,bus,bateau,camion,tracteur,hélicoptère,métro,tram,tramway,taxi,ordinateur,ordi,ipad,micro,parapluie,savon,shampoing,shampooing,dentifrice,gant de toilette,peigne,sèche-cheveux,papier toilette,pot,bain moussant,bol,verre,couteau,gobelet,biberon,seau,sable,soleil,arbre,nuage,vent,feu,caillou,bâton,coquillage,jeu,jeu de société,dessin animé,film,dessin,ballon de baudruche,skate,skateboard,rideau,store,placard,tiroir,lavabo,évier,interrupteur,chargeur,écran,clavier,robot,train électrique,circuit,château gonflable,cerf-volant,sapin,sapin de noël,bonhomme de neige,arc-en-ciel,ciel,masque,déguisement,maquillage,vernis,parfum,coton,thermomètre,tableau,dictionnaire,dico,jouet,cube,hochet,mobile,tipi,ballon de foot,ballon de basket,vélo d'appartement,ventilo,câble,sèche-linge,lave-linge,bus scolaire,car,camion de pompiers,camion poubelle,téléphone fixe,minuteur,réveil,coussin,matelas,drap,pyjama de noël,cartable rouge,yoyo,frisbee,lego duplo,pot de colle,feu d'artifice,orage,tonnerre,éclair de l'orage,bisou de maman,iphone");
  add('fr', 'thing def f', "table,chaise,porte,fenêtre,lumière,lampe,télécommande,radio,balançoire,baignoire,poubelle,clé,clef,voiture,moto,ambulance,guitare,batterie,flûte,trompette,pâte à modeler,peinture,colle,gomme,règle,feuille,bougie,horloge,fleur,lune,étoile,pluie,neige,nuit,musique,cuillère,cuiller,fourchette,assiette,serviette,éponge,corde à sauter,trottinette,piscine gonflable,épée,baguette magique,couronne,lettre,photo,image,histoire,chanson,comptine,vidéo,bouteille,tasse,casserole,poêle,machine à laver,cafetière,bouilloire,table basse,armoire,étagère,commode,prise,pile,boîte,caisse,poche,enveloppe,sonnette,cloche,toupie,marionnette,dînette,cuisine en bois,maison de poupée,ferme en jouet,voiture télécommandée,switch,playstation,wii,xbox,nintendo,tv,tele,télévision,tablette tactile,loupe,boussole,lampe de poche,veilleuse,chaise haute,table à langer,pataugeoire,tondeuse,perceuse,brouette,pelle,boule de neige,mer de sable,citrouille d'halloween,piñata");
  add('fr', 'thing ind m', "stylo,crayon,feutre,pansement,cadeau,ticket,billet,sticker,autocollant,jeton,mouchoir en papier,bonbon à la menthe,ballon gonflable,cookie de noël,livre de recettes,puzzle en bois");
  add('fr', 'thing ind f', "surprise,gommette,piqûre,prise de sang,pièce,balle,bille,carte postale,médaille");
  add('fr', 'feel - m', "énervé,stressé,timide,gentil,méchant,joli,mouillé,bruyant,fort,doux,dur,lourd,léger,rapide,lent,vide,plein,délicieux,dégoûtant,rigolo,drôle,bizarre,fier,seul,perdu,jaloux,déçu,gêné,frustré,ennuyé,impatient,excité,agité,grognon,chatouilleux,enrhumé,heureux,joyeux,amoureux,curieux,nerveux,peureux,courageux,sage,vilain,gros,mince,long,court,haut,bas,neuf,vieux,nouveau,jeune,poli,malin,intelligent,tranquille,prêt,occupé,pressé,mal à l'aise,épuisé,endormi,réveillé,affamé,assoiffé,blessé,guéri,rassuré,soulagé,apaisé,détendu,de bonne humeur,de mauvaise humeur,débordé,submergé,dégoûté,choqué,vexé,fâché,embêté,mignon,chaud bouillant,glacé,tiède,piquant,salé,sucré,amer,acide,croustillant,mou,collant,gluant,énorme,minuscule,lourd,cher,gratuit,triste à pleurer,coincé,bloqué,stressée,inquiète,ravi,motivé,concentré,distrait,content de moi,fier de moi");
  const COL_FR = 'gris,beige,turquoise,doré,argenté,kaki,bordeaux,fuchsia,or,argent,multicolore,arc-en-ciel,bleu ciel,bleu marine,vert pomme,vert foncé,bleu foncé,bleu clair,rose pâle';
  add('fr', 'feel - m', COL_FR);
  /* ---------- Anglais ---------- */
  add('en', 'place the', "library,zoo,museum,gym,playground,farm,mall,store,supermarket,grocery store,bakery,pharmacy,drugstore,post office,bank,station,train station,bus stop,airport,hotel,lake,river,forest,woods,mountains,countryside,city,backyard,living room,doctor's,doctor's office,dentist,dentist's,hairdresser's,barber,barber's,theater,theatre,circus,fair,funfair,swimming pool,ice rink,bowling alley,trampoline park,aquarium,cafe,café,pizzeria,office,clinic,playroom,dining room,garage,attic,basement,porch,balcony,hallway,stairs,elevator,shopping center,shopping centre,toy store,toy shop,pet store,pet shop,bookstore,ice cream shop,diner,bathtub,shower,sandbox,sandpit,campsite,stadium,arcade,water park,theme park,amusement park,splash pad,skate park,soft play,party,birthday party,sea,ocean,countryside,garden center,butcher's,baker's,laundromat,launderette,parking lot,car park,vet,vet's");
  add('en', 'place none', "grandma's,grandpa's,nana's,granny's,school,church,home,bed,work,camp,kindergarten,preschool,daycare,nursery,college,therapy,speech therapy,occupational therapy,swim class,swimming lessons,dance class,karate,music class,town,downtown,outside,upstairs,downstairs,lunch,breakfast,dinner,recess");
  add('en', 'place my', "room,bedroom,house,friend's house,dad's house,mom's house,mum's house,classroom");
  add('en', 'person name', 'mommy,mama,momma,mummy,daddy,dada,papa,nana,granny,gran,grammy,gramma,grampa,gramps,pop,pops,poppa,auntie,santa,santa claus,father christmas,nanna,nonna,nonno,abuela,abuelo,grandad,grandma,grandpa');
  add('en', 'person my', "aunt,uncle,cousin,friend,best friend,grandmother,grandfather,family,neighbor,neighbour,babysitter,nanny,therapist,speech therapist,ot,carer,caregiver,aide,husband,wife,son,daughter,boyfriend,girlfriend,partner,granddaughter,grandson,godmother,godfather,stepmom,stepdad,stepmum,big brother,little brother,big sister,little sister,mom and dad,mum and dad,class,teacher's aide,ta,para,parapro");
  add('en', 'person my p', 'grandparents,parents,kids,children,grandchildren,friends,cousins,brothers,sisters,classmates,neighbors,neighbours');
  add('en', 'person the', "nurse,bus driver,driver,mailman,mail carrier,postman,police officer,policeman,policewoman,firefighter,fireman,man,woman,lady,clown,principal,coach,lifeguard,librarian,cashier,waiter,waitress,chef,cook,pilot,farmer,vet,doctor,dentist,pediatrician,paediatrician,magician,princess,prince,king,queen,fairy,witch,superhero,pharmacist,hairdresser,barber,mechanic,plumber,builder,lunch lady,crossing guard,janitor,caretaker");
  add('en', 'food mass', "butter,sugar,salt,ketchup,honey,ham,jam,jelly,ice cream,cream,whipped cream,salad,meat,tuna,toast,porridge,oatmeal,popcorn,chocolate milk,hot chocolate,tea,coffee,soda,pop,lemonade,mac and cheese,macaroni,spaghetti,broccoli,corn,spinach,watermelon,melon,pineapple,applesauce,pudding,jello,gum,pie,fish,salmon,beef,pork,turkey,bacon,sausage roll,peanut butter,nutella,syrup,maple syrup,cereal bar,custard,yoghurt,squash,orange juice,apple juice,smoothie,milkshake,hot dog bun,mashed potatoes,mash,soup,stew,chili,curry,rice pudding,lasagna,lasagne,ravioli,pizza,fruit,fruit salad,cotton candy,candy floss,chocolate cake,cheesecake,quiche,omelette,omelet,hummus,guacamole,tofu,quinoa,couscous,oats,granola,trail mix,gravy,mayo,mayonnaise,mustard,dip,food,dessert,medicine,squash drink,cordial");
  add('en', 'food count', "pear,peach,plum,kiwi,mango,tomato,potato,cookie,cracker,muffin,donut,doughnut,sandwich,hot dog,taco,burrito,pancake,waffle,sausage,bagel,croissant,lollipop,popsicle,ice pop,ice lolly,cupcake,granola bar,cereal bar,drink,bottle of water,cup of tea,avocado,lemon,lime,clementine,tangerine,cucumber,pepper,onion,carrot stick,pickle,pretzel,biscuit,brownie,cone,ice cream cone,sundae,yogurt tube,pouch,juice box,snack bar,chicken nugget,fish finger,fish stick,meatball,dumpling,egg roll,spring roll,wrap,roll,bun,scone,crumpet,pie slice,slice of pizza,slice of cake,piece of cake,lunch box,meal");
  add('en', 'food mass p', 'grapes,strawberries,blueberries,raspberries,blackberries,cherries,peas,beans,green beans,baked beans,chips,crackers,nuggets,chicken nuggets,noodles,crisps,sweets,raisins,cheerios,goldfish,gummies,gummy bears,fish fingers,fish sticks,meatballs,sprinkles,marshmallows,olives,nuts,peanuts,vegetables,veggies,veg,potatoes,tomatoes,cookies,biscuits,pancakes,waffles,eggs,sausages,tater tots,mashed potatoes,carrots,oranges,apples,bananas,lentils,chickpeas,mushrooms,sweetcorn');
  add('en', 'animal the', "goat,hen,donkey,mouse,turtle,tortoise,bear,monkey,elephant,giraffe,snake,frog,bee,butterfly,snail,lion,tiger,zebra,wolf,fox,horse,pony,sheep,duck,dolphin,shark,whale,penguin,owl,ladybug,ladybird,ant,spider,fly,mosquito,worm,hedgehog,squirrel,hamster,guinea pig,kitten,puppy,kitty,doggy,parrot,crocodile,alligator,dinosaur,dino,t rex,kangaroo,koala,panda,unicorn,dragon,camel,hippo,hippopotamus,rhino,rhinoceros,seal,octopus,crab,chick,turkey,goose,deer,bat,llama,alpaca,ferret,swan,flamingo,pelican,toucan,bumblebee,beetle,grasshopper,cricket,tadpole,lobster,seahorse,orca,polar bear,lamb,calf,bull,rooster,cockerel,piglet,bunny,goldfish,lizard,beaver,raccoon,peacock,eagle,crow,pigeon,sparrow,robin,gorilla,cheetah,leopard,jaguar,bison,buffalo,moose,reindeer,mole,badger,otter,jellyfish,starfish,stingray,sloth,lemur,chimpanzee,chimp,orangutan,ostrich,peacock,puffin,caterpillar,slug,wasp,dragonfly,pet,pets,animals,dogs,cats,birds");
  add('en', 'thing my', "jacket,sweater,jumper,hoodie,underwear,pants,swimsuit,bathing suit,swimming costume,trunks,dress,skirt,shirt,cap,scarf,backpack,bag,school bag,lunchbox,water bottle,blanket,blankie,pillow,toothbrush,hairbrush,wheelchair,walker,hearing aid,hearing aids,watch,bracelet,necklace,phone,toys,stuffed animal,plushie,doll,scooter,skateboard,ipad,tablet,books,pacifier,dummy,binky,diaper,nappy,bottle,sippy cup,cup,bowl,plate,spoon,fork,uniform,school uniform,raincoat,vest,onesie,tutu,costume,crown,sunglasses,helmet,bike helmet,belt,tie,ring,earrings,hair clip,hair tie,lunch,homework,glasses case,cast,brace,splint,medicine,inhaler,blankets,teddy bear,lovey,car seat,stroller,pram,buggy,room,dog's bowl");
  add('en', 'thing my p', "shorts,gloves,mittens,boots,sneakers,trainers,sandals,slippers,leggings,jeans,tights,socks,shoes,clothes,flip flops,rain boots,wellies,earmuffs,ear defenders,legos,lego,crayons,markers,stickers,cards,pokemon cards,toys,blocks,cars,trains,dolls,books,headphones,glasses,teeth,hands,hair,feet");
  add('en', 'thing the', "couch,sofa,chair,table,door,window,light,lamp,remote,radio,fridge,refrigerator,oven,microwave,vacuum,fan,heater,lift,slide,swing,trampoline,sandbox,piano,drum,drums,guitar,train,plane,airplane,aeroplane,boat,truck,lorry,tractor,helicopter,subway,underground,tram,taxi,computer,laptop,umbrella,soap,shampoo,toothpaste,towel,comb,hairdryer,toilet paper,potty,bath,bubble bath,bowl,glass,knife,bucket,sand,sun,tree,flower,moon,star,cloud,rain,snow,wind,fire,rock,stick,shell,game,board game,cartoon,cartoons,movie,film,drawing,balloon,skates,roller skates,curtain,curtains,cupboard,drawer,sink,switch,charger,screen,keyboard,robot,train set,track,bouncy castle,kite,christmas tree,snowman,rainbow,sky,mask,costume,makeup,nail polish,perfume,cotton ball,thermometer,board,whiteboard,dictionary,toy,block,rattle,mobile,tent,teepee,basketball,football,soccer ball,tennis ball,bubble,bubbles,playdough,play doh,play-doh,paint,glue,scissors,paper,pencil case,eraser,rubber,ruler,crayon box,clock,candle,music,radio,tv remote,remote control,xbox,playstation,switch,nintendo,wii,game console,console,controller,video,song,story,nursery rhyme,picture,photo,letter,bell,doorbell,spinning top,puppet,play kitchen,dollhouse,doll house,toy car,remote control car,lawn mower,shovel,spade,wheelbarrow,snowball,pumpkin,piñata,pinata,bus,car,bike,bicycle,tricycle,trike,ball pit,pool float,paddling pool,water table,fidget spinner,pop it,sensory toy,chewy,chew toy,weighted blanket,timer,alarm,alarm clock,cushion,mattress,sheet,duvet,quilt,yoyo,yo-yo,frisbee,ipad charger,fireworks,thunder,lightning,storm");
  add('en', 'thing count', "pen,pencil,marker,crayon,band-aid,bandaid,plaster,present,gift,sticker,ticket,token,coin,surprise,shot,injection,card,postcard,medal,tissue,napkin,wipe,straw,cupcake liner");
  add('en', 'feel -', "tired,sleepy,bored,scared,excited,angry,mad,sad,happy,sick,hot,cold,hungry,thirsty,calm,shy,nervous,worried,upset,grumpy,cranky,silly,proud,lonely,sore,dizzy,itchy,wet,dirty,clean,big,small,little,nice,mean,pretty,beautiful,ugly,loud,quiet,soft,hard,heavy,fast,slow,empty,full,broken,yummy,gross,yucky,funny,frustrated,overwhelmed,embarrassed,jealous,surprised,confused,kind,brave,ready,busy,better,worse,fine,great,awesome,cool,cozy,cosy,comfy,stuck,lost,hurt,safe,unsafe,sticky,cute,weird,strange,good,bad,new,old,young,tall,short,long,spicy,salty,sweet,sour,bitter,crunchy,squishy,smelly,stinky,noisy,dark,bright,huge,tiny,fluffy,fuzzy,bumpy,smooth,rough,warm,cool,freezing,boiling,poorly,unwell,naughty,clever,smart,fun,boring,easy,difficult,tricky,brilliant,lovely,grateful,thankful,relaxed,anxious,annoyed,disappointed,furious,cheerful,joyful,hopeful,curious,content,peaceful,uncomfortable,comfortable,itchy,ticklish,full up,all done");
  const COL_EN = 'gray,grey,gold,silver,beige,turquoise,navy,light blue,dark blue,light green,dark green,maroon,cream,lilac,lavender,teal,multicolored,multicoloured,rainbow colors';
  add('en', 'feel -', COL_EN);
  const COLORS = { fr: new Set(COL_FR.split(',').map(N)), en: new Set(COL_EN.split(',').map(N)) };
  /* Villes et magasins (avec majuscule) : « à Paris », « à Carrefour » / « to London », « to Walmart » */
  const CITY = new Set(('paris,lyon,marseille,toulouse,nice,nantes,strasbourg,montpellier,bordeaux,lille,rennes,reims,toulon,grenoble,dijon,angers,nîmes,brest,tours,limoges,amiens,metz,perpignan,besançon,orléans,rouen,caen,nancy,mulhouse,avignon,poitiers,la rochelle,bruxelles,genève,lausanne,montréal,québec,londres,rome,madrid,barcelone,alger,casablanca,tunis,dakar,new york,disneyland,disney,'
    + 'carrefour,leclerc,auchan,lidl,aldi,intermarché,monoprix,franprix,casino,picard,ikea,decathlon,action,fnac,darty,primark,kiabi,gifi,king jouet,toys r us,la grande récré,'
    + 'london,chicago,boston,los angeles,miami,toronto,montreal,vancouver,sydney,melbourne,dublin,manchester,liverpool,birmingham,glasgow,edinburgh,leeds,bristol,cardiff,belfast,washington,seattle,san francisco,dallas,houston,atlanta,orlando,disney world,'
    + "walmart,target,costco,tesco,asda,sainsbury's,sainsburys,kmart,kroger,safeway,whole foods,trader joe's,starbucks,chuck e cheese,morrisons,waitrose,boots,argos,smyths,toys r us").split(',').map(N));
  /* Verbes */
  const VERB_FR = new Set(("aller,venir,revenir,partir,sortir,dormir,courir,ouvrir,couvrir,offrir,souffrir,sentir,mentir,servir,finir,choisir,grandir,grossir,maigrir,rougir,salir,remplir,réfléchir,réussir,obéir,punir,guérir,bâtir,applaudir,atterrir,nourrir,vieillir,rôtir,mourir,tenir,obtenir,devenir,cueillir,accueillir,fuir,faire,refaire,défaire,prendre,apprendre,comprendre,surprendre,reprendre,mettre,remettre,permettre,promettre,battre,combattre,lire,relire,écrire,dire,rire,sourire,boire,croire,voir,revoir,prévoir,pouvoir,vouloir,savoir,devoir,recevoir,pleuvoir,asseoir,attendre,entendre,descendre,vendre,rendre,répondre,perdre,mordre,tordre,coudre,peindre,éteindre,craindre,joindre,rejoindre,plaindre,conduire,construire,cuire,détruire,produire,traduire,suivre,vivre,naître,connaître,reconnaître,paraître,disparaître,plaire,taire,être,avoir,conclure,inclure,frire,suffire,interdire,"
    + 'crier,plier,oublier,copier,trier,colorier,remercier,marier,skier,étudier,vérifier,prier,nier,lier,relier,déplier,scier,confier,envier,multiplier,modifier,simplifier,publier,défier,photocopier,photographier,apprécier,associer,négocier,varier,expédier,méfier,écrier,justifier,goûter,dîner,déjeuner,souper,boucher,coucher,toucher,manger,devoir').split(',').map(N));
  /* Noms en -er / -ir qui ne sont pas des verbes */
  const NOUN_ER = new Set('mer,hiver,fer,ver,enfer,cuiller,cancer,laser,super,rocher,plancher,clocher,archer,berger,danger,verger,etranger,foyer,loyer,quartier,cocker,leader,poker,joker,starter,bunker,pull over,flipper,roller,rollers,tracker,sweater,mixer,freezer,boxer,setter,gangster,reporter,poster,hamster,scooter,cutter,burger,hamburger,diner,dejeuner,gouter,souper,cahier,desir,plaisir,loisir,soupir,avenir,souvenir,elixir,saphir,menhir,tapir,kir,emir,fakir,tir,cuir,sir,yaourt,cher,amer,fier,premier,dernier,entier,leger,ainsi,papier,panier,escalier,collier,tablier,soulier,dossier,evier,sentier,palmier,pommier,cerisier,oreiller,atelier,clavier,fermier,policier,pompier,boulanger,cuisinier,infirmier,poissonnier,epicier,jardinier,chevalier,pilier,grenier,hier,premiers,derniers,pyjama'.split(','));
  /* Noms qui ressemblent à un verbe (-ndre, -ttre) ou à une description (-é, -if, -able) */
  const NOUN_RE = new Set('cendre,gendre,tendre,esclandre,coriandre,calandre,scaphandre,cylindre,meandre,lettre'.split(','));
  const NOUN_E = new Set('été,côté,karaté,pré,dé,fossé,degré,carré,résumé,comité,comté,curé,député,cliché,café,thé,bébé,pâté,canapé,marché,blé,clé,taboulé,ciné,kiné,canif,récif,tarif,if,table,cartable,sable,câble,diable,érable,étable,fable,bible,cible,meuble,lycée,musée,nez,velouté,soufflé,sorbet,doigté,traité,pavé,rosé,déca,fumé,chaussé,gué'.split(','));
  const VERB_EN = new Set("go,eat,drink,play,watch,read,swim,ride,take,have,make,do,brush,wash,sleep,nap,sit,stand,walk,run,jump,climb,dance,sing,draw,paint,colour,color,cook,bake,build,write,listen,look,see,help,hug,kiss,cuddle,tickle,push,pull,throw,catch,kick,hit,open,close,shut,turn,put,get,give,bring,find,hide,clean,tidy,wipe,dry,dress,change,wear,cut,fix,call,talk,say,tell,ask,wait,stop,start,finish,buy,pay,visit,travel,fly,drive,sail,skate,ski,cycle,hike,camp,shop,plant,feed,pet,wake,rest,relax,breathe,blow,bounce,roll,spin,swing,slide,splash,bathe,shower,laugh,cry,smile,shout,whisper,love,like,want,need,try,learn,practice,practise,count,spell,type,text,record,show,share,carry,hold,touch,smell,taste,feel,hear,pour,mix,stir,sweep,vacuum,mop,comb,braid,shave,floss,pee,poop,go to,let,leave,come,stay,lie,lay,lie down,sit down,get up,wake up,pick,pick up,clean up,put on,take off,switch,turn on,turn off,fold,hang,water,dig,collect,glue,stick,colour in,watch tv,video call,facetime,phone,walk the dog".split(',').map(N));
  const SOC_FR = /^(je|tu|il|elle|on|nous|vous|ils|elles|ça|ca|y a|il y a|est-ce|où|quand|pourquoi|comment|qui|quoi|combien|bonjour|bonsoir|bonne nuit|bonne journée|bonne soirée|bon appétit|bon anniversaire|bonne année|merci|salut|coucou|au revoir|à demain|à bientôt|à plus|à tout à l'heure|pardon|désolé|désolée|excuse-moi|excusez-moi|bravo|oui|non|d'accord|ok|okay|super|génial|attends|arrête|viens|regarde|écoute|aïe|oups|beurk|miam|chut|youpi|hourra|félicitations|joyeux anniversaire|joyeux noël|allô|allo|bisous|gros bisous|tchao|ciao|hello|hey|laisse-moi|donne-moi|aide-moi|à table|à toi|à moi|mon tour|ton tour|c'est|ce n'est|qu'est-ce|n'importe|j'|t'|qu'|d'accord)(?=[\s?!.,]|$)/;
  const SOC_EL_FR = /^(j|t|c|qu|n)'./;
  const SOC_EN = /^(i|i'm|i'd|i'll|i've|you|you're|it|it's|let's|we|we're|he|she|they|can|could|will|would|shall|please|thank you|thanks|hello|hi|hey|bye|bye bye|goodbye|good morning|good night|goodnight|good job|good afternoon|good evening|see you|sorry|excuse me|well done|yes|no|nope|yeah|okay|ok|wait|look|where|what|when|why|how|who|whose|is|are|was|do|does|did|don't|can't|won't|happy birthday|merry christmas|happy new year|congratulations|oops|ouch|yuck|yum|wow|hooray|yay|shh|uh oh|bless you|love you|night night|my turn|your turn|me too|not now|come here|come on|help me|leave me alone)(?=[\s?!.,]|$)/;
  /* Genre d'un nom inconnu d'après sa fin (sur le premier mot) : « -tion », « -té » et la plupart des « -e » au féminin,
     « -age », « -isme », « -tre »… et les autres fins au masculin ; les exceptions courantes sont listées */
  const F_END = /(tion|sion|xion|té|tié|aison)$/;
  const M_END = /(age|isme|asme|ème|ome|ôme|aire|ège|scope|phone|gramme|tre|bre|dre|cre|ble|cle|[^o]ire)$/;
  const F_EXC = new Set('eau,peau,plage,page,cage,image,nage,rage,maison,chanson,leçon,façon,boisson,cuisson,prison,raison,saison,fin,main,faim,mer,cour,tour,fleur,couleur,peur,sœur,soeur,odeur,chaleur,douleur,fraîcheur,largeur,longueur,hauteur,valeur,saveur,vapeur,sueur,humeur,faveur,frayeur,terreur,horreur,erreur,lenteur,rumeur,nuit,dent,forêt,mort,part,clé,clef,radio,photo,moto,auto,vidéo,météo,dynamo,disco,souris,brebis,fois,croix,voix,noix,paix,perdrix,toux,dot,jument,gent,glace,place,trace,face,race,police,justice,cicatrice,actrice,épice,niche,ruche,bûche,mouche,bouche,douche,cloche,poche,roche,fourmi,tribu,vertu,glu,bru,toison,cuiller,vis,oasis,basket,brique,banque,boutique,musique,barque,plaque,claque,fabrique,pratique,critique,boucle,table,fable,étable,lettre,montre,fenêtre,vitre,huître,chambre,ombre,poudre,foudre,chèvre,fièvre,lèvre,règle,affaire,grammaire,paire,chaire,dictée,toilette,tablette,omelette,ancre,nacre,cible,bible,boucle,crème,piste,liste,cire,tirelire,fibre,vertèbre,algèbre,poutre,rencontre,huître,épingle,sangle,jungle,plâtre'.split(','));
  const M_EXC = new Set('musée,lycée,trophée,pygmée,mausolée,apogée,athénée,camée,scarabée,caducée,périnée,génie,incendie,parapluie,cimetière,derrière,lierre,verre,tonnerre,beurre,cerveau,squelette,squelettes,gorille,vaudeville,mille,pétrole,rôle,contrôle,symbole,monopole,pôle,code,épisode,mode,silence,dentifrice,caprice,service,exercice,sacrifice,supplice,édifice,artifice,bénéfice,complice,anniversaire,dictionnaire,salaire,vestiaire,frigidaire,horaire,commentaire,annuaire,questionnaire,masque,casque,cirque,kiosque,disque,risque,arbre,sabre,nombre,timbre,membre,zèbre,cadre,ordre,cidre,livre,cuivre,poivre,aigle,angle,ongle,sigle,câble,sable,meuble,cartable,cercle,oncle,cycle,article,véhicule,obstacle,spectacle,miracle,couvercle,théâtre,mètre,centre,ventre,litre,filtre,chiffre,groupe,monde,problème,système,programme,téléphone,magazine,légume,crime,domaine,capitaine,platane,crâne,âne,ozone,cône,trône,peigne,signe,cygne,lycée,carosse,pantalon,manège,collège,piège,siège,cortège,beige,linge,singe,ange,mélange,orange,rêve,élève,glaive,fleuve,stade,grade,jade,camarade,évangile,crocodile,reptile,fossile,mobile,asile,rire,sourire,navire,empire,vampire,délire,martyre,pire,cimetière,gruyère,derrière,ministère,mystère,caractère,hémisphère,dromadaire,primaire,vocabulaire,itinéraire,pollen,abdomen,examen,spécimen,lichen,hymen,gramme,diplôme,fantôme,chrome,arôme,hippodrome,cosmétique,portique,lexique,graphique,plastique,pique-nique,elastique,élastique,diabolo,doudou,vélo,stylo,piano,kilo,lavabo,zéro,robot,lego,bobo,pyjama,koala,panda,cinéma,schéma,dilemme,geste,reste,texte,kyste,livre,cuivre,poivre,givre,été,côté,pâté,comité,traité,karaté,velouté,raté,pâté,véhicule,crépuscule,module,globule,frisson,buisson,poisson,garçon,glaçon,maçon,hérisson,caleçon,pinson,saucisson,blouson,polochon,son,avion,camion,lion,pion,million,scorpion,champion,espion,morpion,bastion'.split(','));
  const gEnd = (h0) => {
    let h = low(h0).split(' ')[0];
    const pre = { petite: 'f', grande: 'f', grosse: 'f', belle: 'f', jolie: 'f', vieille: 'f', nouvelle: 'f', bonne: 'f', mauvaise: 'f', première: 'f', dernière: 'f', meilleure: 'f', petit: 'm', grand: 'm', gros: 'm', beau: 'm', joli: 'm', vieux: 'm', nouveau: 'm', bon: 'm', mauvais: 'm', premier: 'm', dernier: 'm', meilleur: 'm' };
    if (pre[h] && low(h0).includes(' ')) return pre[h];
    const d = DICT.fr[N(h)] || DICT.fr[N(sing(h))] || knownFR(N(h)); if (d && d.g) return d.g;
    if (plural(h)) h = sing(h);
    if (F_EXC.has(h)) return 'f';
    if (M_EXC.has(h)) return 'm';
    if (F_END.test(h)) return 'f';
    if (M_END.test(h)) return 'm';
    if (/e$/.test(h)) return 'f';
    return 'm';
  };
  const gRule = (h) => (F_END.test(h) ? 'f' : M_END.test(h) ? 'm' : /e$/.test(h) ? 'f' : 'm');
  const sing = (h) => (/aux$/.test(h) && !/eaux$/.test(h) ? h.replace(/aux$/, 'al') : /[sx]$/.test(h) ? h.slice(0, -1) : h);
  const SING_S = new Set('souris,brebis,fois,croix,voix,noix,paix,perdrix,toux,bus,jus,riz,tapis,ananas,radis,cassis,lilas,repas,bras,nez,prix,choix,paradis,colis,avis,fils,os,dos,corps,temps,mois,bois,pois,poids,puits,héros,autobus,virus,cactus,gaz,quiz,ours,cours,velours,concours,discours,secours,parcours,univers,travers,vers,anis,maïs,mais,matelas,cadenas,canevas,taudis,remords,succès,progrès,procès,palais,marais,relais,anglais,français,biais,frais,mauvais,gros,dos,clos,repos,tennis,iris,oasis,vis,pays,lapis,legos,lego,ketchups,croque-monsieur,hors,pastis,couscous,houmous,mousse,tiramisu,puzzle,bisous,bisou'.split(','));
  const plural = (h) => { h = low(h).split(' ')[0]; return !SING_S.has(h) && h.length > 3 && (/(eaux|aux|eux|oux)$/.test(h) || /[^us]s$/.test(h)); };
  /* Mots de l'appli : « piscine » est déjà un Lieu (la piscine) */
  let KIDX = null;
  const kIndex = () => {
    if (KIDX || typeof WORDS === 'undefined') return KIDX || { fr: {}, en: {} };
    KIDX = { fr: {}, en: {} };
    /* Le nom d'abord (« vélo » = l'objet), puis l'action (« faire du vélo »), puis le nom contenu dans une action */
    const put = (L, x, w) => { const k = N(x); if (k && !KIDX[L][k]) KIDX[L][k] = w; };
    const list = WORDS.filter((w) => w.cat !== 'small'), verb = (w) => w.k === 'verb';
    ['fr', 'en'].forEach((L) => {
      list.filter((w) => !verb(w) && w[L]).forEach((w) => { const d = w[L]; [d.w, d.m, d.p, (d.gb || {}).w].forEach((x) => put(L, x, w)); });
      list.filter((w) => verb(w) && w[L]).forEach((w) => { const d = w[L]; [d.inf, d.v, (d.gb || {}).v].forEach((x) => put(L, x, w)); });
      list.filter((w) => verb(w) && w[L]).forEach((w) => { const d = w[L]; [d.w, (d.gb || {}).w].forEach((x) => put(L, x, w)); });
      /* Pluriels irréguliers écrits dans les mots (« couteaux », « knives », « mice ») */
      KIDX[L + 'pl'] = {};
      list.filter((w) => !verb(w) && w[L]).forEach((w) => { const d = w[L]; [d.pw, d.plw, (d.gb || {}).plw].forEach((x) => { const k = N(x || ''); if (k && !KIDX[L + 'pl'][k]) KIDX[L + 'pl'][k] = w; }); });
    });
    return KIDX;
  };
  const knownFR = (k) => { const w = kIndex().fr[k]; return w && w.fr ? { g: w.fr.g } : null; };
  const NOUNK = ['food', 'thing', 'animal', 'place', 'person'];
  const KMAP = { drink: 'food', pron: 'person', adv: 'feel', conj: 'social', time: 'social', q: 'social' };
  const fromKnown = (w, lang) => {
    const d = w[lang] || {}, k = KMAP[w.k] || w.k, o = { k, known: w.id, cat: w.cat === 'emo' ? 'feel' : w.cat };
    if (lang === 'fr') { if (d.a) o.a = d.a; if (d.g) o.g = d.g; if (d.pl) o.pl = 1; } else { if (d.t) o.t = d.t; if (d.pl) o.pl = 1; }
    return o;
  };
  const lookup = (lang, key) => {
    const idx = kIndex()[lang];
    if (idx[key]) return fromKnown(idx[key], lang);
    if (DICT[lang][key]) return Object.assign({ dict: 1 }, DICT[lang][key]);
    const ipl = (kIndex()[lang + 'pl'] || {})[key];
    if (ipl) { const o = fromKnown(ipl, lang); if (NOUNK.includes(o.k)) return Object.assign(o, { pl: 1 }); }
    /* Pluriel : « stylos » → stylo */
    const sg = lang === 'fr' ? [N(sing(key)), key.replace(/x$/, '')] : [key.replace(/ies$/, 'y').replace(/(ch|sh|x|ss)es$/, '$1').replace(/s$/, '')];
    for (const s of sg) {
      if (s === key) continue;
      const o = idx[s] ? fromKnown(idx[s], lang) : DICT[lang][s] ? Object.assign({ dict: 1 }, DICT[lang][s]) : null;
      if (o && NOUNK.includes(o.k)) return Object.assign(o, { pl: 1 });
    }
    /* Entrée au pluriel, mot tapé au singulier : « grape » → grapes */
    for (const pk of [key + 's', key + 'x', key.replace(/([^aeiou])y$/, '$1ies'), key + 'es']) {
      if (pk !== key && idx[pk]) { const o = fromKnown(idx[pk], lang); if (NOUNK.includes(o.k)) { delete o.pl; return o; } }
    }
    if (!idx[key + 's'] && DICT[lang][key + 's']) { const o = Object.assign({ dict: 1 }, DICT[lang][key + 's']); delete o.pl; return o; }
    return null;
  };
  const nounIf = (det, hit, lang, key) => {
    if (!det || !hit || NOUNK.includes(hit.k)) return hit;
    const d = DICT[lang][key];
    return d && NOUNK.includes(d.k) ? Object.assign({ dict: 1 }, d) : null;
  };
  const KCAT = { food: 'food', verb: 'do', thing: 'things', animal: 'animals', person: 'people', place: 'places', feel: 'feel', social: 'talk' };
  const capWord = (s) => /^\p{Lu}/u.test(s) && !/^\p{Lu}{2,}$/u.test(s.split(' ')[0]);
  const acro = (s) => /^\p{Lu}{2,6}$/u.test(s.split(' ')[0]);
  const finish = (o, lang, bare) => {
    if (bare !== undefined) o.bare = bare;
    if (!o.cat || o.cat === 'mine') o.cat = KCAT[o.k];
    if (o.k === 'feel' && COLORS[lang].has(N(bare !== undefined ? bare : ''))) o.cat = 'colors';
    if (o.known === undefined) delete o.known;
    return o;
  };
  /* ---------- Français ---------- */
  function fr(raw, ctx) {
    const s = String(raw).replace(/[’]/g, "'").replace(/\s+/g, ' ').trim(), l = low(s);
    if (!s) return null;
    if (/[?!.]$/.test(s) || SOC_FR.test(l) || SOC_EL_FR.test(l)) return finish({ k: 'social', src: 'form' }, 'fr');
    let m;
    /* Lieux : « chez Mamie », « à Paris », « au parc », « à la piscine » */
    if ((m = /^chez (.+)$/i.exec(s))) return finish({ k: 'place', a: 'chez', g: 'm', src: 'form' }, 'fr', m[1]);
    if ((m = /^(?:à|a) (\p{Lu}.*)$/u.exec(s))) return finish({ k: 'place', a: 'ville', g: 'm', src: 'form' }, 'fr', m[1]);
    if ((m = /^(au|aux|à la|a la|à l'|a l') ?(.+)$/i.exec(s))) {
      const p = low(m[1]), b = m[2], hit = lookup('fr', N(b)) || {};
      return finish({ k: 'place', a: 'def', g: p === 'au' ? 'm' : /la$/.test(p) ? 'f' : hit.g || gEnd(b), pl: p === 'aux' ? 1 : hit.pl, known: hit.k === 'place' ? hit.known : undefined, src: 'form' }, 'fr', b);
    }
    /* Prénom ou ville tapé avec une majuscule */
    const key0 = N(s);
    if (capWord(s) && !kIndex().fr[key0] && !DICT.fr[key0]) {
      if (CITY.has(key0)) return finish({ k: 'place', a: 'ville', g: 'm', src: 'rule' }, 'fr', s);
      if (ctx === 'place') return finish({ k: 'place', a: 'chez', g: 'm', src: 'rule' }, 'fr', s);
      return finish({ k: 'person', a: 'name', g: 'f', src: 'rule' }, 'fr', s);
    }
    if (acro(s) && !DICT.fr[key0]) return finish({ k: ctx === 'person' ? 'person' : 'place', a: 'def', g: 'm', src: 'rule' }, 'fr', s);
    /* Article écrit devant : « la piscine », « un stylo », « mes lunettes » */
    const DETS = [['de la ', { a: 'part', g: 'f' }], ["de l'", { a: 'part' }], ['du ', { a: 'part', g: 'm' }], ['des ', { a: 'part', pl: 1 }], ['le ', { a: 'def', g: 'm' }], ['la ', { a: 'def', g: 'f' }], ["l'", { a: 'def' }], ['les ', { a: 'def', pl: 1 }], ['un ', { a: 'ind', g: 'm' }], ['une ', { a: 'ind', g: 'f' }], ['mon ', { a: 'poss' }], ['ma ', { a: 'poss', g: 'f' }], ['mes ', { a: 'poss', pl: 1 }]];
    let det = null, bare = s;
    for (const [p, o] of DETS) if (l.startsWith(p) && l.length > p.length) { det = o; bare = s.slice(p.length).trim(); break; }
    /* « la trottinette » : avec un article, c'est la chose, pas l'action « faire de la trottinette » */
    const key = N(bare), hit = nounIf(det, lookup('fr', key), 'fr', key);
    if (hit) {
      const o = Object.assign({}, hit, { src: hit.known ? 'known' : 'dict' });
      if (det && NOUNK.includes(o.k)) { o.a = det.a; if (det.g) o.g = det.g; if (det.pl) o.pl = 1; }
      /* Lieu ou personne : seulement le / la / mon / ma (pas « un » ni « du ») */
      if (det && (o.k === 'place' || o.k === 'person') && !['def', 'poss'].includes(o.a)) o.a = 'def';
      return finish(o, 'fr', det ? bare : s);
    }
    if (det) {
      const k = NOUNK.includes(ctx) ? ctx : 'thing', o = { k, a: det.a, g: det.g || gEnd(bare), src: 'form' };
      if (det.pl || plural(bare)) o.pl = 1;
      if (k === 'place' && !['def', 'poss'].includes(o.a)) o.a = 'def';
      if (k === 'person' && !['def', 'poss'].includes(o.a)) o.a = 'def';
      return finish(o, 'fr', bare);
    }
    /* Action : « se baigner », « faire du vélo », « colorier » */
    const w0 = N(l.replace(/^s(e |')/, '').split(' ')[0]);
    if (/^s(e |')/.test(l) || VERB_FR.has(w0) || (/(er|ir)$/.test(w0) && !NOUN_ER.has(w0) && !/(ier|oir)$/.test(w0) && !(ctx && NOUNK.includes(ctx) && !l.includes(' ')))
      || (/(ndre|ttre|aitre|uire)$/.test(w0) && !NOUN_RE.has(w0))) return finish({ k: 'verb', src: VERB_FR.has(w0) ? 'dict' : 'rule' }, 'fr');
    /* Description : « énervé », « peureux », « sportif » */
    if (!l.includes(' ') && !(ctx && NOUNK.includes(ctx)) && /(é|eux|if|able|ible)$/.test(l) && !NOUN_E.has(l)) return finish({ k: 'feel', src: 'rule' }, 'fr', s);
    /* Sinon : un nom (objet, ou le type du dossier ouvert) */
    const k = NOUNK.includes(ctx) ? ctx : 'thing', pl = plural(bare);
    const o = { k, a: k === 'food' ? 'part' : 'def', g: gEnd(bare), src: 'rule' }; if (pl) o.pl = 1;
    return finish(o, 'fr', s);
  }
  /* ---------- Anglais ---------- */
  function en(raw, ctx) {
    const s = String(raw).replace(/[’]/g, "'").replace(/\s+/g, ' ').trim(), l = low(s);
    if (!s) return null;
    if (/[?!.]$/.test(s) || SOC_EN.test(l)) return finish({ k: 'social', src: 'form' }, 'en');
    let m;
    if ((m = /^to (.+)$/i.exec(s)) && !/^(the|my|a|an) /i.test(m[1])) {
      const hit = lookup('en', N(m[1]));
      if (!(hit && hit.k === 'place') && !capWord(m[1])) return finish({ k: 'verb', vbare: m[1], src: 'form' }, 'en');
    }
    if ((m = /^(.+?)'s (house|home|place)$/i.exec(s))) return finish({ k: 'place', t: 'house', src: 'form' }, 'en', m[1]);
    if ((m = /^(?:to|at) (?:the )(.+)$/i.exec(s))) { const hit = lookup('en', N(m[1])) || {}; return finish({ k: 'place', t: 'the', pl: hit.pl, src: 'form' }, 'en', m[1]); }
    if ((m = /^(?:to|at) (.+)$/i.exec(s))) { const hit = lookup('en', N(m[1])) || {}; return finish({ k: 'place', t: hit.k === 'place' && hit.t ? hit.t : 'none', src: 'form' }, 'en', m[1]); }
    const key0 = N(s);
    if (capWord(s) && !/^i\b/i.test(s) && !kIndex().en[key0] && !DICT.en[key0]) {
      if (CITY.has(key0)) return finish({ k: 'place', t: 'none', src: 'rule' }, 'en', s);
      if (ctx === 'place') return finish({ k: 'place', t: 'house', src: 'rule' }, 'en', s);
      return finish({ k: 'person', t: 'name', src: 'rule' }, 'en', s);
    }
    if (acro(s) && !DICT.en[key0]) return finish({ k: ctx === 'person' ? 'person' : 'place', t: 'the', src: 'rule' }, 'en', s);
    const DETS = [['the ', 'the'], ['a ', 'count'], ['an ', 'count'], ['some ', 'mass'], ['my ', 'my']];
    let det = null, bare = s;
    for (const [p, t] of DETS) if (l.startsWith(p) && l.length > p.length) { det = t; bare = s.slice(p.length).trim(); break; }
    const key = N(bare), hit = nounIf(det, lookup('en', key), 'en', key);
    if (hit) {
      const o = Object.assign({}, hit, { src: hit.known ? 'known' : 'dict' });
      if (det && NOUNK.includes(o.k)) { o.t = det; if (o.k === 'place' && !['the', 'my'].includes(det)) o.t = 'the'; if (o.k === 'person' && !['the', 'my'].includes(det)) o.t = 'the'; }
      return finish(o, 'en', det ? bare : s);
    }
    const pl = /s$/.test(key) && !/(ss|us|is|ous|ics)$/.test(key) && key.length > 3 && !/^(bus|glass|dress|grass|class|lens|news|chess|gas|plus|christmas|atlas|canvas|bonus|campus|octopus|citrus|cactus|virus|tennis|iris|its|this|yes)$/.test(key);
    if (det) {
      let t = det; const k = NOUNK.includes(ctx) ? ctx : 'thing';
      if ((k === 'place' || k === 'person') && !['the', 'my'].includes(t)) t = 'the';
      const o = { k, t, src: 'form' }; if (pl) o.pl = 1;
      return finish(o, 'en', bare);
    }
    const w0 = N(l.split(' ')[0]);
    if (VERB_EN.has(N(l)) || (l.includes(' ') && VERB_EN.has(w0) && !DICT.en[w0])) return finish({ k: 'verb', src: 'dict' }, 'en');
    if (!l.includes(' ') && !(ctx && NOUNK.includes(ctx)) && /(ed|ful|ous|less|ive|able|ible)$/.test(l) && l.length > 4 && !/^(speed|table|cable|vegetable|stable|fable|olive|hive|five|drive|dive|archive|bible|bed|sled|shed|seed|weed|need|feed|bread|hundred|bubble)$/.test(l)) return finish({ k: 'feel', src: 'rule' }, 'en', s);
    const k = NOUNK.includes(ctx) ? ctx : 'thing', o = { k, t: k === 'food' ? 'mass' : k === 'person' ? 'my' : 'the', src: 'rule' };
    if (pl) o.pl = 1;
    return finish(o, 'en', s);
  }
  /* ctx : type du dossier où l'adulte a appuyé sur + (food, thing, animal, place, person) ou rien */
  const guess = (raw, lang, ctx) => (String(lang).startsWith('fr') ? fr : en)(raw, ctx || null);
  return { guess, gender: gEnd, genderRule: gRule, norm: N, DICT };
})();
if (typeof module !== 'undefined') module.exports = GUESS;
