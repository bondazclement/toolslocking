#!/bin/bash

# Script d'installation de l'extension LautreEssone EncFS sécurisé pour Fedora/GNOME 49

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

if [ "$EUID" -eq 0 ]; then
    echo -e "${RED}Erreur : Ce script ne doit pas être exécuté en tant que root. Il installe l'extension pour ton utilisateur.${NC}"
    exit 1
fi

# 1. Vérifier les dépendances
echo -e "${YELLOW}Vérification des dépendances...${NC}"
if ! command -v encfs &> /dev/null; then
    echo -e "${RED}Erreur : encfs n'est pas installé.${NC}"
    read -p "Souhaitez-vous installer encfs ? (y/n) " install_encfs
    if [ "$install_encfs" = "y" ]; then
        sudo dnf install encfs -y
    else
        echo -e "${RED}Installation annulée. encfs est requis.${NC}"
        exit 1
    fi
fi

if ! command -v fusermount &> /dev/null; then
    echo -e "${RED}Erreur : fusermount n'est pas installé (fuse-libs requis).${NC}"
    exit 1
fi

# 2. Créer les dossiers chiffrés par défaut s'ils n'existent pas
echo -e "${YELLOW}Création des dossiers par défaut...${NC}"
mkdir -p ~/Documents/lautreessone_chiffre
mkdir -p ~/Documents/lautreessone_clair

# 3. Préparer l'installation
UUID="lautreessone-encfs@example.com"
EXTENSIONS_DIR="$HOME/.local/share/gnome-shell/extensions"
EXTENSION_DIR="$EXTENSIONS_DIR/$UUID"

echo -e "${YELLOW}Installation de l'extension dans $EXTENSION_DIR...${NC}"
mkdir -p "$EXTENSIONS_DIR"

# Suppression de l'ancienne version
rm -rf "$EXTENSION_DIR"

# Copie du contenu du dossier courant vers le dossier d'extension
cp -r . "$EXTENSION_DIR"

# Vérifier que l'extension est bien copiée
if [ ! -d "$EXTENSION_DIR" ]; then
    echo -e "${RED}Erreur : L'extension n'a pas été copiée correctement.${NC}"
    exit 1
fi

# 4. Activation sécurisée de l'extension
echo -e "${YELLOW}Activation de l'extension...${NC}"
# Commande sécurisée qui n'écrase pas tes autres extensions actives
gnome-extensions enable "$UUID"

echo -e "${GREEN}Installation terminée avec succès !${NC}"
echo -e "${YELLOW}Cependant, ton screenshot montre un crash système.${NC}"
echo -e "${RED}ATTENTION (Wayland) : Tu DOIS te déconnecter de ta session (Fermer la session) et te reconnecter.${NC}"
echo -e "${YELLOW}GNOME ne peut pas recharger proprement ton code tant que l'ancienne version défectueuse est en mémoire.${NC}"
