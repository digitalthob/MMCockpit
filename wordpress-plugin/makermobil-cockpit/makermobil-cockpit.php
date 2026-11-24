<?php
/**
 * Plugin Name:       Makermobil Cockpit
 * Plugin URI:        https://makermobil.de
 * Description:       Bilanz der Innovationsphase und Ausblick der Makermobile als Cockpit. Ganz per [makermobil_cockpit] oder in einzelnen Bereichen per [makermobil_bereich name="…"] einbindbar. Alle Werte unter „Makermobil Cockpit“ im Backend pflegbar.
 * Version:           1.0.0
 * Requires at least: 6.0
 * Requires PHP:      7.4
 * Author:            Team Makermobil · Landesmedienzentrum Baden-Württemberg
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       makermobil-cockpit
 */

defined( 'ABSPATH' ) || exit;

define( 'MMC_VERSION', '1.0.0' );
define( 'MMC_FILE', __FILE__ );
define( 'MMC_DIR', plugin_dir_path( __FILE__ ) );
define( 'MMC_URL', plugin_dir_url( __FILE__ ) );

require_once MMC_DIR . 'includes/class-mmc-data.php';
require_once MMC_DIR . 'includes/class-mmc-schema.php';
require_once MMC_DIR . 'includes/class-mmc-shortcodes.php';

MMC_Shortcodes::init();

if ( is_admin() ) {
	require_once MMC_DIR . 'includes/class-mmc-admin.php';
	MMC_Admin::init();
}
