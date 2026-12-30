# OnygoFood : installation depuis zéro

Votre projet Supabase **Onygo** est conservé tel quel. Exécutez une fois `supabase/mise-a-jour.sql` dans le SQL Editor (ajoute deux colonnes).

## Étape 1 : GitHub
1. Créez un dépôt **privé** nommé `onygofood-v2`.
2. Décompressez le ZIP, ouvrez le dossier obtenu, sélectionnez **tout son contenu**.
3. Glissez-le dans "uploading an existing file", puis **Commit changes**.
4. Vérifiez : `package.json`, `app`, `lib` sont visibles dès la première page du dépôt.

## Étape 2 : Vercel
1. **Add New > Project**, importez `onygofood-v2`. Laissez **Root Directory** vide.
2. Avant "Deploy", ouvrez **Environment Variables** et ajoutez (projet Supabase **Onygo**) :

| Nom | Valeur | Visibilité |
|---|---|---|
| NEXT_PUBLIC_SUPABASE_URL | bouton **Connect** du projet | publique |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | Settings > API Keys > Publishable key | publique |
| SUPABASE_SERVICE_ROLE_KEY | Settings > API Keys > Secret key | **secrète** |
| NEXT_PUBLIC_SITE_URL | adresse du site (à corriger après le 1er déploiement) | publique |
| NEXT_PUBLIC_WHATSAPP_NUMBER | 242... chiffres seuls | publique |
| NEXT_PUBLIC_ENABLE_EXPENSEO | false | publique |

3. N'ajoutez pas l'intégration Supabase de Vercel à ce projet : ces variables suffisent.
4. **Deploy**. Après tout changement de variable : **Deployments > ... > Redeploy**.

## Étape 3 : compte super admin (Supabase)
1. Authentication > Users : le compte `ocemakikadidi@gmail.com` doit exister.
2. SQL Editor (inutile si vous l'avez déjà exécuté, mais sans risque à relancer) :

```sql
insert into food_team_members (full_name, phone, email, role, auth_user_id)
select 'Super admin', '-', u.email, 'SUPER_ADMIN', u.id
from auth.users u where lower(u.email) = 'ocemakikadidi@gmail.com'
on conflict (email) do update
  set auth_user_id = excluded.auth_user_id, role = 'SUPER_ADMIN', is_active = true
returning email, role;
```

3. Authentication > URL Configuration > Redirect URLs : **ajoutez** `https://votre-site/admin/mot-de-passe`.
   Ne changez ni la Site URL ni les réglages d'inscription : le projet Supabase est partagé.

## Étape 4 : connexion
Ouvrez `https://votre-site/admin`. En cas de refus, la page affiche la cause.

## Étape 5 : essai complet
1. Créez un plat avec une photo.
2. Commandez-le sur le site, ouvrez WhatsApp.
3. Changez son statut dans l'admin, puis vérifiez le suivi.

## Invitations d'équipe
Pour écrire à des adresses extérieures à votre organisation Supabase, configurez un SMTP
(Authentication > Emails > SMTP Settings).

## Règles
- Commande pour un midi : de 7 jours avant à 10h jusqu'au jour même à 10h (heure de Pointe-Noire).
- Pas de frais de livraison.
- Paiement : le client indique son choix, aucun encaissement en ligne.
