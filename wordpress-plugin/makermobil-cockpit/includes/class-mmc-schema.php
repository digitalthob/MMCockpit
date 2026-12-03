<?php
/**
 * Beschreibung aller Backend-Reiter, Felder und Shortcode-Bereiche.
 * Formulare, Prüfung der Eingaben und Shortcode-Listen werden daraus erzeugt.
 */

defined( 'ABSPATH' ) || exit;

class MMC_Schema {

	const MONTHS = array( 'Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez' );

	/* ── Auswahllisten ─────────────────────────────────────────────── */

	public static function icon_options() {
		return array(
			'compass'  => 'Kompass (Entdecken)',
			'cloud'    => 'Wolke (Cloud)',
			'lifebuoy' => 'Rettungsring (Hilfe)',
			'pen'      => 'Stift (Unterschrift)',
			'mic'      => 'Mikrofon (Podcast)',
			'award'    => 'Medaille (Badge)',
			'truck'    => 'Fahrzeug',
			'book'     => 'Buch',
			'flame'    => 'Flamme',
			'laptop'   => 'Laptop',
			'rocket'   => 'Rakete',
			'network'  => 'Netzwerk',
			'building' => 'Gebäude',
			'users'    => 'Personen',
			'target'   => 'Ziel',
			'calendar' => 'Kalender',
			'flag'     => 'Fahne',
			'pin'      => 'Ort',
			'tool'     => 'Werkzeug',
			'layers'   => 'Ebenen',
			'mail'     => 'Brief',
			'key'      => 'Schlüssel',
			'list'     => 'Liste',
		);
	}

	public static function badge_options() {
		return array(
			''                            => '– kein Badge (Hexagon-Symbol) –',
			'badges/maker-teacher.webp'   => 'Maker Teacher',
			'badges/maker-assistant.webp' => 'Maker Assistant',
			'badges/making-impuls.webp'   => 'Making Impuls',
		);
	}

	public static function module_image_options() {
		return array(
			''                        => '– kein Bild –',
			'module/3d-druck.webp'    => '3D-Druck',
			'module/grafik.webp'      => 'Grafik',
			'module/lasercutter.webp' => 'Lasercutter',
			'module/mechatronik.webp' => 'Mechatronik',
			'module/sticken.webp'     => 'Sticken',
			'module/studio.webp'      => 'Studio',
		);
	}

	public static function ort_typ_options() {
		return array(
			'mz'      => 'Medienzentrum',
			'team'    => 'Team Makermobil',
			'service' => 'Inspektion / Wartung',
		);
	}

	public static function mm_options( $data ) {
		$out = array();
		foreach ( (array) ( isset( $data['makermobile'] ) ? $data['makermobile'] : array() ) as $m ) {
			if ( isset( $m['id'] ) ) {
				$out[ (string) $m['id'] ] = trim( ( isset( $m['name'] ) ? $m['name'] : 'MM ' . $m['id'] ) . ' – ' . ( isset( $m['farbe'] ) ? $m['farbe'] : '' ), ' –' );
			}
		}
		return $out;
	}

	public static function ort_options( $data ) {
		$out = array();
		foreach ( (array) ( isset( $data['orte'] ) ? $data['orte'] : array() ) as $key => $o ) {
			$out[ (string) $key ] = isset( $o['name'] ) && $o['name'] !== $key ? $key . ' (' . $o['name'] . ')' : (string) $key;
		}
		return $out;
	}

	/* ── Shortcode-Bereiche ────────────────────────────────────────── */

	/**
	 * Alle einzeln einbettbaren Bereiche.
	 * jahr: welche Angaben für jahr="…" sinnvoll sind ('' = ohne Jahr).
	 */
	public static function blocks( $data ) {
		$years = array();
		$all   = array();
		foreach ( (array) ( isset( $data['phasen'] ) ? $data['phasen'] : array() ) as $p ) {
			$key   = isset( $p['key'] ) ? (string) $p['key'] : '';
			$all[] = $key;
			if ( preg_match( '/^\d{4}$/', $key ) && ( ! isset( $p['typ'] ) || 'ausblick' !== $p['typ'] ) ) {
				$years[] = $key;
			}
		}
		$ausblick = array();
		foreach ( (array) ( isset( $data['phasen'] ) ? $data['phasen'] : array() ) as $p ) {
			if ( isset( $p['typ'] ) && 'ausblick' === $p['typ'] ) {
				$ausblick[] = (string) $p['key'];
			}
		}
		$last_year = $years ? array( end( $years ) ) : array();

		return array(
			'titel'           => array(
				'label' => 'Kopfbereich',
				'desc'  => 'Gelber Titelbereich mit Karte und Hinweis „vorläufig“.',
				'jahr'  => array( '' ),
			),
			'kennzahlen'      => array(
				'label' => 'Kennzahlen',
				'desc'  => 'Ohne Jahr: Gesamtbilanz der Innovationsphase. Mit Jahr: Kennzahlen dieser Phase.',
				'jahr'  => array_merge( array( '' ), $all ),
			),
			'wirkung'         => array(
				'label' => 'Wirkung',
				'desc'  => 'Lehrkräfte, Schüler:innen, Schulen, Unterrichtsbeispiele, Lernorte, Schulträger und Eigenmittel laut Veranstaltungsmeldungen. Ohne Jahr: Summe der Innovationsphase.',
				'jahr'  => array_merge( array( '' ), $years ),
			),
			'entwicklung'     => array(
				'label' => 'Von 1 Prototyp zu 8 Makermobilen',
				'desc'  => 'Die Entwicklung der Flotte über alle Phasen.',
				'jahr'  => array( '' ),
			),
			'plattform'       => array(
				'label' => 'Digitale Makermobil-Plattform',
				'desc'  => 'Wabe „Ein Login“, die sechs Dienste und der Arbeitsweg eines Maker Teachers.',
				'jahr'  => array( '' ),
			),
			'meilensteine'    => array(
				'label' => 'Meilensteine',
				'desc'  => 'Zeitleiste der Projektgeschichte (mit jahr="aufbau" nur die Aufbauphase).',
				'jahr'  => array( '', 'aufbau' ),
			),
			'jahresvergleich' => array(
				'label' => 'Entwicklung je Jahr',
				'desc'  => 'Diagramm Workshops und erreichte Personen je Jahr.',
				'jahr'  => array( '' ),
			),
			'zielerreichung'  => array(
				'label' => 'Zielerreichung (Plan vs. Ist)',
				'desc'  => 'Fortschrittsbalken Workshops und Personen.',
				'jahr'  => array_merge( array( '' ), $last_year ),
			),
			'belegungsplan'   => array(
				'label' => 'Belegungsplan (Zeitstrahl)',
				'desc'  => 'Zeitstrahl je Medienzentrum / je Makermobil, seitlich scrollbar. Ohne Jahr: Zeitraum aus „Allgemein“ (z. B. 2026–2027).',
				'jahr'  => array_merge( array( '' ), $years, $ausblick ),
			),
			'medienzentren'   => array(
				'label' => 'Nutzung je Medienzentrum',
				'desc'  => 'Tabelle mit Makermobil, Zeitraum und Monaten je Medienzentrum.',
				'jahr'  => array_merge( array( '' ), $years, $ausblick ),
			),
			'stationierung'   => array(
				'label' => 'Stationierung (Karte + Zeitstrahl)',
				'desc'  => 'Karte, Zeitstrahl und Filter nach Monat und Makermobil.',
				'jahr'  => array_merge( $years, $ausblick ),
			),
			'ausgangslage'    => array(
				'label' => 'Ausgangslage Prototyp & Aufbau',
				'desc'  => 'Textkarte zur Aufbauphase.',
				'jahr'  => array( '' ),
			),
			'module'          => array(
				'label' => 'Die sechs Module',
				'desc'  => 'Illustrationen der fünf Making-Module und des Studios.',
				'jahr'  => array( '' ),
			),
			'veranstaltungen' => array(
				'label' => 'Veranstaltungen je Makermobil',
				'desc'  => 'Balkendiagramm je Fahrzeug.',
				'jahr'  => $years,
			),
			'workshoptypen'   => array(
				'label' => 'Workshops nach Typ',
				'desc'  => 'Balken je Workshop-Typ.',
				'jahr'  => $years,
			),
			'anfragen'        => array(
				'label' => 'Anfragen nach Startmonat',
				'desc'  => 'Balkendiagramm je Monat.',
				'jahr'  => $last_year,
			),
			'formate'         => array(
				'label' => 'Angefragte Formate',
				'desc'  => 'Ringdiagramm der angefragten Formate.',
				'jahr'  => $last_year,
			),
			'qualifizierung'  => array(
				'label' => 'Qualifiziertes Personal',
				'desc'  => 'Badges und Anzahl je Qualifizierung.',
				'jahr'  => array( '' ),
			),
			'ausblick'        => array(
				'label' => 'Von der Innovation in den Regelbetrieb',
				'desc'  => 'Phasen-Leiste Innovationsphase → Produktivphase mit Text.',
				'jahr'  => array( '' ),
			),
			'lernformate'     => array(
				'label' => 'Lernformate',
				'desc'  => 'Warm Ups, Making trifft Schule, Hackerdays.',
				'jahr'  => array( '' ),
			),
			'netzwerk'        => array(
				'label' => 'Medienzentren im Netzwerk',
				'desc'  => 'Liste aller Medienzentren, aktuelle Einsätze hervorgehoben.',
				'jahr'  => array( '' ),
			),
			'planwerte'       => array(
				'label' => 'Planwerte Produktivphase',
				'desc'  => 'Kacheln mit den Planwerten.',
				'jahr'  => array( '' ),
			),
		);
	}

	public static function shortcode( $name, $jahr = '' ) {
		if ( 'cockpit' === $name ) {
			return '[makermobil_cockpit]';
		}
		return '[makermobil_bereich name="' . $name . '"' . ( '' !== (string) $jahr ? ' jahr="' . $jahr . '"' : '' ) . ']';
	}

	/* ── Backend-Reiter ────────────────────────────────────────────── */

	public static function sections() {
		$months = self::MONTHS;
		$year   = self::year_fields();
		return array(
			'uebersicht'   => array( 'title' => 'Übersicht & Shortcodes' ),
			'allgemein'    => array(
				'title'      => 'Allgemein',
				'intro'      => 'Titel, Datenstand und Projektlaufzeit. Diese Angaben erscheinen im Kopfbereich und in mehreren Bereichen.',
				'base'       => array( 'meta' ),
				'shortcodes' => array( array( 'cockpit', '' ), array( 'titel', '' ), array( 'kennzahlen', '' ), array( 'wirkung', '' ), array( 'entwicklung', '' ), array( 'jahresvergleich', '' ), array( 'zielerreichung', '' ) ),
				'fields'     => array(
					array(
						'type'  => 'heading',
						'label' => 'Texte',
					),
					array(
						'key'   => 'titel',
						'label' => 'Titel',
						'type'  => 'text',
					),
					array(
						'key'   => 'untertitel',
						'label' => 'Untertitel',
						'type'  => 'text',
					),
					array(
						'key'   => 'programm',
						'label' => 'Rahmenprogramm',
						'type'  => 'text',
						'help'  => 'Erscheint im Kopfbereich: „… im Rahmen von [Rahmenprogramm]“.',
					),
					array(
						'key'   => 'traeger',
						'label' => 'Träger',
						'type'  => 'text',
					),
					array(
						'type'  => 'heading',
						'label' => 'Datenstand',
					),
					array(
						'key'   => 'datenstand',
						'label' => 'Datenstand',
						'type'  => 'date',
						'help'  => 'Datum der letzten Datenerhebung – wird überall als „Stand …“ angezeigt.',
					),
					array(
						'key'   => 'quelle',
						'label' => 'Datenquelle',
						'type'  => 'text',
						'help'  => 'Erscheint im Bereich „Wirkung“, z. B. „Veranstaltungsmeldungen (Formular …)“.',
					),
					array(
						'key'   => 'vorlaeufig',
						'label' => 'Vorläufige Zahlen',
						'type'  => 'checkbox',
						'help'  => 'Zeigt den Hinweis „Vorläufig – finale Projektzahlen folgen“. Nach Einpflegen der Endzahlen ausschalten.',
					),
					array(
						'type'  => 'heading',
						'label' => 'Datenschutz',
					),
					array(
						'key'   => 'karteNachKlick',
						'label' => 'Karte erst nach Klick laden',
						'type'  => 'checkbox',
						'help'  => 'Die Karte nutzt Kacheln von CARTO/OpenStreetMap (externer Dienst, IP-Übertragung). Eingeschaltet erscheint zuerst ein Hinweis mit Button „Karte laden“ (2-Klick-Lösung).',
					),
					array(
						'type'  => 'heading',
						'label' => 'Laufzeit',
					),
					array(
						'key'   => 'laufzeit.von',
						'label' => 'Innovationsphase von',
						'type'  => 'month',
					),
					array(
						'key'   => 'laufzeit.bis',
						'label' => 'Innovationsphase bis',
						'type'  => 'month',
					),
					array(
						'key'   => 'produktivAb',
						'label' => 'Produktivphase ab',
						'type'  => 'month',
						'help'  => 'Ab diesem Monat wird der Zeitstrahl als Produktivphase hinterlegt.',
					),
					array(
						'key'   => 'belegungsplan.von',
						'label' => 'Belegungsplan (Gesamtbilanz) von',
						'type'  => 'month',
						'help'  => 'Zeitraum des Zeitstrahls „Belegungsplan“. Er lässt sich seitlich scrollen und per Buttons je Jahr ansteuern.',
					),
					array(
						'key'   => 'belegungsplan.bis',
						'label' => 'Belegungsplan (Gesamtbilanz) bis',
						'type'  => 'month',
					),
				),
			),
			'aufbau'       => array(
				'title'      => '2023/24 Aufbau',
				'intro'      => 'Prototyp- und Aufbauphase.',
				'phase'      => 'aufbau',
				'shortcodes' => array( array( 'kennzahlen', 'aufbau' ), array( 'ausgangslage', '' ), array( 'module', '' ), array( 'meilensteine', 'aufbau' ) ),
				'fields'     => array(
					array(
						'type'  => 'heading',
						'label' => 'Beschriftung',
					),
					array(
						'key'   => 'titel',
						'label' => 'Titel',
						'type'  => 'text',
					),
					array(
						'key'   => 'tab',
						'label' => 'Beschriftung im Tab',
						'type'  => 'text',
						'size'  => 'small',
					),
					array(
						'key'   => 'label',
						'label' => 'Untertitel im Tab',
						'type'  => 'text',
						'size'  => 'small',
					),
					array(
						'key'   => 'color',
						'label' => 'Farbe',
						'type'  => 'color',
					),
					array(
						'key'   => 'text',
						'label' => 'Ausgangslage',
						'type'  => 'textarea',
					),
					array(
						'type'  => 'heading',
						'label' => 'Kennzahlen',
					),
					array(
						'key'   => 'makermobile',
						'label' => 'Prototyp-Fahrzeuge',
						'type'  => 'number',
					),
					array(
						'key'   => 'module',
						'label' => 'Anzahl Module (ohne Studio)',
						'type'  => 'number',
					),
					array(
						'key'   => 'workshops.ist',
						'label' => 'Veranstaltungen',
						'type'  => 'number',
						'help'  => 'Leer lassen, wenn keine Zahl vorliegt („Daten folgen“).',
					),
					array(
						'key'   => 'personen.ist',
						'label' => 'Erreichte Personen',
						'type'  => 'number',
					),
					array(
						'type'  => 'heading',
						'label' => 'Wirkung (aus den Veranstaltungsmeldungen)',
					),
					array(
						'key'   => 'wirkung.lehrkraefte',
						'label' => 'Lehrkräfte erreicht',
						'type'  => 'number',
					),
					array(
						'key'   => 'wirkung.schueler',
						'label' => 'Schüler:innen erreicht',
						'type'  => 'number',
					),
					array(
						'key'   => 'wirkung.schulenDirekt',
						'label' => 'Schulen direkt erreicht',
						'type'  => 'number',
					),
					array(
						'key'   => 'wirkung.schulenMultiplikation',
						'label' => 'Schulen durch Multiplikation',
						'type'  => 'number',
					),
					array(
						'key'   => 'wirkung.unterrichtsbeispiele',
						'label' => 'Unterrichtsbeispiele entwickelt',
						'type'  => 'number',
					),
					array(
						'key'   => 'wirkung.neueOrte',
						'label' => 'Neue Lernorte eingerichtet',
						'type'  => 'number',
					),
					array(
						'key'   => 'wirkung.aktualisierteOrte',
						'label' => 'Lernorte modernisiert',
						'type'  => 'number',
					),
					array(
						'key'   => 'wirkung.schultraeger',
						'label' => 'Schulträger beteiligt',
						'type'  => 'number',
					),
					array(
						'key'   => 'wirkung.eigenmittel',
						'label' => 'Eigenmittel Schulen/Dritte (€)',
						'type'  => 'number',
					),
				),
			),
			'2025'         => array(
				'title'      => '2025',
				'intro'      => 'Kennzahlen und Auswertungen der Testphase 2025.',
				'phase'      => '2025',
				'shortcodes' => array( array( 'kennzahlen', '2025' ), array( 'wirkung', '2025' ), array( 'stationierung', '2025' ), array( 'veranstaltungen', '2025' ), array( 'workshoptypen', '2025' ), array( 'medienzentren', '2025' ) ),
				'fields'     => $year,
			),
			'2026'         => array(
				'title'      => '2026',
				'intro'      => 'Kennzahlen und Auswertungen des Pilotjahrs 2026.',
				'phase'      => '2026',
				'shortcodes' => array( array( 'kennzahlen', '2026' ), array( 'zielerreichung', '2026' ), array( 'wirkung', '2026' ), array( 'stationierung', '2026' ), array( 'veranstaltungen', '2026' ), array( 'workshoptypen', '2026' ), array( 'anfragen', '2026' ), array( 'formate', '2026' ), array( 'qualifizierung', '' ), array( 'medienzentren', '2026' ) ),
				'fields'     => $year,
			),
			'belegungen'   => array(
				'title'      => 'Belegungsplan',
				'intro'      => 'Ein Eintrag je Stationierung: welches Makermobil von wann bis wann an welchem Ort war. Daraus entstehen Zeitstrahl, Karte und die Tabelle „Nutzung je Medienzentrum“. Neue Orte zuerst unter „Standorte“ anlegen.',
				'base'       => array(),
				'shortcodes' => array( array( 'belegungsplan', '' ), array( 'medienzentren', '' ), array( 'stationierung', '2026' ), array( 'stationierung', '2027' ) ),
				'fields'     => array(
					array(
						'key'    => 'belegungen',
						'label'  => 'Stationierungen',
						'type'   => 'repeater',
						'add'    => 'Stationierung hinzufügen',
						'fields' => array(
							array(
								'key'     => 'mm',
								'label'   => 'Makermobil',
								'type'    => 'select',
								'options' => 'mm',
								'int'     => true,
							),
							array(
								'key'     => 'ort',
								'label'   => 'Ort',
								'type'    => 'select',
								'options' => 'orte',
							),
							array(
								'key'   => 'von',
								'label' => 'von',
								'type'  => 'month',
							),
							array(
								'key'   => 'bis',
								'label' => 'bis',
								'type'  => 'month',
							),
							array(
								'key'   => 'workshops',
								'label' => 'Veranst.',
								'type'  => 'number',
								'size'  => 'tiny',
							),
							array(
								'key'   => 'personen',
								'label' => 'Personen',
								'type'  => 'number',
								'size'  => 'tiny',
							),
							array(
								'key'   => 'notiz',
								'label' => 'Notiz',
								'type'  => 'text',
							),
							array(
								'key'   => 'pruefen',
								'label' => 'prüfen (*)',
								'type'  => 'checkbox',
							),
						),
					),
				),
			),
			'orte'         => array(
				'title'      => 'Standorte',
				'intro'      => 'Alle Orte, die im Belegungsplan vorkommen können. Das Kürzel wird im Belegungsplan ausgewählt; die Koordinaten bestimmen die Position auf der Karte.',
				'base'       => array(),
				'shortcodes' => array( array( 'stationierung', '2026' ), array( 'belegungsplan', '' ) ),
				'fields'     => array(
					array(
						'key'    => 'orte',
						'label'  => 'Standorte',
						'type'   => 'map_repeater',
						'add'    => 'Standort hinzufügen',
						'fields' => array(
							array(
								'key'   => '_key',
								'label' => 'Kürzel',
								'type'  => 'text',
								'size'  => 'small',
							),
							array(
								'key'   => 'name',
								'label' => 'Name',
								'type'  => 'text',
							),
							array(
								'key'     => 'typ',
								'label'   => 'Art',
								'type'    => 'select',
								'options' => self::ort_typ_options(),
							),
							array(
								'key'   => 'coords',
								'label' => 'Breite / Länge',
								'type'  => 'coords',
							),
						),
					),
				),
			),
			'flotte'       => array(
				'title'      => 'Flotte & Module',
				'intro'      => 'Die Makermobile (Name, Farbe) und die Module.',
				'base'       => array(),
				'shortcodes' => array( array( 'entwicklung', '' ), array( 'module', '' ) ),
				'fields'     => array(
					array(
						'key'    => 'makermobile',
						'label'  => 'Makermobile',
						'type'   => 'repeater',
						'add'    => 'Makermobil hinzufügen',
						'fields' => array(
							array(
								'key'   => 'id',
								'label' => 'Nr.',
								'type'  => 'number',
								'size'  => 'tiny',
							),
							array(
								'key'   => 'name',
								'label' => 'Name',
								'type'  => 'text',
								'size'  => 'small',
							),
							array(
								'key'   => 'farbe',
								'label' => 'Farbname',
								'type'  => 'text',
								'size'  => 'small',
							),
							array(
								'key'   => 'color',
								'label' => 'Farbe',
								'type'  => 'color',
							),
						),
					),
					array(
						'key'    => 'module',
						'label'  => 'Module',
						'type'   => 'repeater',
						'add'    => 'Modul hinzufügen',
						'fields' => array(
							array(
								'key'   => 'name',
								'label' => 'Name',
								'type'  => 'text',
								'size'  => 'small',
							),
							array(
								'key'   => 'info',
								'label' => 'Untertitel',
								'type'  => 'text',
								'size'  => 'small',
							),
							array(
								'key'   => 'color',
								'label' => 'Farbe',
								'type'  => 'color',
							),
							array(
								'key'     => 'bild',
								'label'   => 'Illustration',
								'type'    => 'select',
								'options' => self::module_image_options(),
							),
						),
					),
				),
			),
			'meilensteine' => array(
				'title'      => 'Meilensteine',
				'intro'      => 'Zeitleiste der Projektgeschichte. Datum als „2025-01“ (wird zu „Januar 2025“) oder frei, z. B. „2024/25“.',
				'base'       => array(),
				'shortcodes' => array( array( 'meilensteine', '' ), array( 'meilensteine', 'aufbau' ) ),
				'fields'     => array(
					array(
						'key'    => 'meilensteine',
						'label'  => 'Meilensteine',
						'type'   => 'repeater',
						'add'    => 'Meilenstein hinzufügen',
						'fields' => array(
							array(
								'key'   => 'datum',
								'label' => 'Datum',
								'type'  => 'text',
								'size'  => 'small',
							),
							array(
								'key'   => 'titel',
								'label' => 'Titel',
								'type'  => 'text',
							),
							array(
								'key'   => 'text',
								'label' => 'Text',
								'type'  => 'textarea',
							),
						),
					),
				),
			),
			'plattform'    => array(
				'title'      => 'Plattform',
				'intro'      => 'Die digitale Makermobil-Plattform. Die ersten sechs Dienste erscheinen in der Wabe.',
				'base'       => array( 'plattform' ),
				'shortcodes' => array( array( 'plattform', '' ) ),
				'fields'     => array(
					array(
						'key'   => 'titel',
						'label' => 'Titel',
						'type'  => 'text',
					),
					array(
						'key'   => 'text',
						'label' => 'Einleitung',
						'type'  => 'textarea',
					),
					array(
						'key'   => 'seit',
						'label' => 'In Betrieb seit',
						'type'  => 'month',
					),
					array(
						'key'   => 'badgeFuer',
						'label' => 'Badges zählen für',
						'type'  => 'csv',
						'help'  => 'Qualifizierungen (Namen wie im Reiter 2026, durch Komma getrennt), deren Summe als „Badges“ gezählt wird.',
					),
					array(
						'key'    => 'dienste',
						'label'  => 'Dienste',
						'type'   => 'repeater',
						'add'    => 'Dienst hinzufügen',
						'help'   => 'Zahl: feste Zahl. Oder „aus Badges“: Summe der Qualifizierungen oben. Ohne Zahl erscheint der Status als Häkchen-Etikett.',
						'fields' => array(
							array(
								'key'   => 'verb',
								'label' => 'Was man tut',
								'type'  => 'text',
								'size'  => 'small',
							),
							array(
								'key'   => 'tool',
								'label' => 'Werkzeug',
								'type'  => 'text',
								'size'  => 'small',
							),
							array(
								'key'     => 'icon',
								'label'   => 'Symbol',
								'type'    => 'select',
								'options' => self::icon_options(),
							),
							array(
								'key'   => 'color',
								'label' => 'Farbe',
								'type'  => 'color',
							),
							array(
								'key'   => 'text',
								'label' => 'Beschreibung',
								'type'  => 'textarea',
							),
							array(
								'key'   => 'zahl',
								'label' => 'Zahl',
								'type'  => 'number',
								'size'  => 'tiny',
							),
							array(
								'key'     => 'zahlAus',
								'label'   => 'Zahl aus',
								'type'    => 'select',
								'options' => array(
									''       => 'Feld „Zahl“',
									'badges' => 'Badges',
								),
							),
							array(
								'key'   => 'einheit',
								'label' => 'Einheit',
								'type'  => 'text',
								'size'  => 'small',
							),
							array(
								'key'   => 'status',
								'label' => 'Status',
								'type'  => 'text',
								'size'  => 'small',
							),
							array(
								'key'   => 'detail',
								'label' => 'Zusatz',
								'type'  => 'text',
							),
						),
					),
					array(
						'key'    => 'weg',
						'label'  => 'Arbeitsweg eines Maker Teachers',
						'type'   => 'repeater',
						'add'    => 'Schritt hinzufügen',
						'fields' => array(
							array(
								'key'   => 'schritt',
								'label' => 'Schritt',
								'type'  => 'text',
							),
							array(
								'key'   => 'tool',
								'label' => 'Werkzeug',
								'type'  => 'text',
								'size'  => 'small',
							),
							array(
								'key'     => 'icon',
								'label'   => 'Symbol',
								'type'    => 'select',
								'options' => self::icon_options(),
							),
						),
					),
				),
			),
			'ausblick'     => array(
				'title'      => 'Ausblick 2027',
				'intro'      => 'Produktivphase: Text, Planwerte, Lernformate, geplante Einsätze und Netzwerk der Medienzentren.',
				'base'       => array( 'ausblick' ),
				'shortcodes' => array( array( 'ausblick', '' ), array( 'kennzahlen', '2027' ), array( 'lernformate', '' ), array( 'stationierung', '2027' ), array( 'netzwerk', '' ), array( 'planwerte', '' ) ),
				'fields'     => array(
					array(
						'key'   => 'text',
						'label' => 'Text',
						'type'  => 'textarea',
					),
					array(
						'type'  => 'heading',
						'label' => 'Planwerte Produktivphase',
					),
					array(
						'key'   => 'ziele.workshops',
						'label' => 'Workshops (Plan)',
						'type'  => 'number',
					),
					array(
						'key'   => 'ziele.personen',
						'label' => 'Personen (Plan)',
						'type'  => 'number',
					),
					array(
						'key'   => 'ziele.medienzentren',
						'label' => 'Medienzentren (Plan)',
						'type'  => 'number',
					),
					array(
						'key'    => 'lernformate',
						'label'  => 'Lernformate',
						'type'   => 'repeater',
						'add'    => 'Lernformat hinzufügen',
						'fields' => array(
							array(
								'key'   => 'name',
								'label' => 'Name',
								'type'  => 'text',
								'size'  => 'small',
							),
							array(
								'key'     => 'icon',
								'label'   => 'Symbol',
								'type'    => 'select',
								'options' => self::icon_options(),
							),
							array(
								'key'   => 'color',
								'label' => 'Farbe',
								'type'  => 'color',
							),
							array(
								'key'   => 'text',
								'label' => 'Beschreibung',
								'type'  => 'textarea',
							),
							array(
								'key'   => 'status',
								'label' => 'Status',
								'type'  => 'text',
								'size'  => 'small',
							),
							array(
								'key'   => 'anzahl',
								'label' => 'Anzahl',
								'type'  => 'number',
								'size'  => 'tiny',
							),
							array(
								'key'   => 'einheit',
								'label' => 'Einheit',
								'type'  => 'text',
								'size'  => 'small',
							),
							array(
								'key'   => 'detail',
								'label' => 'Zusatz',
								'type'  => 'text',
							),
						),
					),
					array(
						'key'    => 'planung',
						'label'  => 'In Planung (ohne festen Zeitraum)',
						'type'   => 'repeater',
						'add'    => 'Planung hinzufügen',
						'fields' => array(
							array(
								'key'     => 'mm',
								'label'   => 'Makermobil',
								'type'    => 'select',
								'options' => 'mm',
								'int'     => true,
							),
							array(
								'key'   => 'text',
								'label' => 'Text',
								'type'  => 'text',
							),
							array(
								'key'   => 'zeitraum',
								'label' => 'Zeitraum',
								'type'  => 'text',
								'size'  => 'small',
							),
						),
					),
					array(
						'key'    => 'netzwerk',
						'label'  => 'Medienzentren im Netzwerk',
						'type'   => 'repeater',
						'add'    => 'Medienzentrum hinzufügen',
						'fields' => array(
							array(
								'key'   => 'name',
								'label' => 'Name',
								'type'  => 'text',
							),
							array(
								'key'   => 'ort',
								'label' => 'Ort',
								'type'  => 'text',
								'size'  => 'small',
							),
							array(
								'key'   => 'coords',
								'label' => 'Breite / Länge',
								'type'  => 'coords',
							),
						),
					),
				),
			),
			'daten'        => array( 'title' => 'Import / Export' ),
			'vorschau'     => array( 'title' => 'Vorschau' ),
		);
	}

	/** Felder der Jahres-Reiter (2025, 2026). */
	private static function year_fields() {
		return array(
			array(
				'type'  => 'heading',
				'label' => 'Beschriftung',
			),
			array(
				'key'   => 'titel',
				'label' => 'Titel',
				'type'  => 'text',
			),
			array(
				'key'   => 'tab',
				'label' => 'Beschriftung im Tab',
				'type'  => 'text',
				'size'  => 'small',
			),
			array(
				'key'   => 'label',
				'label' => 'Untertitel im Tab',
				'type'  => 'text',
				'size'  => 'small',
			),
			array(
				'key'   => 'color',
				'label' => 'Farbe',
				'type'  => 'color',
			),
			array(
				'type'  => 'heading',
				'label' => 'Kennzahlen',
			),
			array(
				'key'   => 'makermobile',
				'label' => 'Makermobile im Einsatz',
				'type'  => 'number',
			),
			array(
				'key'   => 'medienzentren',
				'label' => 'Beteiligte Medienzentren',
				'type'  => 'number',
			),
			array(
				'key'   => 'workshops.ist',
				'label' => 'Veranstaltungen durchgeführt',
				'type'  => 'number',
				'help'  => 'Anzahl der Veranstaltungsmeldungen.',
			),
			array(
				'key'   => 'workshops.plan',
				'label' => 'Workshops geplant',
				'type'  => 'number',
				'help'  => 'Mit Planwert erscheint die „Zielerreichung“.',
			),
			array(
				'key'   => 'workshops.pruefen',
				'label' => 'Veranstaltungszahl noch prüfen',
				'type'  => 'checkbox',
				'help'  => 'Markiert den Wert mit *.',
			),
			array(
				'key'   => 'personen.ist',
				'label' => 'Personen erreicht',
				'type'  => 'number',
			),
			array(
				'key'   => 'personen.plan',
				'label' => 'Personen geplant',
				'type'  => 'number',
			),
			array(
				'key'   => 'personen.pruefen',
				'label' => 'Personen-Zahl noch prüfen',
				'type'  => 'checkbox',
			),
			array(
				'key'   => 'pruefHinweis',
				'label' => 'Hinweis zu den *-Werten',
				'type'  => 'textarea',
			),
			array(
				'key'   => 'planDetail',
				'label' => 'Aufschlüsselung Plan',
				'type'  => 'text',
				'help'  => 'z. B. „Team: 37 · Medienzentrenverbund (MZV): 591“',
			),
			array(
				'type'  => 'heading',
				'label' => 'Wirkung (aus den Veranstaltungsmeldungen)',
			),
			array(
				'key'   => 'wirkung.lehrkraefte',
				'label' => 'Lehrkräfte erreicht',
				'type'  => 'number',
			),
			array(
				'key'   => 'wirkung.schueler',
				'label' => 'Schüler:innen erreicht',
				'type'  => 'number',
			),
			array(
				'key'   => 'wirkung.schulenDirekt',
				'label' => 'Schulen direkt erreicht',
				'type'  => 'number',
			),
			array(
				'key'   => 'wirkung.schulenMultiplikation',
				'label' => 'Schulen durch Multiplikation',
				'type'  => 'number',
			),
			array(
				'key'   => 'wirkung.unterrichtsbeispiele',
				'label' => 'Unterrichtsbeispiele entwickelt',
				'type'  => 'number',
			),
			array(
				'key'   => 'wirkung.neueOrte',
				'label' => 'Neue Lernorte eingerichtet',
				'type'  => 'number',
			),
			array(
				'key'   => 'wirkung.aktualisierteOrte',
				'label' => 'Lernorte modernisiert',
				'type'  => 'number',
			),
			array(
				'key'   => 'wirkung.schultraeger',
				'label' => 'Schulträger beteiligt',
				'type'  => 'number',
			),
			array(
				'key'   => 'wirkung.eigenmittel',
				'label' => 'Eigenmittel Schulen/Dritte (€)',
				'type'  => 'number',
			),
			array(
				'type'  => 'heading',
				'label' => 'Veranstaltungen je Makermobil',
			),
			array(
				'key'    => 'veranstaltungenProMM',
				'label'  => 'Veranstaltungen',
				'type'   => 'numlist',
				'labels' => 'mm',
			),
			array(
				'type'  => 'heading',
				'label' => 'Workshops nach Typ',
			),
			array(
				'key'    => 'workshopTypen',
				'label'  => 'Workshop-Typen',
				'type'   => 'repeater',
				'add'    => 'Typ hinzufügen',
				'fields' => array(
					array(
						'key'   => 'name',
						'label' => 'Typ',
						'type'  => 'text',
					),
					array(
						'key'   => 'wert',
						'label' => 'Anzahl',
						'type'  => 'number',
						'size'  => 'tiny',
					),
				),
			),
			array(
				'key'   => 'workshopTypenHinweis',
				'label' => 'Hinweis',
				'type'  => 'text',
			),
			array(
				'type'  => 'heading',
				'label' => 'Anfragen & Formate',
			),
			array(
				'key'    => 'anfragenProMonat',
				'label'  => 'Anfragen nach Startmonat',
				'type'   => 'numlist',
				'labels' => self::MONTHS,
			),
			array(
				'key'   => 'anfragenHinweis',
				'label' => 'Hinweis zu den Anfragen',
				'type'  => 'text',
			),
			array(
				'key'    => 'formate',
				'label'  => 'Angefragte Formate',
				'type'   => 'repeater',
				'add'    => 'Format hinzufügen',
				'fields' => array(
					array(
						'key'   => 'name',
						'label' => 'Format',
						'type'  => 'text',
					),
					array(
						'key'   => 'wert',
						'label' => 'Anzahl',
						'type'  => 'number',
						'size'  => 'tiny',
					),
				),
			),
			array(
				'type'  => 'heading',
				'label' => 'Qualifizierung',
			),
			array(
				'key'    => 'qualifizierung',
				'label'  => 'Qualifiziertes Personal',
				'type'   => 'repeater',
				'add'    => 'Qualifizierung hinzufügen',
				'help'   => 'Maker Teacher und Maker Assistant zählen auch als „Badges“ im Bereich Plattform.',
				'fields' => array(
					array(
						'key'   => 'name',
						'label' => 'Qualifizierung',
						'type'  => 'text',
					),
					array(
						'key'   => 'wert',
						'label' => 'Personen',
						'type'  => 'number',
						'size'  => 'tiny',
					),
					array(
						'key'     => 'badge',
						'label'   => 'Badge',
						'type'    => 'select',
						'options' => self::badge_options(),
					),
				),
			),
		);
	}

	/** Pfad zur Datenstelle eines Reiters (z. B. array( 'phasen', 2 )). */
	public static function base_path( $section, $data ) {
		$sections = self::sections();
		if ( empty( $sections[ $section ] ) ) {
			return null;
		}
		$s = $sections[ $section ];
		if ( isset( $s['phase'] ) ) {
			$i = MMC_Data::phase_index( $data, $s['phase'] );
			return null === $i ? null : array( 'phasen', $i );
		}
		return isset( $s['base'] ) ? $s['base'] : null;
	}

	/* ── Prüfen und Bereinigen der Eingaben ────────────────────────── */

	public static function resolve_options( $opts, $data ) {
		if ( 'mm' === $opts ) {
			return self::mm_options( $data );
		}
		if ( 'orte' === $opts ) {
			return self::ort_options( $data );
		}
		return is_array( $opts ) ? $opts : array();
	}

	private static function clean_number( $v ) {
		if ( is_array( $v ) ) {
			return null;
		}
		$v = str_replace( array( ' ', "\xc2\xa0" ), '', trim( (string) $v ) );
		if ( '' === $v ) {
			return null;
		}
		// Deutsche Schreibweise zulassen: 12.022 → 12022, 7,5 → 7.5
		if ( preg_match( '/^-?\d{1,3}(\.\d{3})+$/', $v ) ) {
			$v = str_replace( '.', '', $v );
		}
		$v = str_replace( ',', '.', $v );
		if ( ! is_numeric( $v ) ) {
			return null;
		}
		return ( false !== strpos( $v, '.' ) ) ? (float) $v : (int) $v;
	}

	/** Einen Feldwert entsprechend seinem Typ bereinigen. */
	public static function sanitize( $field, $raw, $data ) {
		$type = $field['type'];
		switch ( $type ) {
			case 'text':
				return sanitize_text_field( is_scalar( $raw ) ? (string) $raw : '' );
			case 'textarea':
				return sanitize_textarea_field( is_scalar( $raw ) ? (string) $raw : '' );
			case 'number':
				return self::clean_number( $raw );
			case 'checkbox':
				return ! empty( $raw );
			case 'color':
				$c = sanitize_hex_color( is_scalar( $raw ) ? trim( (string) $raw ) : '' );
				return $c ? strtoupper( $c ) : '';
			case 'date':
				$v = is_scalar( $raw ) ? trim( (string) $raw ) : '';
				return preg_match( '/^\d{4}-\d{2}-\d{2}$/', $v ) ? $v : '';
			case 'month':
				$v = is_scalar( $raw ) ? trim( (string) $raw ) : '';
				return preg_match( '/^\d{4}-(0[1-9]|1[0-2])$/', $v ) ? $v : '';
			case 'select':
				$opts = self::resolve_options( $field['options'], $data );
				$v    = is_scalar( $raw ) ? (string) $raw : '';
				if ( ! array_key_exists( $v, $opts ) ) {
					$keys = array_keys( $opts );
					$v    = $keys ? (string) $keys[0] : '';
				}
				return ! empty( $field['int'] ) ? (int) $v : $v;
			case 'csv':
				$v = is_scalar( $raw ) ? (string) $raw : '';
				return array_values( array_filter( array_map( 'sanitize_text_field', array_map( 'trim', explode( ',', $v ) ) ), 'strlen' ) );
			case 'coords':
				$lat = self::clean_number( is_array( $raw ) && isset( $raw[0] ) ? $raw[0] : '' );
				$lng = self::clean_number( is_array( $raw ) && isset( $raw[1] ) ? $raw[1] : '' );
				return ( null === $lat || null === $lng ) ? null : array( (float) $lat, (float) $lng );
			case 'numlist':
				$count = 'mm' === $field['labels'] ? max( 1, count( (array) ( isset( $data['makermobile'] ) ? $data['makermobile'] : array() ) ) ) : count( $field['labels'] );
				$out   = array();
				for ( $i = 0; $i < $count; $i++ ) {
					$out[] = self::clean_number( is_array( $raw ) && isset( $raw[ $i ] ) ? $raw[ $i ] : '' );
				}
				// Ganz leere Liste = „keine Daten“
				return count( array_filter( $out, 'is_numeric' ) ) ? $out : array();
			case 'repeater':
			case 'map_repeater':
				$rows = array();
				foreach ( ( is_array( $raw ) ? $raw : array() ) as $row ) {
					if ( ! is_array( $row ) ) {
						continue;
					}
					$clean    = array();
					$nonempty = false;
					foreach ( $field['fields'] as $sub ) {
						$val = self::sanitize( $sub, isset( $row[ $sub['key'] ] ) ? $row[ $sub['key'] ] : null, $data );
						if ( null !== $val && '' !== $val && false !== $val && array() !== $val && 'select' !== $sub['type'] ) {
							$nonempty = true;
						}
						// Leere optionale Felder nicht speichern (hält die Daten schlank)
						if ( ( '' === $val || false === $val ) && in_array( $sub['type'], array( 'text', 'textarea', 'color', 'checkbox' ), true ) && ! in_array( $sub['key'], array( 'name', 'titel', 'verb', 'schritt', '_key' ), true ) ) {
							continue;
						}
						$clean[ $sub['key'] ] = $val;
					}
					if ( $nonempty ) {
						$rows[] = $clean;
					}
				}
				if ( 'map_repeater' === $type ) {
					$map = array();
					foreach ( $rows as $r ) {
						$key = isset( $r['_key'] ) ? trim( $r['_key'] ) : '';
						if ( '' === $key ) {
							$key = isset( $r['name'] ) ? trim( $r['name'] ) : '';
						}
						if ( '' === $key ) {
							continue;
						}
						unset( $r['_key'] );
						$map[ $key ] = $r;
					}
					return $map;
				}
				return $rows;
		}
		return null;
	}

	/** Prüft eine importierte Datenstruktur grob auf Vollständigkeit. */
	public static function validate_import( $data ) {
		if ( ! is_array( $data ) ) {
			return 'Die Datei enthält kein gültiges JSON-Objekt.';
		}
		foreach ( array( 'meta', 'makermobile', 'orte', 'belegungen', 'phasen' ) as $k ) {
			if ( ! isset( $data[ $k ] ) || ! is_array( $data[ $k ] ) ) {
				return 'Im Import fehlt der Bereich „' . $k . '“.';
			}
		}
		return true;
	}

	/** Import bereinigen: alle Texte entschärfen, Zahlen/Booleans behalten. */
	public static function deep_clean( $v ) {
		if ( is_array( $v ) ) {
			$out = array();
			foreach ( $v as $k => $x ) {
				$out[ is_int( $k ) ? $k : sanitize_text_field( (string) $k ) ] = self::deep_clean( $x );
			}
			return $out;
		}
		if ( is_bool( $v ) || is_int( $v ) || is_float( $v ) || null === $v ) {
			return $v;
		}
		return sanitize_textarea_field( (string) $v );
	}
}
