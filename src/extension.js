const { Gio, GLib, St, Gtk } = imports.gi;
const Main = imports.ui.main;
const PanelMenu = imports.ui.panelMenu;
const PopupMenu = imports.ui.popupMenu;

let encfsExtension;

function init() {
    encfsExtension = new EncFSExtension();
}

function enable() {
    Main.panel.addToStatusArea('lautreessone-encfs', encfsExtension);
}

function disable() {
    encfsExtension.destroy();
    encfsExtension = null;
}

const EncFSExtension = class extends PanelMenu.Button {
    constructor() {
        super(0.0, 'LautreEssone EncFS', false);
        
        // Ajouter une icône (optionnel)
        let icon = new St.Icon({
            icon_name: 'folder-encrypted-symbolic',
            style_class: 'system-status-icon'
        });
        this.add_actor(icon);
        
        // Ajouter un menu pour monter/démonter
        this._addMenuItems();
    }

    _addMenuItems() {
        // Bouton pour monter
        let mountItem = new PopupMenu.PopupMenuItem('Monter le dossier');
        mountItem.connect('activate', () => this._showPasswordDialog('mount'));
        this.menu.addMenuItem(mountItem);
        
        // Bouton pour démonter
        let unmountItem = new PopupMenu.PopupMenuItem('Démonter le dossier');
        unmountItem.connect('activate', () => this._unmountEncFS());
        this.menu.addMenuItem(unmountItem);
    }

    _showPasswordDialog(action) {
        let dialog = new Gtk.MessageDialog({
            text: 'Mot de passe requis',
            secondary_text: 'Veuillez entrer le mot de passe pour monter le dossier chiffré.',
            buttons: Gtk.ButtonsType.OK_CANCEL,
            message_type: Gtk.MessageType.QUESTION
        });
        
        let passwordEntry = new Gtk.Entry({
            visibility: false,
            placeholder_text: 'Mot de passe'
        });
        dialog.get_content_area().add(passwordEntry);
        dialog.show_all();
        
        dialog.connect('response', (widget, response) => {
            if (response === Gtk.ResponseType.OK) {
                let password = passwordEntry.get_text();
                if (action === 'mount') {
                    this._mountEncFS(password);
                }
            }
            dialog.destroy();
        });
    }

    _showErrorDialog(message) {
        let dialog = new Gtk.MessageDialog({
            text: 'Erreur',
            secondary_text: message,
            buttons: Gtk.ButtonsType.OK,
            message_type: Gtk.MessageType.ERROR
        });
        dialog.show_all();
        dialog.connect('response', (widget, response) => {
            dialog.destroy();
        });
    }

    _mountEncFS(password) {
        try {
            // Exécuter la commande encfs avec le mot de passe
            let subprocess = new Gio.Subprocess({
                argv: ['encfs', '--standard', GLib.get_home_dir() + '/Documents/lautreessone_chiffre', GLib.get_home_dir() + '/Documents/lautreessone_clair'],
                flags: Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_PIPE
            });
            subprocess.init(null);
            
            // Écrire le mot de passe dans stdin
            let stdin = subprocess.get_stdin_pipe();
            stdin.write(password + '\n');
            stdin.close(null);
            
            // Attendre la fin du processus
            let success = subprocess.wait_check(null);
            if (success) {
                this._showErrorDialog('Dossier monté avec succès.');
            } else {
                this._showErrorDialog('Échec du montage. Vérifiez le mot de passe ou les dossiers.');
            }
        } catch (e) {
            this._showErrorDialog('Erreur : ' + e.message);
        }
    }

    _unmountEncFS() {
        try {
            // Vérifier si le dossier est monté
            let isMounted = this._checkIfMounted();
            if (!isMounted) {
                this._showErrorDialog('Le dossier n\'est pas monté.');
                return;
            }
            
            // Exécuter la commande fusermount
            let subprocess = new Gio.Subprocess({
                argv: ['fusermount', '-u', GLib.get_home_dir() + '/Documents/lautreessone_clair'],
                flags: Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_PIPE
            });
            subprocess.init(null);
            
            // Attendre la fin du processus
            let success = subprocess.wait_check(null);
            if (success) {
                this._showErrorDialog('Dossier démonter avec succès.');
            } else {
                this._showErrorDialog('Échec du démontage. Vérifiez que le dossier est monté.');
            }
        } catch (e) {
            this._showErrorDialog('Erreur : ' + e.message);
        }
    }

    _checkIfMounted() {
        try {
            let subprocess = new Gio.Subprocess({
                argv: ['mount'],
                flags: Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_PIPE
            });
            subprocess.init(null);
            
            let [, stdout, ] = subprocess.communicate_utf8(null, null);
            return stdout.includes('lautreessone_clair');
        } catch (e) {
            this._showErrorDialog('Erreur lors de la vérification du montage : ' + e.message);
            return false;
        }
    }
};