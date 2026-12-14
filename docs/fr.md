# Optymo Belfort

Suivez les prochains bus du réseau Optymo (Belfort) dans Gladys. Les données viennent du service public temps réel d'Optymo (cloud) : ni compte ni clé d'API nécessaires.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Optymo Belfort** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

Ouvrez l'onglet **Configuration** et renseignez :

- **Code de l'arrêt** : le code de votre arrêt, tel que dans l'adresse de la page temps réel Optymo (`ar=...`), par exemple `gare`.
- **Ligne** (facultatif) : ne suivre qu'une ligne à cet arrêt.
- **Seuil d'alerte** : minutes avant l'arrivée qui déclenchent _Bus en approche_ (5 par défaut).
- **Intervalle de rafraîchissement** : fréquence de lecture de l'arrêt (une minute minimum).

Le bouton **Tester l'arrêt** vérifie qu'Optymo répond pour votre arrêt.

## Utilisation

L'intégration crée un appareil pour l'arrêt configuré, avec deux capteurs : **Prochain bus dans** (minutes, avec historique) et **Prochain bus** (ligne et direction). Un bus affiché « A l'approche » compte pour 0 minute. Sans bus annoncé, les minutes gardent leur dernière valeur.

## Scènes et tableaux de bord

- **Déclencheur « Bus en approche »** : part une fois quand le prochain bus entre dans le seuil d'alerte. Filtrable par arrêt ou ligne ; la scène reçoit l'arrêt, la ligne, la direction et les minutes restantes.
- **Action « Obtenir le prochain bus »** : cherche le prochain bus de n'importe quel arrêt (par défaut celui configuré) et renvoie s'il existe, les minutes restantes, la ligne et la direction.
- **Widget « Prochains bus »** : liste les prochains passages de l'arrêt sur votre tableau de bord, avec un bouton d'actualisation.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-optymo-belfort/issues).
