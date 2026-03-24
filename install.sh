#!/bin/bash

# Script d'installation de l'extension LautreEssone EncFS
# Ce script installe l'extension GNOME Shell pour monter/démonter un dossier chiffré avec encfs.

# Couleurs pour l'affichage
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Vérifier si l'utilisateur est root
if [ "$EUID" -eq 0 ]; then
    echo -e "${RED}Erreur : Ce script ne doit pas être exécuté en tant que root.${NC}"
    exit 1
fi

# Vérifier les dépendances
 echo -e "${YELLOW}Vérification des dépendances...${NC}"
if ! command -v encfs &> /dev/null; then
    echo -e "${RED}Erreur : encfs n'est pas installé.${NC}"
    read -p "Souhaitez-vous installer encfs ? (y/n) " install_encfs
    if [ "$install_encfs" = "y" ]; then
        sudo dnf install encfs -y
    else
        exit 1
    fi
fi

if ! command -v fusermount &> /dev/null; then
    echo -e "${RED}Erreur : fusermount n'est pas installé.${NC}"
    read -p "Souhaitez-vous installer fuse ? (y/n) " install_fuse
    if [ "$install_fuse" = "y" ]; then
        sudo dnf install fuse -y
    else
        exit 1
    fi
fi

# Créer les dossiers par défaut si ils n'existent pas
echo -e "${YELLOW}Création des dossiers par défaut...${NC}"
mkdir -p ~/Documents/lautreessone_chiffre
mkdir -p ~/Documents/lautreessone_clair

# Créer le répertoire des extensions GNOME s'il n'existe pas
EXTENSIONS_DIR="$HOME/.local/share/gnome-shell/extensions"
mkdir -p "$EXTENSIONS_DIR"

# Copier l'extension dans le répertoire des extensions GNOME
echo -e "${YELLOW}Installation de l'extension...${NC}"
EXTENSION_DIR="$EXTENSIONS_DIR/lautreessone-encfs@example.com"
rm -rf "$EXTENSION_DIR"
cp -r "$(dirname "$0")" "$EXTENSION_DIR"

# Vérifier que l'extension est bien copiée
if [ ! -d "$EXTENSION_DIR" ]; then
    echo -e "${RED}Erreur : L'extension n'a pas été copiée correctement.${NC}"
    exit 1
fi

# Activer l'extension
echo -e "${YELLOW}Activation de l'extension...${NC}"
gsettings set org.gnome.shell enabled-extensions "['lautreessone-encfs@example.com']"

# Redémarrer GNOME Shell
echo -e "${YELLOW}Redémarrage de GNOME Shell...${NC}"
busctl --user call org.gnome.Shell /org/gnome/Shell org.gnome.Shell Eval s 'Meta.restart("Restarting…")'

# Afficher un message de succès
echo -e "${GREEN}Installation terminée avec succès !${NC}"
echo -e "${YELLOW}L'extension LautreEssone EncFS est maintenant active.${NC}"
echo -e "${YELLOW}Vous pouvez maintenant monter/démonter votre dossier chiffré via l'icône dans le panneau GNOME.${NC}"
