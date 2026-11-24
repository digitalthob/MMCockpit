<?php
/**
 * Beim Löschen des Plugins die gespeicherten Werte entfernen.
 */
defined( 'WP_UNINSTALL_PLUGIN' ) || exit;
delete_option( 'mmc_cockpit_data' );
