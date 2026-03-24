# LautreEssone EncFS Extension

Une extension GNOME Shell pour monter/démonter un dossier chiffré avec `encfs`.

## Fonctionnalités
- Monter un dossier chiffré via une interface graphique.
- Démonter un dossier chiffré via une interface graphique.
- Intégration au panneau GNOME pour un accès rapide.

## Prérequis
- GNOME Shell 46+
- `encfs` installé sur le système
- `fusermount` disponible pour démonter les dossiers

## Installation

### Méthode 1 : Installation manuelle
1. Cloner ce dépôt dans `~/.local/share/gnome-shell/extensions/` :
   ```bash
   git clone https://github.com/ton-utilisateur/lautreessone-encfs-extension.git lautreessone-encfs@example.com
   ```
2. Redémarrer GNOME Shell avec `Alt + F2`, puis `r`.
3. Activer l'extension via GNOME Tweaks ou le Contrôle Center.

### Méthode 2 : Installation via le Contrôle Center
1. Télécharger le fichier `.zip` de la dernière version.
2. Extraire le contenu dans `~/.local/share/gnome-shell/extensions/lautreessone-encfs@example.com`.
3. Redémarrer GNOME Shell avec `Alt + F2`, puis `r`.
4. Activer l'extension via le Contrôle Center.

## Utilisation
1. Cliquer sur l'icône de l'extension dans le panneau GNOME.
2. Sélectionner "Monter le dossier" pour monter le dossier chiffré.
3. Sélectionner "Démonter le dossier" pour démonter le dossier.

## Configuration
Les chemins par défaut sont :
- Dossier chiffré : `~/Documents/lautreessone_chiffre`
- Dossier clair : `~/Documents/lautreessone_clair`

Pour modifier ces chemins, éditez le fichier `extension.js` et mettez à jour les chemins dans les fonctions `_mountEncFS` et `_unmountEncFS`.

## Tests
Pour exécuter les tests, utilisez les commandes suivantes :
```bash
cd lautreessone-encfs-extension/tests
python3 test_encfs.py
```

## Contribution
Les contributions sont les bienvenues ! Veuillez ouvrir une issue ou une pull request pour toute amélioration ou correction.

## Licence
Ce projet est sous licence MIT. Voir le fichier `LICENCE` pour plus de détails.

## Auteurs
- Clément Bondaz-Sanson

## Remerciements
- GNOME Project pour l'environnement de développement.
- Les contributeurs d'encfs pour l'outil de chiffrement.
