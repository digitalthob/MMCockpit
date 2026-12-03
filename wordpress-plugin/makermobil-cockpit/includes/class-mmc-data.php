<?php
/**
 * Datenhaltung: alle Werte des Cockpits liegen in einer WordPress-Option.
 * Ohne gespeicherte Werte gelten die mitgelieferten Startwerte (data/default-data.json).
 */

defined( 'ABSPATH' ) || exit;

class MMC_Data {

	const OPTION = 'mmc_cockpit_data';

	/** Mitgelieferte Startwerte. */
	public static function defaults() {
		static $defaults = null;
		if ( null === $defaults ) {
			$file     = MMC_DIR . 'data/default-data.json';
			$json     = is_readable( $file ) ? file_get_contents( $file ) : ''; // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- lokale Datei im Plugin-Ordner, kein Netzabruf
			$defaults = json_decode( (string) $json, true );
			if ( ! is_array( $defaults ) ) {
				$defaults = array();
			}
		}
		return $defaults;
	}

	/** Aktuelle Werte (gespeichert, fehlende Bereiche aus den Startwerten ergänzt). */
	public static function get() {
		$saved = get_option( self::OPTION, null );
		if ( ! is_array( $saved ) ) {
			return self::defaults();
		}
		return $saved + self::defaults();
	}

	public static function save( array $data ) {
		update_option( self::OPTION, $data, false );
	}

	public static function reset() {
		delete_option( self::OPTION );
	}

	public static function has_custom() {
		return is_array( get_option( self::OPTION, null ) );
	}

	/** Wert über einen Pfad wie array( 'phasen', 2, 'workshops', 'ist' ) lesen. */
	public static function get_path( $data, array $path ) {
		foreach ( $path as $seg ) {
			if ( ! is_array( $data ) || ! array_key_exists( $seg, $data ) ) {
				return null;
			}
			$data = $data[ $seg ];
		}
		return $data;
	}

	/** Wert über einen Pfad setzen (legt Zwischenebenen an). */
	public static function set_path( $data, array $path, $value ) {
		if ( empty( $path ) ) {
			return $value;
		}
		if ( ! is_array( $data ) ) {
			$data = array();
		}
		$seg          = array_shift( $path );
		$data[ $seg ] = self::set_path( isset( $data[ $seg ] ) ? $data[ $seg ] : null, $path, $value );
		return $data;
	}

	/** Index einer Phase anhand ihres Schlüssels (z. B. "2026"). */
	public static function phase_index( $data, $key ) {
		foreach ( (array) ( isset( $data['phasen'] ) ? $data['phasen'] : array() ) as $i => $p ) {
			if ( isset( $p['key'] ) && (string) $p['key'] === (string) $key ) {
				return $i;
			}
		}
		return null;
	}
}
