<?php
/**
 * Shortcodes:
 *   [makermobil_cockpit]                                   ganzes Cockpit mit Tabs (ohne eigenen Kopf/Footer)
 *   [makermobil_cockpit kopf="ja" fuss="ja"]               mit Logo-Leiste und Footer (z. B. für Seiten ohne Theme-Header)
 *   [makermobil_cockpit titel="nein" tab="2026"]           ohne gelben Kopfbereich, Start im Tab 2026
 *   [makermobil_bereich name="plattform"]                  einzelner Bereich
 *   [makermobil_bereich name="stationierung" jahr="2026"]  einzelner Bereich für ein Jahr
 */

defined( 'ABSPATH' ) || exit;

class MMC_Shortcodes {

	private static $data_printed = false;

	public static function init() {
		add_shortcode( 'makermobil_cockpit', array( __CLASS__, 'cockpit' ) );
		add_shortcode( 'makermobil_bereich', array( __CLASS__, 'bereich' ) );
		add_action( 'wp_enqueue_scripts', array( __CLASS__, 'register_assets' ), 5 );
		add_action( 'wp_enqueue_scripts', array( __CLASS__, 'maybe_enqueue_early' ), 20 );
	}

	private static function ver( $rel ) {
		$file = MMC_DIR . $rel;
		return MMC_VERSION . ( is_readable( $file ) ? '.' . filemtime( $file ) : '' );
	}

	/** Skripte und Styles registrieren (Laden erst, wenn ein Shortcode vorkommt). */
	public static function register_assets() {
		if ( wp_script_is( 'mmc-cockpit', 'registered' ) ) {
			return;
		}
		wp_register_style( 'mmc-leaflet', MMC_URL . 'assets/vendor/leaflet/leaflet.css', array(), '1.9.4' );
		wp_register_style( 'mmc-cockpit', MMC_URL . 'assets/css/cockpit.css', array( 'mmc-leaflet' ), self::ver( 'assets/css/cockpit.css' ) );
		wp_register_script( 'mmc-chartjs', MMC_URL . 'assets/vendor/chart.umd.min.js', array(), '4.4.1', true );
		wp_register_script( 'mmc-leaflet', MMC_URL . 'assets/vendor/leaflet/leaflet.js', array(), '1.9.4', true );
		wp_register_script( 'mmc-cockpit', MMC_URL . 'assets/js/cockpit.js', array( 'mmc-chartjs', 'mmc-leaflet' ), self::ver( 'assets/js/cockpit.js' ), true );
	}

	/** Styles früh laden, wenn der Shortcode im Beitragsinhalt steht (vermeidet Flackern). */
	public static function maybe_enqueue_early() {
		if ( ! is_singular() ) {
			return;
		}
		$post = get_post();
		if ( $post && ( has_shortcode( $post->post_content, 'makermobil_cockpit' ) || has_shortcode( $post->post_content, 'makermobil_bereich' ) ) ) {
			self::enqueue();
		}
	}

	public static function enqueue() {
		self::register_assets();
		wp_enqueue_style( 'mmc-cockpit' );
		wp_enqueue_script( 'mmc-cockpit' );
		if ( ! self::$data_printed ) {
			self::$data_printed = true;
			$json               = wp_json_encode( MMC_Data::get(), JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT );
			$config             = wp_json_encode( array( 'base' => MMC_URL ), JSON_UNESCAPED_SLASHES | JSON_HEX_TAG );
			wp_add_inline_script( 'mmc-cockpit', 'window.MM_COCKPIT_DATA = ' . $json . ';window.MM_COCKPIT_CONFIG = ' . $config . ';', 'before' );
		}
	}

	private static function yes( $v ) {
		return in_array( strtolower( trim( (string) $v ) ), array( '1', 'ja', 'yes', 'true', 'an', 'on' ), true ) ? 'ja' : 'nein';
	}

	private static function noscript() {
		return '<noscript><p>Bitte JavaScript aktivieren, um das Makermobil Cockpit anzuzeigen.</p></noscript>';
	}

	/** [makermobil_cockpit] */
	public static function cockpit( $atts ) {
		$a = shortcode_atts(
			array(
				'kopf'    => 'nein',
				'fuss'    => 'nein',
				'titel'   => 'ja',
				'tab'     => '',
				'adresse' => 'ja', // Tabs in der Adresse (#2026) merken
			),
			$atts,
			'makermobil_cockpit'
		);
		self::enqueue();
		return sprintf(
			'<div class="mmc" data-mmc-mount="app" data-mmc-kopf="%s" data-mmc-fuss="%s" data-mmc-hero="%s" data-mmc-hash="%s" data-mmc-tab="%s">%s</div>',
			esc_attr( self::yes( $a['kopf'] ) ),
			esc_attr( self::yes( $a['fuss'] ) ),
			esc_attr( self::yes( $a['titel'] ) ),
			esc_attr( self::yes( $a['adresse'] ) ),
			esc_attr( sanitize_text_field( $a['tab'] ) ),
			self::noscript()
		);
	}

	/** [makermobil_bereich name="…" jahr="…"] */
	public static function bereich( $atts ) {
		$a    = shortcode_atts(
			array(
				'name' => '',
				'jahr' => '',
			),
			$atts,
			'makermobil_bereich'
		);
		$name = sanitize_key( $a['name'] );
		if ( '' === $name ) {
			return current_user_can( 'edit_pages' ) ? '<p><strong>Makermobil Cockpit:</strong> Bitte im Shortcode einen Bereich angeben, z. B. [makermobil_bereich name="plattform"].</p>' : '';
		}
		self::enqueue();
		return sprintf(
			'<div class="mmc" data-mmc-mount="block" data-mmc-block="%s" data-mmc-jahr="%s">%s</div>',
			esc_attr( $name ),
			esc_attr( sanitize_text_field( $a['jahr'] ) ),
			self::noscript()
		);
	}
}
