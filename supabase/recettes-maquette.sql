-- OnygoFood : les 5 recettes de la maquette, ajoutées aux plats du même nom.
-- À exécuter après mise-a-jour-8.sql. Rien n'est écrasé ni supprimé : seuls les champs vides sont remplis,
-- et une recette n'est ajoutée qu'à un plat qui n'a ni ingrédient ni étape. Peut être relancé sans risque.
do $do$
declare r jsonb; d record;
begin
  for r in select * from jsonb_array_elements($json$[
 {
  "match": "Poulet Moambe%",
  "code": "PL-01",
  "prep": 55,
  "short": "Poulet mijoté dans une sauce onctueuse à la pâte de noix de palme et épices douces.",
  "long": "Le grand classique de la gastronomie congolaise : des morceaux de poulet tendres lentement mijotés dans une sauce moambe riche et veloutée à base de noix de palme, tomates fraîches, oignons et ail. Servi chaud avec le féculent de votre choix (riz, chikwangue ou foufou).",
  "allergens": null,
  "extra": "Spécialité maison • Servir bien chaud.",
  "ingredients": [
   {
    "n": "Poulet",
    "q": "350 g"
   },
   {
    "n": "Pâte de noix de palme",
    "q": "150 g"
   },
   {
    "n": "Oignon",
    "q": "60 g"
   },
   {
    "n": "Tomate fraîche",
    "q": "80 g"
   },
   {
    "n": "Ail",
    "q": "10 g"
   },
   {
    "n": "Bouillon",
    "q": "150 ml"
   },
   {
    "n": "Piment doux",
    "q": "10 g"
   }
  ],
  "steps": [
   "Nettoyer et découper le poulet en morceaux réguliers, puis assaisonner légèrement.",
   "Faire revenir les morceaux de poulet avec l’oignon émincé et l’ail haché jusqu’à légère coloration.",
   "Ajouter la tomate fraîche concassée et laisser compoter 5 minutes à feu moyen.",
   "Incorporer la pâte de noix de palme et délayer progressivement avec le bouillon chaud.",
   "Ajouter le piment doux entier (sans le percer) et laisser mijoter à couvert 35 à 40 minutes en remuant de temps en temps.",
   "Rectifier l’assaisonnement lorsque la sauce est onctueuse et dresser bien chaud."
  ]
 },
 {
  "match": "Bananes plantains%",
  "code": "AC-01",
  "prep": 15,
  "short": "Tranches de bananes plantains mûres dorées à point, fondantes et légèrement caramélisées.",
  "long": "De savoureuses bananes plantains sélectionnées à maturité, découpées en tranches puis cuites pour obtenir un cœur moelleux et une légère caramélisation. L’accompagnement idéal des grillades, sauces, riz ou plats mijotés.",
  "allergens": null,
  "extra": "Végétarien • Servir chaud • Portion individuelle.",
  "ingredients": [
   {
    "n": "Bananes plantains mûres",
    "q": "300 g"
   },
   {
    "n": "Huile végétale neutre",
    "q": "100 ml"
   },
   {
    "n": "Sel fin",
    "q": "1 pincée"
   }
  ],
  "steps": [
   "Éplucher les bananes plantains et les couper en tranches régulières (en biais ou en rondelles, environ 1 cm d’épaisseur).",
   "Faire chauffer l’huile à feu moyen (environ 170 à 180 °C).",
   "Déposer les tranches sans les superposer et cuire 2 à 3 minutes de chaque côté jusqu’à belle coloration dorée.",
   "Égoutter sur papier absorbant, saler légèrement si souhaité et conditionner immédiatement pour garder le moelleux."
  ]
 },
 {
  "match": "Saka-Saka%",
  "code": "PL-02",
  "prep": 60,
  "short": "Feuilles de manioc pilées longuement mijotées avec poisson fumé, huile de palme et légumes.",
  "long": "Incontournable de la table congolaise, notre Saka-Saka est préparé à partir de feuilles de manioc finement pilées, mijotées doucement avec du poisson fumé, des poireaux, des aubergines et une touche d’huile de palme rouge.",
  "allergens": "Poisson.",
  "extra": "Plat traditionnel • Idéal avec chikwangue ou riz.",
  "ingredients": [
   {
    "n": "Feuilles de manioc pilées",
    "q": "300 g"
   },
   {
    "n": "Poisson fumé émietté",
    "q": "120 g"
   },
   {
    "n": "Huile de palme rouge",
    "q": "40 ml"
   },
   {
    "n": "Oignon",
    "q": "50 g"
   },
   {
    "n": "Poireau",
    "q": "40 g"
   },
   {
    "n": "Eau chaude",
    "q": "200 ml"
   }
  ],
  "steps": [
   "Faire bouillir les feuilles de manioc dans l’eau chaude pendant 25 minutes pour les attendrir.",
   "Ajouter l’oignon et le poireau finement hachés et poursuivre la cuisson 10 minutes.",
   "Incorporer le poisson fumé préalablement nettoyé et émietté.",
   "Verser l’huile de palme rouge et laisser mijoter à feu doux 20 minutes jusqu’à réduction complète."
  ]
 },
 {
  "match": "Maboké de poisson%",
  "code": "PL-03",
  "prep": 45,
  "short": "Poisson frais mariné aux épices et herbes aromatiques, cuit à l’étouffée en feuille de bananier.",
  "long": "Une cuisson traditionnelle en papillote de feuille de bananier qui préserve le moelleux du poisson et libère des arômes délicats de gingembre, citronnelle, ail et piment doux.",
  "allergens": "Poisson.",
  "extra": "Cuisson à l’étouffée • Préparé à la commande.",
  "ingredients": [
   {
    "n": "Filet ou darne de poisson frais",
    "q": "300 g"
   },
   {
    "n": "Feuille de bananier",
    "q": "2 pièces"
   },
   {
    "n": "Tomate fraîche",
    "q": "70 g"
   },
   {
    "n": "Oignon",
    "q": "50 g"
   },
   {
    "n": "Ail et gingembre râpés",
    "q": "15 g"
   },
   {
    "n": "Citron vert (jus)",
    "q": "15 ml"
   }
  ],
  "steps": [
   "Assouplir les feuilles de bananier en les passant brièvement au-dessus d’une flamme douce.",
   "Mélanger le poisson avec la tomate, l’oignon, l’ail, le gingembre et le jus de citron vert.",
   "Déposer la préparation au centre des feuilles de bananier, refermer hermétiquement en papillote et ficeler.",
   "Cuire à feu doux à la poêle couverte ou au four à 180 °C pendant 30 à 35 minutes."
  ]
 },
 {
  "match": "Beignets sucrés%",
  "code": "DE-01",
  "prep": 30,
  "short": "Beignets ronds dorés, croustillants à l’extérieur et très moelleux à l’intérieur.",
  "long": "Nos Mikate maison sont préparés chaque jour avec une pâte légèrement sucrée et parfumée à la vanille et à la muscade. Parfaits en dessert ou pour le goûter, à déguster tièdes.",
  "allergens": "Gluten (farine de blé).",
  "extra": "Végétarien • Portion de 5 beignets • Servir tiède.",
  "ingredients": [
   {
    "n": "Farine de blé",
    "q": "200 g"
   },
   {
    "n": "Sucre en poudre",
    "q": "60 g"
   },
   {
    "n": "Levure boulangère sèche",
    "q": "5 g"
   },
   {
    "n": "Eau tiède",
    "q": "160 ml"
   },
   {
    "n": "Sucre vanillé",
    "q": "1 sachet"
   },
   {
    "n": "Huile de friture",
    "q": "250 ml"
   }
  ],
  "steps": [
   "Délayer la levure dans un peu d’eau tiède avec une cuillère de sucre et laisser reposer 10 minutes.",
   "Mélanger la farine, le reste du sucre et le sucre vanillé, puis incorporer la levure et l’eau tiède jusqu’à obtenir une pâte lisse.",
   "Couvrir et laisser lever 45 à 60 minutes dans un endroit tiède.",
   "Former des boules et frire dans l’huile chaude (175 °C) jusqu’à coloration dorée uniforme. Égoutter avant service."
  ]
 }
]$json$::jsonb) loop
    for d in select id from public.food_dishes where name ilike r->>'match' loop
      update public.food_dishes set
        prep_time_minutes = coalesce(prep_time_minutes, (r->>'prep')::int),
        short_description = coalesce(nullif(short_description, ''), r->>'short'),
        detailed_description = coalesce(nullif(detailed_description, ''), r->>'long'),
        allergens = coalesce(nullif(allergens, ''), r->>'allergens'),
        extra_info = coalesce(nullif(extra_info, ''), r->>'extra'),
        code = coalesce(code, case when not exists (select 1 from public.food_dishes x where lower(x.code) = lower(r->>'code')) then r->>'code' end)
      where id = d.id;

      if not exists (select 1 from public.food_dish_ingredients where dish_id = d.id)
         and not exists (select 1 from public.food_dish_steps where dish_id = d.id) then
        insert into public.food_dish_ingredients (dish_id, ingredient_name, quantity_text, sort_order)
          select d.id, e.v->>'n', e.v->>'q', e.o from jsonb_array_elements(r->'ingredients') with ordinality e(v, o);
        insert into public.food_dish_steps (dish_id, step_number, instruction)
          select d.id, e.o, e.v from jsonb_array_elements_text(r->'steps') with ordinality e(v, o);
      end if;
    end loop;
  end loop;
end
$do$;

-- Vérification : le nombre d'ingrédients et d'étapes par plat.
select name, code, prep_time_minutes,
  (select count(*) from public.food_dish_ingredients i where i.dish_id = f.id) as ingredients,
  (select count(*) from public.food_dish_steps s where s.dish_id = f.id) as etapes
from public.food_dishes f order by name;
