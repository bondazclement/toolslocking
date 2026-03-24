#!/usr/bin/env python3
"""
Tests automatisés étendus pour l'extension LautreEssone EncFS.
Ce script vérifie le bon fonctionnement des commandes encfs et fusermount,
et couvre des cas d'erreur supplémentaires.
"""

import subprocess
import os
import sys
import tempfile
import shutil

# Chemins par défaut
ENCRYPTED_DIR = os.path.expanduser("~/Documents/lautreessone_chiffre")
CLEAR_DIR = os.path.expanduser("~/Documents/lautreessone_clair")

def test_encfs_installed():
    """Vérifie que encfs est installé."""
    try:
        result = subprocess.run(
            ["encfs", "--version"],
            capture_output=True,
            text=True
        )
        assert result.returncode == 0, "encfs n'est pas installé ou n'est pas dans le PATH."
        print("✓ encfs est installé.")
    except subprocess.CalledProcessError as e:
        print(f"✗ Erreur : {e.stderr}")
        sys.exit(1)

def test_fusermount_installed():
    """Vérifie que fusermount est installé."""
    try:
        result = subprocess.run(
            ["fusermount", "--version"],
            capture_output=True,
            text=True
        )
        assert result.returncode == 0, "fusermount n'est pas installé ou n'est pas dans le PATH."
        print("✓ fusermount est installé.")
    except subprocess.CalledProcessError as e:
        print(f"✗ Erreur : {e.stderr}")
        sys.exit(1)

def test_directories_exist():
    """Vérifie que les dossiers chiffré et clair existent."""
    if not os.path.exists(ENCRYPTED_DIR):
        print(f"✗ Le dossier chiffré {ENCRYPTED_DIR} n'existe pas.")
        sys.exit(1)
    else:
        print(f"✓ Le dossier chiffré {ENCRYPTED_DIR} existe.")
    
    if not os.path.exists(CLEAR_DIR):
        print(f"✗ Le dossier clair {CLEAR_DIR} n'existe pas.")
        sys.exit(1)
    else:
        print(f"✓ Le dossier clair {CLEAR_DIR} existe.")

def test_mount_encfs_with_wrong_password():
    """Teste le montage du dossier chiffré avec un mot de passe incorrect."""
    try:
        result = subprocess.run(
            ["encfs", "--standard", ENCRYPTED_DIR, CLEAR_DIR],
            input="wrongpassword\n",
            capture_output=True,
            text=True
        )
        if result.returncode != 0:
            print("✓ Montage échoué avec un mot de passe incorrect (comportement attendu).")
            return True
        else:
            print("✗ Montage réussi avec un mot de passe incorrect (comportement inattendu).")
            return False
    except subprocess.CalledProcessError as e:
        print(f"✗ Erreur : {e.stderr}")
        return False

def test_mount_encfs_with_correct_password(password):
    """Teste le montage du dossier chiffré avec un mot de passe correct."""
    try:
        result = subprocess.run(
            ["encfs", "--standard", ENCRYPTED_DIR, CLEAR_DIR],
            input=password + "\n",
            capture_output=True,
            text=True
        )
        if result.returncode == 0:
            print("✓ Montage réussi avec un mot de passe correct.")
            return True
        else:
            print(f"✗ Échec du montage : {result.stderr}")
            return False
    except subprocess.CalledProcessError as e:
        print(f"✗ Erreur : {e.stderr}")
        return False

def test_unmount_encfs():
    """Teste le démontage du dossier."""
    try:
        result = subprocess.run(
            ["fusermount", "-u", CLEAR_DIR],
            capture_output=True,
            text=True
        )
        if result.returncode == 0:
            print("✓ Démontage réussi.")
            return True
        else:
            print(f"✗ Échec du démontage : {result.stderr}")
            return False
    except subprocess.CalledProcessError as e:
        print(f"✗ Erreur : {e.stderr}")
        return False

def test_unmount_nonexistent_directory():
    """Teste le démontage d'un dossier non monté."""
    try:
        result = subprocess.run(
            ["fusermount", "-u", "/tmp/nonexistent"],
            capture_output=True,
            text=True
        )
        if result.returncode != 0:
            print("✓ Démontage échoué pour un dossier non monté (comportement attendu).")
            return True
        else:
            print("✗ Démontage réussi pour un dossier non monté (comportement inattendu).")
            return False
    except subprocess.CalledProcessError as e:
        print(f"✗ Erreur : {e.stderr}")
        return False

def test_directories_permissions():
    """Teste les permissions des dossiers."""
    if os.access(ENCRYPTED_DIR, os.R_OK | os.W_OK | os.X_OK):
        print("✓ Permissions correctes pour le dossier chiffré.")
    else:
        print("✗ Permissions incorrectes pour le dossier chiffré.")
        sys.exit(1)
    
    if os.access(CLEAR_DIR, os.R_OK | os.W_OK | os.X_OK):
        print("✓ Permissions correctes pour le dossier clair.")
    else:
        print("✗ Permissions incorrectes pour le dossier clair.")
        sys.exit(1)

def main():
    """Exécute tous les tests."""
    print("Début des tests étendus...")
    
    # Vérifier les dépendances
    test_encfs_installed()
    test_fusermount_installed()
    
    # Vérifier les dossiers
    test_directories_exist()
    test_directories_permissions()
    
    # Demander le mot de passe
    password = input("Entrez le mot de passe pour le dossier chiffré : ")
    
    # Tester le montage avec un mot de passe incorrect
    test_mount_encfs_with_wrong_password()
    
    # Tester le montage avec un mot de passe correct
    if test_mount_encfs_with_correct_password(password):
        # Tester le démontage
        test_unmount_encfs()
    
    # Tester le démontage d'un dossier non monté
    test_unmount_nonexistent_directory()
    
    print("Tests étendus terminés.")

if __name__ == "__main__":
    main()
