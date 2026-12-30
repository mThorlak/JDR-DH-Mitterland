# Table du Mitterland

Écran de jeu partagé : le meneur choisit le plan affiché, les joueurs le voient sur leur téléphone, sans compte.

- **Joueurs :** ouvrir le lien donné par le meneur, ou entrer le code de la partie.
- **Meneur :** ouvrir le site, puis le fichier `partie-mitterland.json`.
- **Essai :** le bouton « Essayer avec la carte test » ouvre une carte de démonstration, sans fichier.

Le fichier de partie contient les plans et les secrets : **ne jamais le déposer dans ce dépôt.**

Les plans passent par des relais publics (EMQX, HiveMQ, Mosquitto et ntfy), chiffrés avec le code de la partie. Les joueurs gardent le dernier plan montré, même si le meneur se déconnecte.
