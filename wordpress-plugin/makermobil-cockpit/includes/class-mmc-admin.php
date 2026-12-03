<?php
/**
 * Backend-Seite „Makermobil Cockpit“: Werte pflegen, Shortcodes kopieren,
 * Import/Export und Vorschau.
 */

defined( 'ABSPATH' ) || exit;

class MMC_Admin {

	const SLUG = 'makermobil-cockpit';

	public static function init() {
		add_action( 'admin_menu', array( __CLASS__, 'menu' ) );
		add_action( 'admin_enqueue_scripts', array( __CLASS__, 'assets' ) );
		add_action( 'admin_post_mmc_save', array( __CLASS__, 'handle_save' ) );
		add_action( 'admin_post_mmc_import', array( __CLASS__, 'handle_import' ) );
		add_action( 'admin_post_mmc_reset', array( __CLASS__, 'handle_reset' ) );
		add_filter( 'plugin_action_links_' . plugin_basename( MMC_FILE ), array( __CLASS__, 'action_links' ) );
	}

	/** Wer darf die Werte pflegen? Standard: Redakteur:innen und Admins. */
	public static function cap() {
		return apply_filters( 'mmc_capability', 'edit_pages' );
	}

	public static function url( $tab = 'uebersicht', $args = array() ) {
		return add_query_arg(
			array_merge(
				array(
					'page' => self::SLUG,
					'tab'  => $tab,
				),
				$args
			),
			admin_url( 'admin.php' )
		);
	}

	public static function action_links( $links ) {
		array_unshift( $links, '<a href="' . esc_url( self::url() ) . '">Werte & Shortcodes</a>' );
		return $links;
	}

	public static function menu() {
		add_menu_page( 'Makermobil Cockpit', 'Makermobil Cockpit', self::cap(), self::SLUG, array( __CLASS__, 'page' ), 'dashicons-chart-area', 30 );
	}

	private static function current_tab() {
		$tab      = isset( $_GET['tab'] ) ? sanitize_key( wp_unslash( $_GET['tab'] ) ) : 'uebersicht'; // phpcs:ignore WordPress.Security.NonceVerification -- nur Anzeige/Navigation im Backend, keine Datenänderung
		$sections = MMC_Schema::sections();
		return isset( $sections[ $tab ] ) ? $tab : 'uebersicht';
	}

	public static function assets( $hook ) {
		if ( 'toplevel_page_' . self::SLUG !== $hook ) {
			return;
		}
		wp_enqueue_style( 'mmc-admin', MMC_URL . 'admin/admin.css', array(), MMC_VERSION . '.' . filemtime( MMC_DIR . 'admin/admin.css' ) );
		wp_enqueue_script( 'mmc-admin', MMC_URL . 'admin/admin.js', array(), MMC_VERSION . '.' . filemtime( MMC_DIR . 'admin/admin.js' ), true );
		if ( 'vorschau' === self::current_tab() ) {
			MMC_Shortcodes::enqueue();
		}
	}

	/* ── Seite ─────────────────────────────────────────────────────── */

	public static function page() {
		if ( ! current_user_can( self::cap() ) ) {
			wp_die( 'Keine Berechtigung.' );
		}
		$tab      = self::current_tab();
		$sections = MMC_Schema::sections();
		$data     = MMC_Data::get();
		echo '<div class="wrap mmc-admin">';
		echo '<h1 class="mmc-admin-title"><span class="mmc-admin-hex"></span>Makermobil Cockpit</h1>';
		self::notices();
		echo '<nav class="nav-tab-wrapper mmc-nav">';
		foreach ( $sections as $key => $s ) {
			printf( '<a href="%s" class="nav-tab%s">%s</a>', esc_url( self::url( $key ) ), $key === $tab ? ' nav-tab-active' : '', esc_html( $s['title'] ) );
		}
		echo '</nav>';

		if ( 'uebersicht' === $tab ) {
			self::page_overview( $data );
		} elseif ( 'daten' === $tab ) {
			self::page_data( $data );
		} elseif ( 'vorschau' === $tab ) {
			self::page_preview();
		} else {
			self::page_section( $tab, $sections[ $tab ], $data );
		}
		echo '</div>';
	}

	private static function notices() {
		$msg = isset( $_GET['mmc_msg'] ) ? sanitize_key( wp_unslash( $_GET['mmc_msg'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification -- nur Anzeige/Navigation im Backend, keine Datenänderung
		$map = array(
			'saved'    => array( 'success', 'Gespeichert. Die Änderungen sind sofort auf der Website sichtbar (ggf. Seiten-Cache leeren).' ),
			'imported' => array( 'success', 'Import abgeschlossen.' ),
			'reset'    => array( 'success', 'Alle Werte wurden auf die mitgelieferten Startwerte zurückgesetzt.' ),
			'error'    => array( 'error', ( get_transient( 'mmc_error_' . get_current_user_id() ) ? get_transient( 'mmc_error_' . get_current_user_id() ) : 'Es ist ein Fehler aufgetreten.' ) ),
		);
		if ( isset( $map[ $msg ] ) ) {
			printf( '<div class="notice notice-%s is-dismissible"><p>%s</p></div>', esc_attr( $map[ $msg ][0] ), esc_html( $map[ $msg ][1] ) );
		}
	}

	/** Shortcode-Feld mit Kopier-Button. */
	private static function sc_field( $code ) {
		return sprintf(
			'<span class="mmc-sc"><input type="text" readonly value="%1$s" size="%2$d" aria-label="Shortcode %1$s" onclick="this.select()"><button type="button" class="button mmc-copy" data-code="%1$s">Kopieren</button></span>',
			esc_attr( $code ),
			mb_strlen( $code ) + 1
		);
	}

	/* ── Übersicht ─────────────────────────────────────────────────── */

	private static function page_overview( $data ) {
		echo '<div class="mmc-box mmc-intro">';
		echo '<h2>So bindest du das Cockpit ein</h2>';
		echo '<ol><li>Seite anlegen oder öffnen (Elementor oder Block-Editor).</li>';
		echo '<li>Einen Shortcode von dieser Seite kopieren und einfügen – in Elementor mit dem Widget <strong>„Shortcode“</strong>, im Block-Editor mit dem Block <strong>„Shortcode“</strong>.</li>';
		echo '<li>Werte in den Reitern oben ändern und speichern – das Cockpit zeigt sie sofort an.</li></ol>';
		echo '<p class="description">Tipp: Für das ganze Cockpit eine Seite in voller Breite verwenden (Elementor: Layout „Elementor Volle Breite“).</p>';
		echo '</div>';

		echo '<div class="mmc-box"><h2>Ganzes Cockpit</h2><table class="widefat striped mmc-sc-table"><tbody>';
		$variants = array(
			array( '[makermobil_cockpit]', 'Ganzes Cockpit mit gelbem Kopfbereich und Tabs – ohne eigene Logo-Leiste und ohne Footer (die liefert die Website).' ),
			array( '[makermobil_cockpit titel="nein"]', 'Ohne gelben Kopfbereich – beginnt direkt mit den Tabs.' ),
			array( '[makermobil_cockpit tab="2026"]', 'Startet im Tab 2026 (möglich: 2023/24, 2025, 2026, 2027).' ),
			array( '[makermobil_cockpit kopf="ja" fuss="ja"]', 'Mit eigener Logo-Leiste und Förderer-Footer – nur für Seiten ohne Website-Kopf/-Fuß (z. B. „Elementor Canvas“).' ),
		);
		foreach ( $variants as $v ) {
			echo '<tr><td class="mmc-sc-col">' . self::sc_field( $v[0] ) . '</td><td>' . esc_html( $v[1] ) . '</td></tr>'; // phpcs:ignore WordPress.Security.EscapeOutput -- sc_field() maskiert alle Werte intern mit esc_attr()
		}
		echo '</tbody></table></div>';

		echo '<div class="mmc-box"><h2>Einzelne Bereiche</h2><p class="description">Jeder Bereich lässt sich einzeln an beliebiger Stelle einbauen – auch mehrere auf derselben Seite.</p>';
		echo '<table class="widefat striped mmc-sc-table"><thead><tr><th>Bereich</th><th>Shortcode(s)</th></tr></thead><tbody>';
		foreach ( MMC_Schema::blocks( $data ) as $name => $b ) {
			echo '<tr><td><strong>' . esc_html( $b['label'] ) . '</strong><br><span class="description">' . esc_html( $b['desc'] ) . '</span></td><td>';
			foreach ( $b['jahr'] as $j ) {
				echo self::sc_field( MMC_Schema::shortcode( $name, $j ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- sc_field() maskiert alle Werte intern mit esc_attr()
			}
			echo '</td></tr>';
		}
		echo '</tbody></table></div>';
	}

	/* ── Reiter mit Feldern ────────────────────────────────────────── */

	private static function page_section( $key, $s, $data ) {
		$base = MMC_Schema::base_path( $key, $data );
		if ( null === $base ) {
			echo '<div class="notice notice-error"><p>Für diesen Reiter wurden keine Daten gefunden. Unter „Import / Export“ kannst du die Startwerte wiederherstellen.</p></div>';
			return;
		}
		$values = MMC_Data::get_path( $data, $base );
		$values = is_array( $values ) ? $values : array();

		if ( ! empty( $s['intro'] ) ) {
			echo '<p class="mmc-section-intro">' . esc_html( $s['intro'] ) . '</p>';
		}
		if ( ! empty( $s['shortcodes'] ) ) {
			echo '<div class="mmc-box mmc-sc-box"><h3>Shortcodes für diesen Bereich</h3><div class="mmc-sc-list">';
			$blocks = MMC_Schema::blocks( $data );
			foreach ( $s['shortcodes'] as $sc ) {
				$label = 'cockpit' === $sc[0] ? 'Ganzes Cockpit' : ( isset( $blocks[ $sc[0] ]['label'] ) ? $blocks[ $sc[0] ]['label'] : $sc[0] );
				echo '<div class="mmc-sc-item"><span class="mmc-sc-label">' . esc_html( $label . ( $sc[1] ? ' · ' . $sc[1] : '' ) ) . '</span>' . self::sc_field( MMC_Schema::shortcode( $sc[0], $sc[1] ) ) . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput -- sc_field() maskiert alle Werte intern mit esc_attr()
			}
			echo '</div></div>';
		}

		echo '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '" class="mmc-form">';
		echo '<input type="hidden" name="action" value="mmc_save"><input type="hidden" name="section" value="' . esc_attr( $key ) . '">';
		wp_nonce_field( 'mmc_save_' . $key );

		$open = false;
		foreach ( $s['fields'] as $f ) {
			if ( 'heading' === $f['type'] ) {
				if ( $open ) {
					echo '</tbody></table></div>';
				}
				echo '<div class="mmc-box"><h2>' . esc_html( $f['label'] ) . '</h2><table class="form-table" role="presentation"><tbody>';
				$open = true;
				continue;
			}
			if ( in_array( $f['type'], array( 'repeater', 'map_repeater' ), true ) ) {
				if ( $open ) {
					echo '</tbody></table></div>';
					$open = false;
				}
				$val = MMC_Data::get_path( $values, explode( '.', $f['key'] ) );
				echo '<div class="mmc-box"><h2>' . esc_html( $f['label'] ) . '</h2>';
				if ( ! empty( $f['help'] ) ) {
					echo '<p class="description">' . esc_html( $f['help'] ) . '</p>';
				}
				self::repeater( $f, $val, $data );
				echo '</div>';
				continue;
			}
			if ( ! $open ) {
				echo '<div class="mmc-box"><table class="form-table" role="presentation"><tbody>';
				$open = true;
			}
			$path = explode( '.', $f['key'] );
			$val  = MMC_Data::get_path( $values, $path );
			$id   = 'mmc-' . sanitize_key( implode( '-', $path ) );
			echo '<tr><th scope="row"><label for="' . esc_attr( $id ) . '">' . esc_html( $f['label'] ) . '</label></th><td>';
			self::input( $f, $val, self::name( $path ), $id, $data );
			if ( ! empty( $f['help'] ) ) {
				echo '<p class="description">' . esc_html( $f['help'] ) . '</p>';
			}
			echo '</td></tr>';
		}
		if ( $open ) {
			echo '</tbody></table></div>';
		}
		echo '<div class="mmc-savebar"><button type="submit" class="button button-primary button-large">Speichern</button> <a class="button button-large" href="' . esc_url( self::url( 'vorschau' ) ) . '">Vorschau ansehen</a></div>';
		echo '</form>';
	}

	private static function name( array $path ) {
		return 'mmc[' . implode( '][', array_map( 'strval', $path ) ) . ']';
	}

	/** Ein einzelnes Eingabefeld ausgeben. */
	private static function input( $f, $val, $name, $id, $data ) {
		$size = isset( $f['size'] ) ? $f['size'] : 'regular';
		switch ( $f['type'] ) {
			case 'textarea':
				printf( '<textarea name="%s" id="%s" rows="3" class="large-text">%s</textarea>', esc_attr( $name ), esc_attr( $id ), esc_textarea( (string) $val ) );
				break;
			case 'number':
				printf( '<input type="text" inputmode="decimal" name="%s" id="%s" value="%s" class="mmc-num mmc-%s" placeholder="—">', esc_attr( $name ), esc_attr( $id ), esc_attr( is_numeric( $val ) ? (string) $val : '' ), esc_attr( $size ) );
				break;
			case 'checkbox':
				printf( '<input type="hidden" name="%1$s" value=""><label class="mmc-check"><input type="checkbox" name="%1$s" id="%2$s" value="1"%3$s> ja</label>', esc_attr( $name ), esc_attr( $id ), checked( ! empty( $val ), true, false ) );
				break;
			case 'color':
				$c = is_string( $val ) && preg_match( '/^#[0-9a-f]{6}$/i', $val ) ? $val : '#A8A8A8';
				printf( '<input type="color" name="%s" id="%s" value="%s" class="mmc-color">', esc_attr( $name ), esc_attr( $id ), esc_attr( $c ) );
				break;
			case 'date':
				printf( '<input type="date" name="%s" id="%s" value="%s">', esc_attr( $name ), esc_attr( $id ), esc_attr( (string) $val ) );
				break;
			case 'month':
				printf( '<input type="month" name="%s" id="%s" value="%s" placeholder="JJJJ-MM" pattern="\d{4}-\d{2}" class="mmc-month">', esc_attr( $name ), esc_attr( $id ), esc_attr( (string) $val ) );
				break;
			case 'select':
				$opts = MMC_Schema::resolve_options( $f['options'], $data );
				$cur  = (string) $val;
				if ( '' !== $cur && ! array_key_exists( $cur, $opts ) ) {
					$opts = array( $cur => $cur . ' (nicht mehr vorhanden)' ) + $opts;
				}
				printf( '<select name="%s" id="%s">', esc_attr( $name ), esc_attr( $id ) );
				foreach ( $opts as $k => $label ) {
					printf( '<option value="%s"%s>%s</option>', esc_attr( $k ), selected( $cur, (string) $k, false ), esc_html( $label ) );
				}
				echo '</select>';
				break;
			case 'csv':
				printf( '<input type="text" name="%s" id="%s" value="%s" class="regular-text">', esc_attr( $name ), esc_attr( $id ), esc_attr( implode( ', ', (array) $val ) ) );
				break;
			case 'coords':
				$lat = is_array( $val ) && isset( $val[0] ) ? $val[0] : '';
				$lng = is_array( $val ) && isset( $val[1] ) ? $val[1] : '';
				printf( '<span class="mmc-coords"><input type="text" inputmode="decimal" name="%1$s[0]" value="%2$s" placeholder="48.77" aria-label="Breite"><input type="text" inputmode="decimal" name="%1$s[1]" value="%3$s" placeholder="9.18" aria-label="Länge"></span>', esc_attr( $name ), esc_attr( (string) $lat ), esc_attr( (string) $lng ) );
				break;
			case 'numlist':
				$labels = 'mm' === $f['labels'] ? array_values(
					array_map(
						function ( $m ) {
							return isset( $m['name'] ) ? $m['name'] : '';
						},
						(array) $data['makermobile']
					)
				) : $f['labels'];
				echo '<div class="mmc-numlist">';
				foreach ( $labels as $i => $label ) {
					$v = is_array( $val ) && isset( $val[ $i ] ) && is_numeric( $val[ $i ] ) ? (string) $val[ $i ] : '';
					printf( '<label><span>%s</span><input type="text" inputmode="decimal" name="%s[%d]" value="%s" placeholder="—"></label>', esc_html( $label ), esc_attr( $name ), (int) $i, esc_attr( $v ) );
				}
				echo '</div>';
				break;
			default:
				printf( '<input type="text" name="%s" id="%s" value="%s" class="%s">', esc_attr( $name ), esc_attr( $id ), esc_attr( is_scalar( $val ) ? (string) $val : '' ), 'small' === $size ? 'mmc-small' : 'regular-text' );
		}
	}

	/** Tabelle mit hinzufügbaren / entfernbaren Zeilen. */
	private static function repeater( $f, $val, $data ) {
		$rows = array();
		if ( 'map_repeater' === $f['type'] ) {
			foreach ( (array) $val as $k => $r ) {
				$rows[] = array_merge( array( '_key' => $k ), (array) $r );
			}
		} else {
			$rows = array_values( (array) $val );
		}
		$base = array( $f['key'] );
		echo '<div class="mmc-repeater" data-key="' . esc_attr( $f['key'] ) . '"><table class="widefat mmc-rep-table"><thead><tr>';
		foreach ( $f['fields'] as $sub ) {
			echo '<th>' . esc_html( $sub['label'] ) . '</th>';
		}
		echo '<th class="mmc-rep-actions"><span class="screen-reader-text">Aktionen</span></th></tr></thead><tbody>';
		foreach ( $rows as $i => $row ) {
			self::repeater_row( $f, $row, $base, (string) $i, $data );
		}
		echo '</tbody></table>';
		echo '<template class="mmc-rep-tpl">';
		self::repeater_row( $f, array(), $base, '__i__', $data );
		echo '</template>';
		echo '<p><button type="button" class="button mmc-rep-add">+ ' . esc_html( isset( $f['add'] ) ? $f['add'] : 'Zeile hinzufügen' ) . '</button> <span class="description">' . count( $rows ) . ' Einträge</span></p></div>';
	}

	private static function repeater_row( $f, $row, $base, $i, $data ) {
		echo '<tr class="mmc-rep-row">';
		foreach ( $f['fields'] as $sub ) {
			$path = array_merge( $base, array( $i, $sub['key'] ) );
			$id   = 'mmc-' . sanitize_key( implode( '-', $path ) );
			echo '<td data-label="' . esc_attr( $sub['label'] ) . '">';
			self::input( $sub, isset( $row[ $sub['key'] ] ) ? $row[ $sub['key'] ] : null, self::name( $path ), $id, $data );
			echo '</td>';
		}
		echo '<td class="mmc-rep-actions"><button type="button" class="button-link mmc-rep-up" title="nach oben">↑</button><button type="button" class="button-link mmc-rep-down" title="nach unten">↓</button><button type="button" class="button-link mmc-rep-del" title="entfernen">✕</button></td></tr>';
	}

	/* ── Import / Export ───────────────────────────────────────────── */

	private static function page_data( $data ) {
		$json = wp_json_encode( $data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES );
		echo '<div class="mmc-box"><h2>Export</h2><p class="description">Alle Werte als JSON-Datei – zur Sicherung oder um sie auf eine andere Website zu übertragen.</p>';
		echo '<textarea readonly rows="10" class="large-text code mmc-export">' . esc_textarea( $json ) . '</textarea>';
		echo '<p><button type="button" class="button button-primary mmc-download" data-filename="makermobil-cockpit-' . esc_attr( gmdate( 'Y-m-d' ) ) . '.json">Als Datei herunterladen</button></p></div>';

		echo '<div class="mmc-box"><h2>Import</h2><p class="description">Eine zuvor exportierte Datei einspielen. <strong>Alle aktuellen Werte werden ersetzt.</strong></p>';
		echo '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '">';
		echo '<input type="hidden" name="action" value="mmc_import">';
		wp_nonce_field( 'mmc_import' );
		echo '<p><input type="file" accept=".json,application/json" class="mmc-import-file"></p>';
		echo '<textarea name="mmc_json" rows="8" class="large-text code mmc-import" placeholder="JSON hier einfügen oder oben eine Datei wählen"></textarea>';
		echo '<p><button type="submit" class="button button-primary" onclick="return confirm(\'Alle aktuellen Werte werden ersetzt. Fortfahren?\')">Importieren</button></p></form></div>';

		echo '<div class="mmc-box"><h2>Auf Startwerte zurücksetzen</h2><p class="description">Stellt die mit dem Plugin gelieferten Werte wieder her' . ( MMC_Data::has_custom() ? '' : ' (aktuell sind bereits die Startwerte aktiv)' ) . '. Vorher am besten exportieren.</p>';
		echo '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '"><input type="hidden" name="action" value="mmc_reset">';
		wp_nonce_field( 'mmc_reset' );
		echo '<button type="submit" class="button button-link-delete" onclick="return confirm(\'Wirklich alle Werte auf die Startwerte zurücksetzen?\')">Zurücksetzen</button></form></div>';
	}

	/* ── Vorschau ──────────────────────────────────────────────────── */

	private static function page_preview() {
		echo '<p class="mmc-section-intro">So sieht das Cockpit mit den aktuell gespeicherten Werten aus. Auf der Website übernimmt das Theme Kopf und Fuß der Seite.</p>';
		echo '<div class="mmc-preview"><div class="mmc" data-mmc-mount="app" data-mmc-hash="nein"></div></div>';
	}

	/* ── Speichern ─────────────────────────────────────────────────── */

	private static function fail( $msg, $tab ) {
		set_transient( 'mmc_error_' . get_current_user_id(), $msg, 60 );
		wp_safe_redirect( self::url( $tab, array( 'mmc_msg' => 'error' ) ) );
		exit;
	}

	public static function handle_save() {
		$section = isset( $_POST['section'] ) ? sanitize_key( wp_unslash( $_POST['section'] ) ) : '';
		if ( ! current_user_can( self::cap() ) ) {
			wp_die( 'Keine Berechtigung.' );
		}
		check_admin_referer( 'mmc_save_' . $section );
		$sections = MMC_Schema::sections();
		if ( empty( $sections[ $section ]['fields'] ) ) {
			self::fail( 'Unbekannter Bereich.', 'uebersicht' );
		}
		$data = MMC_Data::get();
		$base = MMC_Schema::base_path( $section, $data );
		if ( null === $base ) {
			self::fail( 'Für diesen Reiter wurden keine Daten gefunden.', $section );
		}
		$input   = isset( $_POST['mmc'] ) && is_array( $_POST['mmc'] ) ? wp_unslash( $_POST['mmc'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput -- wird feldweise bereinigt
		$current = MMC_Data::get_path( $data, $base );
		$current = is_array( $current ) ? $current : array();
		foreach ( $sections[ $section ]['fields'] as $f ) {
			if ( 'heading' === $f['type'] ) {
				continue;
			}
			$path    = explode( '.', $f['key'] );
			$value   = MMC_Schema::sanitize( $f, MMC_Data::get_path( $input, $path ), $data );
			$current = MMC_Data::set_path( $current, $path, $value );
		}
		$data = empty( $base ) ? $current + $data : MMC_Data::set_path( $data, $base, $current );
		MMC_Data::save( $data );
		wp_safe_redirect( self::url( $section, array( 'mmc_msg' => 'saved' ) ) );
		exit;
	}

	public static function handle_import() {
		if ( ! current_user_can( self::cap() ) ) {
			wp_die( 'Keine Berechtigung.' );
		}
		check_admin_referer( 'mmc_import' );
		$raw  = isset( $_POST['mmc_json'] ) ? wp_unslash( $_POST['mmc_json'] ) : ''; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput -- JSON, wird unten bereinigt
		$data = json_decode( (string) $raw, true );
		$ok   = MMC_Schema::validate_import( $data );
		if ( true !== $ok ) {
			self::fail( 'Import fehlgeschlagen: ' . $ok, 'daten' );
		}
		MMC_Data::save( MMC_Schema::deep_clean( $data ) );
		wp_safe_redirect( self::url( 'daten', array( 'mmc_msg' => 'imported' ) ) );
		exit;
	}

	public static function handle_reset() {
		if ( ! current_user_can( self::cap() ) ) {
			wp_die( 'Keine Berechtigung.' );
		}
		check_admin_referer( 'mmc_reset' );
		MMC_Data::reset();
		wp_safe_redirect( self::url( 'daten', array( 'mmc_msg' => 'reset' ) ) );
		exit;
	}
}
