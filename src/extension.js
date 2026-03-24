import GObject from 'gi://GObject';
import St from 'gi://St';
import Clutter from 'gi://Clutter';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';
import { ModalDialog } from 'resource:///org/gnome/shell/ui/modalDialog.js';
import { Extension } from 'resource:///org/gnome/shell/extensions/extension.js';

// Chemins des dossiers (utilise le dossier personnel dynamiquement)
const HOME_DIR = GLib.get_home_dir();
const DIR_CIPHER = `${HOME_DIR}/Documents/lautreessone_chiffre`;
const DIR_CLEAR = `${HOME_DIR}/Documents/lautreessone_clair`;

/**
 * Boîte de dialogue native GNOME Shell pour le mot de passe.
 * Compatible avec GNOME 45+. N'utilise PAS GTK, mais l'API St native.
 */
const PasswordDialog = GObject.registerClass(
class PasswordDialog extends ModalDialog {
    _init(onPasswordSubmitted) {
        super._init({ styleClass: 'prompt-dialog' });

        let mainContentBox = new St.BoxLayout({
            style_class: 'prompt-dialog-main-layout',
            vertical: true,
        });
        this.contentLayout.add_child(mainContentBox);

        let label = new St.Label({
            text: 'Mot de passe pour LautreEssone EncFS :',
            style_class: 'prompt-dialog-headline',
        });
        mainContentBox.add_child(label);

        // Champ de texte caché pour le mot de passe
        this._entry = new St.Entry({
            style_class: 'prompt-dialog-password-entry',
            can_focus: true,
        });
        this._entry.clutter_text.set_password_char('\u25cf'); // Caractère point (caché)
        mainContentBox.add_child(this._entry);

        this.setInitialKeyFocus(this._entry);

        // Bouton Annuler
        this.addButton({
            label: 'Annuler',
            action: () => this.close(),
            key: Clutter.KEY_Escape,
        });

        // Bouton Monter (par défaut sur Entrée)
        this.addButton({
            label: 'Monter',
            action: () => {
                let pwd = this._entry.get_text();
                this.close();
                onPasswordSubmitted(pwd);
            },
            default: true,
        });
    }
});

/**
 * L'indicateur (icône) qui apparaît dans la barre supérieure.
 */
const EncFSIndicator = GObject.registerClass(
class EncFSIndicator extends PanelMenu.Button {
    _init() {
        super._init(0.0, 'LautreEssone EncFS');

        // Création de l'icône de cadenas
        let icon = new St.Icon({
            icon_name: 'folder-encrypted-symbolic',
            style_class: 'system-status-icon',
        });
        this.add_child(icon);

        // Ajout des entrées du menu contextuel
        this._mountItem = new PopupMenu.PopupMenuItem('Monter le dossier');
        this._mountItem.connect('activate', () => this._showPasswordDialog());
        this.menu.addMenuItem(this._mountItem);

        this._unmountItem = new PopupMenu.PopupMenuItem('Démonter le dossier');
        this._unmountItem.connect('activate', () => this._unmountEncFS());
        this.menu.addMenuItem(this._unmountItem);
    }

    _showPasswordDialog() {
        let dialog = new PasswordDialog((pwd) => this._mountEncFS(pwd));
        dialog.open();
    }

    /**
     * Monte le dossier chiffré en utilisant Gio.Subprocess.
     * C'est ASYNCHRONE et non-bloquant pour l'interface de GNOME.
     */
    _mountEncFS(password) {
        try {
            // Commande sécurisée : --stdinpass pour ne pas afficher le MDP dans les logs
            let subprocess = new Gio.Subprocess({
                argv: ['encfs', '--standard', '--stdinpass', DIR_CIPHER, DIR_CLEAR],
                flags: Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_PIPE | Gio.SubprocessFlags.STDIN_PIPE
            });
            
            subprocess.init(null);
            
            // Écrit le MDP de manière asynchrone sur stdin et lit la sortie
            subprocess.communicate_utf8_async(password + '\n', null, (proc, res) => {
                try {
                    let [, stdout, stderr] = proc.communicate_utf8_finish(res);
                    if (proc.get_successful()) {
                        Main.notify('LautreEssone', 'Dossier monté avec succès.');
                    } else {
                        Main.notifyError('Erreur de montage', stderr || 'Mot de passe incorrect ou erreur réseau.');
                    }
                } catch (e) {
                    Main.notifyError('Erreur', e.message);
                }
            });
        } catch (e) {
            Main.notifyError('Erreur fatale', e.message);
        }
    }

    /**
     * Démonte le dossier chiffré en utilisant fusermount -u. Asynchrone.
     */
    _unmountEncFS() {
        try {
            let subprocess = new Gio.Subprocess({
                argv: ['fusermount', '-u', DIR_CLEAR],
                flags: Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_PIPE
            });
            
            subprocess.init(null);
            
            subprocess.communicate_utf8_async(null, null, (proc, res) => {
                try {
                    let [, stdout, stderr] = proc.communicate_utf8_finish(res);
                    if (proc.get_successful()) {
                        Main.notify('LautreEssone', 'Dossier démonté avec succès.');
                    } else {
                        Main.notifyError('Erreur de démontage', stderr || 'Le dossier n\'est probablement pas monté.');
                    }
                } catch (e) {
                    Main.notifyError('Erreur', e.message);
                }
            });
        } catch (e) {
            Main.notifyError('Erreur fatale', e.message);
        }
    }
});

/**
 * Classe principale de l'extension, exportée pour GNOME 45+.
 */
export default class LautreEssoneExtension extends Extension {
    enable() {
        this._indicator = new EncFSIndicator();
        // Ajoute l'icône à la zone d'état (Status Area) de la barre supérieure (Panel)
        Main.panel.addToStatusArea(this.uuid, this._indicator);
    }

    disable() {
        if (this._indicator) {
            this._indicator.destroy();
            this._indicator = null;
        }
    }
}
