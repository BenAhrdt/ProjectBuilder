# Changelog

## 1.5.94 - 21.12.2026

### Hinzugefügt

- Salesforce-Opportunities können jetzt auch ohne ProjectBuilder-Projektdatei
  importiert werden. Die Opportunity-Artikel werden flach unter einer neuen
  allgemeinen Positionsebene `Allgemein` angelegt.
- Die Auswahl zeigt Opportunities ohne Projektdatei an und kennzeichnet den
  direkten Artikelimport. Artikelnummern werden vor dem Import gegen den lokalen
  Artikelbestand geprüft.
- Die Salesforce-Projektsuche weist auf die Suche nach Kundenvorgängen hin und
  zeigt die Kundenvorgangsnummer in den Treffern an.

Alle wichtigen Änderungen an ProjectBuilder werden in dieser Datei dokumentiert.

## 1.5.93 - 16.12.2026

### Hinzugefügt

- Ein Projekt kann jetzt bereits vor dem Erzeugen einer Opportunity einen
  Salesforce-Kundenvorgang auswählen. Der verknüpfte Account wird als lokaler
  Kunde übernommen und die stabile Case-ID im Projekt gespeichert.
- Beim Opportunity-Sync wird `Case__c` automatisch gesetzt. Eine manuell
  eingetragene Kundenvorgangsnummer wird ersatzweise direkt in Salesforce
  aufgelöst.
- Kundenvorgangsnummern erscheinen in den Export-Kopfzeilen zusammen mit der
  Kundennummer.
- Manuell geänderte Kundenvorgangsnummern werden geprüft; fehlende Kunden
  werden importiert und abweichende Kunden nur nach Bestätigung ersetzt.
- Der Projektkopf zeigt die Preis- und Bedarfskennzahlen mit sauberem Abstand
  zur Projektansicht.

## 1.5.92 - 16.12.2026

### Hinzugefügt

- Die Salesforce-Kundensuche kann jetzt nach der Kundenvorgangsnummer aus dem
  Salesforce-Kundenvorgang (`Case`) suchen. Der verknüpfte Account wird als
  Kunde übernommen, sodass auch Interessenten ohne Kundennummer gefunden
  werden können.
- Projekte können eine Kundenvorgangsnummer speichern und zeigen sie in der
  Projektübersicht und in den Projektdetails. Bei Opportunity-Importen und
  -Synchronisationen wird die Nummer aus der Case-Verknüpfung übernommen.

### Geändert

- Das Excel-Blatt `Druck ohne Rabatte` heißt jetzt `Druck effektive Preise`,
  damit die rabattierten Preise nicht fälschlich als Listenpreise verstanden
  werden.

## 1.5.91 - 13.12.2026

### Hinzugefügt

- Remote-Benachrichtigungen können mehrere sichere Aktionen enthalten, darunter
  HTTPS-Links und die erlaubte interne Aktion zum Aktualisieren der Artikel aus
  Salesforce.

### Geändert

- Die Neujahrsmeldung wird regulär vom 01.01.2027 bis zum 31.01.2027 angezeigt.

## 1.5.90 - 13.12.2026

### Hinzugefügt

- Remote-Benachrichtigungen aus `notification/notification.json` können Titel,
  Nachricht, Bild und einen Gültigkeitszeitraum enthalten.
- Zeitraum-Meldungen können bei jedem Programmstart angezeigt und über eine
  meldungsspezifische Checkbox bis zum Ende des Zeitraums unterdrückt werden.
- Weihnachts- und Neujahrsgrüße wurden als erste Remote-Meldungen eingerichtet.

## 1.5.89 - 04.12.2026

### Behoben

- RD96-Displays benoetigen weder GridVis-Items noch eine Inbetriebnahme.
- UMG-811-Geraete werden als Inbetriebnahme Typ 1 erkannt.
- Regressionstests sichern die bestehende MF8-Zuordnung mit einem Item pro Modul.

## 1.5.88 - 04.12.2026

### Hinzugefügt

- Die Artikelliste in der Projektstruktur wird jetzt seitenweise geladen. Die
  Suche durchsucht weiterhin den vollständigen Artikelbestand.
- Ein einheitliches rundes blaues Info-Symbol zeigt die Artikeldetails in
  Projektbaum, Artikelliste, Favoriten und Artikelverwaltung per Klick an.

### Geändert

- Das Umschalten von "Alle Artikeldaten durchsuchen" aktualisiert die Treffer
  sofort; die Einstellung bleibt je Projekt erhalten.
- Die Artikelnummer-Spalte in der Projektstruktur bietet mehr Platz.
- Der GEAB-Export weist jetzt darauf hin, dass er noch nicht verifiziert ist.

## 1.5.87 - 03.12.2026

### Behoben

- Der Übersichtsplan und serverseitige Exporte verwenden für GridVis jetzt
  ebenfalls das helle GridVis-Logo statt des dunklen Standardbilds.

## 1.5.86 - 03.12.2026

### Behoben

- GridVis-Softwareartikel der Varianten Standard und Expert erzeugen keine
  Inbetriebnahme mehr, auch wenn ihre Beschreibung Energiezähler erwähnt.
- Alle GridVis-Pakete verwenden einheitlich das helle GridVis-Logo.
- Energiezähler, EMD sowie B21-, B23- und B24-Zähler werden zusätzlich mit
  einem GridVis-Item berücksichtigt.

## 1.5.85 - 02.12.2026

### Neu

- Die Ansicht heißt jetzt „Spannungsqualität / Stromaufteilung“ und zeigt die
  resultierenden Strom-Effektivwerte für L1, L2, L3 und den Neutralleiter.
- Die Neutralleiterberechnung berücksichtigt die Phasorsumme aus Grundschwingung
  und allen eingegebenen Oberschwingungen. Unsymmetrische Grundströme werden
  dadurch ebenfalls im Neutralleiterstrom berücksichtigt.
- Sechs Standardprofile für Trafo-, LED-Treiber- und Unsymmetrie-Szenarien werden
  automatisch bereitgestellt.

### Verbessert

- Grundschwingungsströme können für L1, L2 und L3 einzeln eingegeben werden.
  Die Eingabefelder und der Hinweis werden bei deaktivierter Einzelphaseneingabe
  ausgeblendet.
- Standardprofile sind links in einem einklappbaren Profilbereich gebündelt und
  können über „Standards wiederherstellen“ zurückgesetzt werden.
- Eigene Profile können über „×“ gelöscht werden; Standardprofile bleiben
  geschützt. Beim Wechsel eines Standardprofils bleibt der geöffnete Bereich
  geöffnet.

## 1.5.84 - 02.12.2026

### Neu

- Neue Spannungsqualitätsberechnungen starten mit 630 kVA, 400 V, 15 %
  Kurzschlussspannung und einer 3. Oberschwingung mit 5 %.

### Verbessert

- Neue Oberschwingungen werden standardmäßig relativ in % zum
  Grundschwingungsstrom I₁ angelegt. Absolute Eingaben in A werden direkt
  verwendet; Prozentwerte werden aus I₁ berechnet und verändern dadurch den
  Kurvenverlauf bei einer Änderung von I₁.
- Die Hinweise und Bezeichnungen für Grundschwingungsstrom, Oberschwingungsstrom
  und deren Anteil sind jetzt vollständig ausgeschrieben. Der Index in I₁ wird
  lesbar dargestellt.

## 1.5.83 - 02.12.2026

### Neu

- FAQ & Technik enthält jetzt den Tab „Spannungsqualität“ mit dreiphasigen
  Trafoberechnungen für Nennstrom, Kurzschlussstrom und Trafoimpedanz.
- Trafoberechnungen können im aktiven lokalen Datenbankprofil angelegt, geladen
  und über „Speichern unter“ dupliziert werden. Bestehende Berechnungen werden
  automatisch gespeichert.
- Oberschwingungsströme können je Ordnung als absolute Werte in A oder relativ
  zum Grundschwingungsstrom I₁ gepflegt werden. Neue Einträge wählen die nächste
  freie ungerade Ordnung ab 3; gerade Ordnungen bleiben manuell möglich.
- Die resultierende Spannung kann als Balkendiagramm oder als Wellenform mit
  idealem Sinus zum Vergleich dargestellt werden.

### Verbessert

- Diagramme behalten jetzt auch auf sehr breiten Fenstern ein proportionales
  Seitenverhältnis. Balken und Beschriftungen werden nicht mehr verzerrt.

## 1.5.82 - 23.11.2026

### Behoben

- Der Entfernen-Button im Quelleneditor wird jetzt sichtbar dargestellt und
  mittig neben der jeweiligen Quellenzeile ausgerichtet.

## 1.5.81 - 23.11.2026

### Neu

- FAQ- und Technik-Quellen können jetzt mit einem separaten Anzeigetext und Link
  gepflegt werden. Ohne Anzeigetext wird der Link selbst angezeigt; ohne Link
  bleibt der Anzeigetext normaler Text.

### Verbessert

- Bestehende reine Textquellen und URLs bleiben kompatibel. Verlinkte Quellen
  werden in aktiven und archivierten Ansichten als sichere externe Links angezeigt.

## 1.5.80 - 23.11.2026

### Neu

- Vergleichszellen können nach einer Bestätigung direkt bearbeitet werden. Bei
  fehlenden Merkmalen wird der Editor mit Artikel und Merkmal vorausgefüllt.
- Die Excel-Arbeitsmappe enthält pro FAQ-/Technikzeile `Änderungsart` und
  `Geändert von` für neue, bearbeitete und archivierte Einträge.

### Behoben

- Parallele Bearbeitungen aus mehreren Tabs erkennen jetzt auch Änderungen in
  Salesforce, wenn der zweite Tab selbst keine lokale Feldänderung vorgenommen
  hat. Die Salesforce-Version ist in diesem Fall vorausgewählt und überschreibt
  den neueren Stand nicht unbemerkt.
- Technische Daten erhalten weiterhin kein `Neu`-Label in der Anwendung.

## 1.5.79 - 22.11.2026

### Behoben

- Eine bestätigte Auswahl von „Meine Änderung verwenden“ im Konfliktdialog wird
  jetzt direkt übernommen und nicht erneut als Konflikt gemeldet.
- Die Release Notes werden beim Update für den ersten Start der neuen Version
  vorgemerkt und nach dem Neustart einmalig angezeigt. Der Browser wird erst
  nach dem erfolgreichen Neustart der neuen Anwendung geöffnet.

## 1.5.78 - 22.11.2026

### Behoben

- Beim FAQ-Merge wird der beim Öffnen geladene Ausgangsstand jetzt auch beim
  eigentlichen Schreiben der Excel-Datei berücksichtigt. Dadurch überschreibt
  ein späteres Speichern aus einem alten Browserfenster keine Änderungen aus
  Salesforce mehr, wenn das betreffende Feld dort nicht geändert wurde.

## 1.5.77 - 22.11.2026

### Behoben

- Beim parallelen Speichern wird jetzt immer der aktuelle Salesforce-Stand als
  Zusammenführungsbasis verwendet, auch wenn der Salesforce-Dateizeitstempel
  bei sehr schnellen Änderungen unverändert bleibt. Dadurch werden Änderungen
  an anderen FAQ-Einträgen oder Feldern nicht mehr durch eine alte Browseransicht
  überschrieben.

## 1.5.76 - 22.11.2026

### Neu

- Test-Patch zur Prüfung der Release-Notes-Anzeige im Update-Dialog. Die
  Änderungen dieser Version werden vor dem Download und vor dem Neustart
  angezeigt.

## 1.5.75 - 22.11.2026

### Neu

- FAQ und technische Daten können bearbeitet, neu angelegt, archiviert und aus
  dem Archiv wiederhergestellt werden. Das Archiv wird bei Bedarf automatisch
  als eigenes Excel-Blatt angelegt und nach Salesforce zurückgeschrieben.
- Mehrfachwerte wie Artikelnummern, Geräte, Suchbegriffe und Quellen werden im
  Bearbeitungsdialog als Chips verwaltet.
- Parallele Änderungen an unterschiedlichen FAQ-Feldern oder technischen
  Merkmalen werden automatisch zusammengeführt. Nur echte Überschneidungen
  öffnen einen Vergleich zwischen lokaler und Salesforce-Version.
- Die Excel-Datei erhält pro Zeile die Zeitstempel `Erstellt am` und
  `Zuletzt geändert`. Ältere Dateien ohne diese Spalten bleiben kompatibel.
- Verfügbare Updates zeigen jetzt die Änderungen aus den Release Notes direkt
  im Update-Dialog an.

### Verbessert

- FAQ-Einträge werden nach der letzten Änderung sortiert; neue Einträge werden
  vier Wochen lang mit „Neu“ gekennzeichnet.
- Technische Daten zeigen zusätzlich den Artikelnamen aus dem Artikelstamm und
  behalten den ursprünglichen Gerätetyp aus der Excel-Datei.
- Quellen werden auch bei technischen Merkmalen als Chips angezeigt.
- Die Verlängerungsberechnung der GridVis-Items berücksichtigt die Item-Anzahl
  des Verlängerungspakets.

## 1.5.74 - 20.11.2026

### Verbessert

- Die Artikelsuche berücksichtigt jetzt auch Statusmeldungen, Abkündigungsdaten
  und die sichtbaren Texte der Statusfelder.
- Statussymbole aus Salesforce behalten ihre detaillierten Lebenszyklus- und
  Vertriebskanalinformationen für Anzeige und Suche.

## 1.5.73 - 20.11.2026

### Verbessert

- Freigegebene Artikel zeigen nur noch das grüne SF-Badge; Warnungen werden
  direkt über ein gelbes oder rotes Badge und die passende Statusbox angezeigt.
- Fehlende Artikelbilder reservieren weiterhin ihren Platz, zeigen aber keinen
  sichtbaren weißen Platzhalter mehr.

## 1.5.72 - 20.11.2026

### Behoben

- Salesforce-Artikel mit Sales Status `✅` oder Plant-Material-Status `Serie`
  werden jetzt korrekt als zum Verkauf freigegeben erkannt.

## 1.5.71 - 20.11.2026

### Neu

- Salesforce-Sales-Status und Abkuendigungsdatum werden beim Artikelimport
  uebernommen und in der Artikelliste mit Warnsymbol und Statusinformation
  angezeigt.
- Die Warnung erscheint auch in Projekten, Favoriten und Technik-Vergleichen.

### Behoben

- Abkuendigungsdaten aus den Plant-Material- und Distribution-Channel-
  Gueltigkeitsfeldern werden auch beim Aktualisieren bestehender Artikel
  gespeichert.

## 1.5.70 - 19.11.2026

### Neu

- Artikelbilder aus dem Feld `MIME_Produktbild WEB_Dateiname` werden in der
  Artikelliste und im Projekt angezeigt.
- Identische Bilddateien werden gemeinsam verwendet, damit der Installer
  kleiner bleibt.

### Behoben

- Broschueren, Prospekte und andere Dokumentartikel erhalten kein automatisch
  erkanntes Geraetefamilienbild mehr.

## 1.5.69 - 17.11.2026

### Behoben

- Die nach Salesforce übertragene ProjectBuilder-Projektdatei enthält jetzt
  auch Labels, Vererbungsregeln, ausgeblendete Labels und individuelle
  Elementfarben.

## 1.5.68 - 17.11.2026

### Behoben

- Der an Salesforce übertragene Übersichtsplan verwendet jetzt dieselben
  aktuellen Gesamt- und Gebäudeübersichtsseiten wie die lokale Druckansicht.

## 1.5.67 - 17.11.2026

### Verbessert

- Die Gesamtübersicht verteilt viele Gebäude gebäudeweise auf kompakte Seiten
  mit bis zu zehn Gebäuden pro Seite.
- Vor den Verteilungs- und Feldseiten erscheint jetzt eine kompakte
  Gebäudeübersicht; Detailseiten zeigen den vollständigen Strukturpfad.

## 1.5.66 - 17.11.2026

### Behoben

- Die Abmeldeaktion wird nur angezeigt, wenn Salesforce erreichbar und die
  Anmeldung gültig ist. Bei einem Offline-Zustand bleibt ProjectBuilder lokal
  nutzbar.
- Ein abgelaufener Salesforce-Token führt wieder zur normalen Anmeldung.
- Vor dem Abmelden weist eine Bestätigung darauf hin, dass die Anwendung danach
  offline nicht mehr nutzbar ist.

## 1.5.65 - 17.11.2026

### Neu

- Im Projektbaum kann für jedes Projektelement eine eigene Farbe für den
  Übersichtsplan hinterlegt werden. Unterelemente bleiben dabei unabhängig.
- Die Farbe kann direkt als Hex-Wert kopiert und eingefügt werden; die
  Projektbaum-Symbole übernehmen die jeweils wirksame Farbe.

### Verbessert

- Der Projektbaum bietet jetzt **Alle zuklappen** und **Alle aufklappen**.
- Große Übersichtspläne werden bei vielen Gebäuden kompakter über mehrere
  Spalten verteilt.
- Farbänderungen werden nach dem Speichern sofort sichtbar, ohne F5.

## 1.5.64 - 17.11.2026

### Verbessert

- Der Salesforce-Login im Header wird nur noch bei einer aktiven lokalen
  Sitzung als kleine Aktion angezeigt; die zentrale Anmeldekarte bleibt der
  Einstieg für nicht angemeldete Benutzer.
- Die Kopfzeile passt sich an kleinere Electron-Fenster an, damit Salesforce-
  Status, Abmeldung und Sprachauswahl nicht mehr überlappen.

## 1.5.63 - 16.11.2026

### Verbessert

- Die lokale ProjectBuilder-Anmeldung wird jetzt zwischen Electron und dem
  externen Browser geteilt. Ein Login schaltet beide Anwendungen frei.
- Mehrere lokale Sitzungscookies bleiben gleichzeitig gültig; ein Login in
  einer Anwendung sperrt die andere nicht mehr.

## 1.5.62 - 16.11.2026

### Behoben

- Der Changelog öffnet jetzt korrekt aus der Fußzeile, ohne dass die zuvor
  angezeigte Ansicht stehen bleibt.
- Die Navigation behandelt Ansichten ohne aktives Hauptmenü-Element korrekt.

## 1.5.61 - 16.11.2026

### Behoben

- Das Modul **96-RCM-E** benötigt kein IBN-/GridVis-Item mehr.
- Übersichtplan-Labels werden vollständig dargestellt und nach einem
  Artikeltausch sofort aktualisiert.
- Die Druckansicht des Übersichtsplans enthält das Janitza-Logo und blendet
  den störenden Seitenrand aus.
- Excel-Exportdateien behalten Umlaute wie `ü` im Dateinamen korrekt bei.

## 1.5.60 - 16.11.2026

### Neu

- **FAQ & Technik** kann die Datei `FAQ-und-Technische-Daten` aus der festen
  Salesforce-Opportunity **FAQ und Technik** unter dem Account **Janitza
  Technik Account** automatisch prüfen und bei einer neuen Version einlesen.
- Zusätzlich steht eine manuelle Aktion **Aus Salesforce aktualisieren** zur
  Verfügung.

### Behoben

- Status- und Fehlermeldungen im Bereich **FAQ & Technik** werden jetzt in
  einer eigenen Zeile oberhalb der Liste angezeigt.

## 1.5.59 - 15.11.2026

### Neu

- **FAQ & Technik** enthält jetzt einen Vergleich für alle Artikel, auch für
  Stromwandler und Artikel ohne technische Daten.
- Ausgewählte Artikel werden als entfernbare Chips angezeigt; beim Überfahren
  erscheint die bekannte Artikel-Detailkarte aus der Projektansicht.
- Vergleichstabellen können als tab-getrennte Daten in die Zwischenablage
  kopiert werden.

### Verbessert

- Technische Excel-Zeilen mit mehreren Artikelnummern werden beim Import
  automatisch den einzelnen Artikeln zugeordnet.

## 1.5.58 - 14.11.2026

### Verbessert

- Artikelzeilen sind standardmäßig transparent und übernehmen die
  Hintergrundfarbe der übergeordneten Feld- oder Messstellenkarte.
- Eigene Artikelfarben bleiben über **Ebenenfarben** optional einstellbar;
  transparente Standardwerte werden beim Zurücksetzen und Speichern korrekt
  beibehalten.

## 1.5.57 - 14.11.2026

### Verbessert

- Der Übersichtsplan verwendet eine lebendigere, gedämpfte Akzentfarbpalette
  für Gesamt, Gebäude, Verteilung, Feld, Messstelle und Artikel.
- Der Dialog **Ebenenfarben** zeigt die Ebenen in Top-down-Reihenfolge und
  enthält zusätzlich **Gesamt** und **Artikel**.
- Artikel-Labels werden links bzw. rechts in adaptiven Spalten angezeigt,
  ohne Mengen und Artikelnummern zu verschieben.

### Behoben

- Der Dialog **Ebenenfarben** öffnet beim Klick zuverlässig und wird über dem
  Übersichtsplan angezeigt.

## 1.5.56 - 14.11.2026

### Geändert

- **FAQ & Technik** verwendet ausschließlich den normalen manuellen Excel-Import.
- Die nicht benötigte Dateiorte-/SharePoint-/OneDrive-Verwaltung und das
  automatische Einlesen beim Öffnen wurden entfernt.
- Die Einstellungen sind in die getrennten Bereiche **Datenbankprofile** und
  **Anwendungsstart** gegliedert.

## 1.5.55 - 13.11.2026

### Neu

- Neuer Bereich **GridVis-Items** mit drei AZR-/Item-Rechnern für
  Lizenzerweiterung, Verlängerung mit abweichender Item-Anzahl und
  Reaktivierung geparkter Items. Die AZR-Erweiterung kann mit 1 oder 3 Jahren
  angesetzt werden; intern werden 365 Tage pro Jahr verwendet.
- Neuer Bereich **FAQ & Technik** zum Durchsuchen von FAQ-Einträgen und
  technischen Gerätedaten. Beide Datenbereiche können gemeinsam aus einer
  Excel-Datei mit den Blättern `FAQ` und `Technische Daten` importiert und in
  Backups gesichert werden.
- Der Excel-Projektexport erzeugt zusätzlich ein gestaltetes Blatt
  **Inbetriebnahme** mit Projekt-/Kopfdaten, Janitza-Logo und automatisch aus
  der Projektstruktur abgeleiteten Messstelleninformationen.

### Geändert

- Die Salesforce-Prüfung beim Programmstart läuft optional im Hintergrund und
  blockiert den lokalen/offlinefähigen Start nicht. Die Salesforce-Anmeldung
  schützt zusätzlich die lokale ProjectBuilder-Sitzung.
- Vorbereitete leere FAQ-/Technik-Zeilen mit `Aktiv = Ja` werden beim Import
  ignoriert, solange keine eigentlichen Inhaltsfelder befüllt sind.

## 1.5.54 - 13.11.2026

### Behoben

- EMD-Zaehler werden nun als benoetigte Inbetriebnahmen vom Typ 5 erkannt.

## 1.5.53 - 12.11.2026

### Neu

- Strukturknoten koennen mehrere farbige Labels erhalten. Wiederverwendbare
  Labelvorlagen lassen sich erstellen, ersetzen, loeschen und direkt aus dem
  Drei-Punkt-Menue anwenden.
- Labels koennen an untergeordnete Strukturknoten und Artikel vererbt werden.
  Die Vererbung kann je Ebene deaktiviert werden; einzelne geerbte Labels
  koennen ausgeblendet werden. Artikel vererben nicht weiter.
- Artikel-Labels werden im Projektbaum, im Uebersichtsplan und in den
  Detailseiten angezeigt. Vererbungsregeln werden auch in Projektdateien,
  Duplikaten und serverseitig erzeugten Salesforce-Dokumenten beruecksichtigt.

### Verbessert

- Geerbte Labels werden im Projektbaum und Uebersichtsplan optisch von lokalen
  Labels unterschieden.

## 1.5.52 - 12.11.2026

### Behoben

- CON- und Kommunikationsmodule, zum Beispiel `Modul 800-CON-RJ45`, werden
  nicht mehr fälschlich als benötigte Inbetriebnahme Typ 2 gezählt.

## 1.5.51 - 12.11.2026

### Neu

- Artikel in der Projektstruktur zeigen neben den GridVis-Items jetzt den
  zugeordneten Inbetriebnahmetyp als Badge. UMG 800 wird als Typ 1 und Module
  als Typ 2 erkannt.
- Die Projektkopfzeile zeigt die benötigten Inbetriebnahmen übersichtlich
  getrennt nach Typ 1 bis Typ 5 an.

## 1.5.50 - 12.11.2026

### Behoben

- Beim Senden und Laden von Projekten mit Salesforce wird die gemeinsame
  Ladeanzeige wieder zuverlässig mit Janitza-Logo, Fortschrittsanzeige und
  Running-Gag eingeblendet.

## 1.5.49 - 12.11.2026

### Verbessert

- Beim Drag & Drop in der Projektstruktur zeigt eine grüne Umrandung das
  Einfügen als Unterebene. Ein blauer Strich markiert die Position davor oder
  danach auf derselben Ebene.

### Behoben

- Die Reihenfolge von Positionsebenen und anderen Strukturknoten bleibt nach
  dem Sortieren und anschließenden Änderungen an Feldern erhalten.
- Projektbilder und -dateien werden beim Öffnen nur noch in einem neuen Tab
  geöffnet; der aktuelle Tab bleibt unverändert.

## 1.5.48 - 12.11.2026

### Neu

- Mehrere getrennte Datenbankprofile können erstellt, gewechselt, als Kopie
  gespeichert und – außer Standard- und aktivem Profil – wieder gelöscht
  werden. Projektdateien und automatische Backups werden je Profil getrennt
  verwaltet.
- Kunden- und Projektlisten können vollständig geleert werden. Das Leeren der
  Kundenliste entfernt die Kunden und hebt die Kundenzuordnung bestehender
  Projekte auf; das Leeren der Projektliste entfernt auch Strukturen,
  Salesforce-Verknüpfungen und Projektdateien.

### Verbessert

- Die Artikelliste lädt nur noch 100 Artikel pro Seite und bleibt dadurch auch
  bei großen Preislisten schnell bedienbar. Kunden- und Projektseiten laden
  keine vollständige Artikelliste mehr für den normalen Seitenwechsel.
- Kunden-Autosaves werden beim Seitenwechsel im Hintergrund fortgeführt.
- Salesforce-Aktionen und der Preislistenimport zeigen eine gemeinsame
  Ladeanzeige mit Janitza-Logo, „We love UMG“ und „Coming soon“.
- Positionsebenen, Artikel und Messstellen können direkt auf zulässigen Ebenen
  der Projektstruktur angelegt und per Drag & Drop sortiert werden. Der
  Übersichtsplan enthält zusätzliche Verteilungsübersichten.

### Hinweis

- Projektdateien exportieren Artikelnummern und Positionsdaten, aber keine
  vollständigen Artikelstammdaten. Beim Import müssen die Artikel deshalb im
  aktiven Datenbankprofil vorhanden sein; fehlende Artikelnummern werden
  angezeigt und der Import wird nicht fortgesetzt.

## 1.5.47 - 10.11.2026

### Verbessert

- Die Einstellung fuer den Browserstart ist jetzt eindeutig unter
  "Einstellungen > Anwendungsstart" erreichbar.
- Der lokale Port im Electron-Footer ist anklickbar und oeffnet die laufende
  Anwendung im Standardbrowser.

## 1.5.46 - 09.11.2026

### Behoben

- Projekte lassen sich wieder zuverlässig löschen. Die Löschtransaktion
  verwendet dafür eine gemeinsame SQLite-Verbindung und räumt zugehörige
  Salesforce-Verknüpfungen mit auf.
- Der Löschbutton ist in der Projektdetailansicht direkt in der Kopfzeile
  sichtbar; Fehler der Löschanfrage werden verständlich angezeigt.
- Die Projektliste im Kundenbereich wird nach Änderungen neu geladen, damit
  gelöschte Projekte nicht als veraltete Zeilen stehen bleiben.

## 1.5.45 - 06.11.2026

### Verbessert

- Das GitHub-Wiki ist direkt über den Footer der Anwendung erreichbar.
- Die Online-Dokumentation enthält jetzt Funktionsseiten und einen
  Screenshot-Plan für ProjectBuilder.

## 1.5.44 - 29.10.2026

### Neu

- Projekte enthalten jetzt den Tab "Daten / Bilder" fuer projektbezogene
  Dateien und Bilder. Dateien koennen per Auswahl oder Drag & Drop hinzugefuegt,
  angezeigt, geoeffnet, heruntergeladen, umbenannt und geloescht werden.
- Beliebige Dateitypen werden bis zu einer Groesse von 100 MB pro Datei
  unterstuetzt. Bilder, PDFs, Text-, Audio- und Videodateien erhalten eine
  direkte Vorschau.
- Beim Salesforce-Versand koennen im eigenen Bereich "Projektdateien"
  ausgewaehlte Projektdokumente an die Opportunity uebertragen werden. Die
  Auswahl wird je Projekt gespeichert und bei geloeschten Dateien bereinigt.

## 1.5.43 - 05.10.2026

### Neu

- Das Kundenformular unterstützt jetzt alle Preisgruppen des neuen Modells,
  einschließlich PG13, PG15, PG16 und PG17. Leere Rabattfelder werden als 0 %
  angezeigt beziehungsweise gespeichert.
- Die PG-Bezeichnungen zeigen zusätzlich eine kurze, lokalisierte Beschreibung
  auf Deutsch, Englisch und Spanisch an.

### Verbessert

- Historische Opportunity- und Angebotspositionen werden vorerst nicht mehr zur
  Ermittlung von Kundenrabatten verwendet, solange die neuen Salesforce-Felder
  noch nicht vorhanden sind.
- Beim Salesforce-Kundenimport überschreiben nur tatsächlich gelieferte Werte
  die lokalen Rabattgruppen; fehlende Felder lassen bestehende Werte unverändert.
- Preisgruppen-Auswahl, Datenbank, Backups und Projektpreisberechnung wurden um
  die neuen Gruppen erweitert. Die Rabattfelder bleiben in einem kompakten,
  festen Raster ausgerichtet.

## 1.5.42 - 02.10.2026

### Behoben

- Favoriten können wieder direkt zwischen den Karten bzw. unterhalb einer
  Kartenreihe per Drag-and-Drop sortiert werden. Die Favoritenliste akzeptiert
  den Drop jetzt auch in Zwischenräumen und zeigt nicht mehr das ungültige
  Drop-Symbol.

## 1.5.41 - 02.10.2026

### Behoben

- Der Artikeltausch per Drag-and-Drop funktioniert im aktiven Tauschmodus
  zuverlässig zwischen Favoriten, Artikelsuche und Projektpositionen in beide
  Richtungen.

## 1.5.40 - 02.10.2026

### Behoben

- Favoriten lassen sich wieder zuverlässig vertikal per Drag-and-Drop sortieren,
  auch wenn sie in mehreren Grid-Spalten dargestellt werden.

## 1.5.39 - 02.10.2026

### Verbessert

- Artikel koennen per Drag-and-Drop gezielt an einer Position eingefuegt oder
  im aktivierten Tauschmodus direkt ersetzt werden.
- Artikel koennen aus der Projektstruktur in den Artikelbereich gezogen werden,
  um sie ohne das Drei-Punkt-Menue zu entfernen.
- Artikel-Infokarten sind auch in Favoriten und Artikelsuchergebnissen verfuegbar
  und werden passend zur Mausposition angeordnet.

### Behoben

- Sonderpreise werden in der Projektzusammenfassung als Rabatt beruecksichtigt
  und nicht nochmals mit dem Projektrabatt belastet.
- Sonderpreise und positionsbezogene Sonderrabatte werden beim Salesforce-Sync
  als konkrete Positionspreise uebertragen.
- Salesforce-Positionen mit unterschiedlichen Sonderkonditionen werden nicht
  mehr zu einer gemeinsamen Position zusammengefasst.

## 1.5.38 - 01.10.2026

### Neu

- Artikelnummern können in der Projektstruktur über das Drei-Punkt-Menü getauscht werden.
- Positionen unterstützen einen positionsbezogenen Sonderrabatt oder Festpreis pro Stück.
- PG14 wird als gültige Rabattgruppe unterstützt; PG2, PG9 und PG10 werden nicht mehr verwendet.

### Verbessert

- Der Übersichtsplan zeigt Messstellenverbindungen und lange Texte übersichtlicher an.
- Der Übersichtsplan wird in Salesforce mit dem Projektnamen als Titel übertragen; die technische Projektdatei behält ihren festen Namen.
- „Zusätzlichen Rabatt immer anzeigen“ ist bei neuen oder noch nicht konfigurierten Projekten standardmäßig aktiv und merkt sich ein bewusstes Abwählen.
- Salesforce-Synchronisationen behandeln vorübergehende Datensatzsperren automatisch mit Wiederholungen.

### Behoben

- Kundenrabatte werden beim Navigieren nicht mehr durch einen verzögerten Autosave überschrieben.
- Leere Kundennummern verursachen beim Autosave keinen Unique-Constraint-Fehler mehr.
- Bereits angelegte Salesforce-Opportunities und Angebote werden auch nach einem unvollständigen Sync angezeigt.

## 1.5.37 - 28.09.2026

## 1.5.37 - 28.09.2026

### Verbessert

- Die GridVis-App-Schale besitzt jetzt einen festen Footer mit sichtbarem Changelog-Link, sprachabhängigem Janitza-Link, Version und Update-Status.
- Der Header zeigt Janitza, Project Builder und das Projekt-Symbol aus der Hauptnavigation in einer gemeinsamen Markenzeile.
- Kunden-, Projekt- und Artikellisten verwenden einheitliche Kopfzeilen- und Tabellenkopfgrößen.

### Behoben

- Der dekorative blaue Streifen oberhalb der Kennzahlen im Bereich „Laufendes Jahr“ wurde entfernt.
- Die bisherige Info-Rubrik wurde aus der ausklappbaren Navigation entfernt, ohne den Zugriff auf Version, Changelog und Update-Status zu verlieren.

## 1.5.36 - 27.09.2026

### Neu

- ProjectBuilder verwendet jetzt ein einheitliches ProjectBuilder-Symbol auf Basis des weißen Janitza-J mit integriertem Projektsymbol für Electron, Windows und Favicon.

### Verbessert

- Kunden-, Projekt-, Artikel- und Vertriebsansichten folgen einem gemeinsamen GridVis-inspirierten Design mit grauer Arbeitsfläche, weißen Inhaltsflächen, dunkelblauen Bereichsköpfen, bündigen Tabs und einheitlichen kantigen Bedienelementen.
- Projektstruktur, Favoriten, Artikelsuche, Export, Kundenprojekte und Geschäftsentwicklung sind klarer gegliedert und verwenden konsistente Tabellen- und Abschnittsaufteilungen.
- Hauptlisten liegen jetzt mit gleichmäßigem Abstand auf der grauen Arbeitsfläche, sodass der GridVis-Kontrast rundum sichtbar bleibt.
- Kunden-Detailansichten erhalten ebenfalls einen deutlich sichtbaren gemeinsamen grauen Außenabstand, damit Bereichsköpfe und Inhalte sauber zusammengehören.
- Die Vertriebsübersicht erhält wieder einen eigenen äußeren Rahmen um den gesamten Bereich.
- Zwischen dem Kopf der Vertriebsübersicht und dem Bereich „Laufendes Jahr“ ist nun derselbe graue Abstand wie zwischen den übrigen Bereichen sichtbar.
- Backup & Wiederherstellung sowie Darstellung verwenden jetzt ebenfalls die gemeinsame graue Arbeitsfläche, weiße Inhaltsbereiche und dunkelblaue Bereichsköpfe.
- Äußere Alt-Rahmen der Hauptlisten wurden entfernt; die graue Arbeitsfläche trennt die Bereiche, während fachliche Tabellen- und Spaltengrenzen erhalten bleiben.

### Behoben

- Electron verwendet die beim Start ermittelte Server-URL zuverlässig auch dann, wenn der bevorzugte Port belegt ist und automatisch auf einen freien Port ausgewichen wird.
- Das Browser-Favicon wird direkt aus dem zentralen `icon.png` geladen und wird dadurch auch in Chromium zuverlässig angezeigt.

## 1.5.35 - 21.09.2026

### Verbessert

- Der GridVis-Zähler steht jetzt rechts in der Artikelzeile direkt links vom Dreipunktmenü.

## 1.5.34 - 21.09.2026

### Verbessert

- CT-AC-RCM-Wandler und das Modul 800-CON werden standardmäßig mit 0 GridVis-Items angesetzt.
- Artikel mit GridVis-Bedarf zeigen im Projektbaum einen kleinen Zähler für die benötigte Gesamtzahl je Position.

## 1.5.33 - 21.09.2026

### Verbessert

- Die Geräteerkennung berücksichtigt Modellbezeichnungen mit Buchstabenzusätzen wie RCM202AB und UMG 96RM-E.

## 1.5.32 - 21.09.2026

### Verbessert

- Die automatische Zuordnung erkennt UMG, RCM und RogoTrand als Geräte. CT-Artikel, RogoTrans und Rogowski-Spulen werden als Wandler/Sensor vorgeschlagen; nicht eindeutig erkannte Artikel bleiben unzugeordnet.

## 1.5.31 - 21.09.2026

### Verbessert

- Artikel werden nicht mehr allein anhand von UMG-, RCM- oder Rogo-Namen als Geräte eingestuft. Geräte müssen manuell zugeordnet werden; Artikel ohne eindeutige automatische Erkennung bleiben „Nicht zugeordnet“.

## 1.5.30 - 21.09.2026

### Verbessert

- Die Artikelliste hält auf großen Bildschirmen lesbare Spaltenbreiten ein. Auf schmaleren Fenstern werden die Tabellenzeilen zu übersichtlichen Karten, und die Kopfzeile ordnet Suchfeld und Aktionen responsiv an.

## 1.5.29 - 21.09.2026

### Verbessert

- Artikel erhalten einen automatischen Vorschlag für Gerät, Stromwandler/Sensor, Zubehör/Komponente oder Sonstiges. Die Kategorie lässt sich in der Artikelliste manuell ändern und bleibt bei Importen erhalten.
- Die Geräte-Rangliste verwendet die gespeicherte Artikelzuordnung. CT24 wird automatisch als Stromwandler statt als Gerät eingeordnet.

## 1.5.28 - 21.09.2026

### Neu

- Die Vertriebsseite zeigt die Top 5 meistgekauften Artikel für das laufende Jahr und die letzten zehn Jahre. Ein Dropdown wechselt zwischen Geräten und allen Artikeln; CT24 wird in der Geräteauswahl ausgeschlossen.

## 1.5.27 - 18.09.2026

### Neu

- Die Projektübersicht bietet ein erweiterbares Aktionsmenü mit Löschen sowie direkten Salesforce-Aktionen zum Senden und Laden.
- Das direkte Duplizieren bleibt als sichtbare Schnellaktion erhalten.

## 1.5.26 - 17.09.2026

### Verbessert

- Die Vertriebsübersicht ist übersichtlicher gestaltet und trennt Kennzahlen, 10-Jahresübersicht und Umsatzverlauf klar voneinander.
- Der Umsatzverlauf nutzt die verfügbare Breite und wird mit größerer Zeichenfläche dargestellt.
- Die Darstellung reagiert auf kleinere Bildschirme und bleibt für den PDF-Druck optimiert.

## 1.5.25 - 17.09.2026

### Neu

- Die Kundenübersicht zeigt den Salesforce-Accountinhaber direkt nach dem Kundennamen.

### Verbessert

- Accountinhaber werden aus Salesforce übernommen und können über die Kundensuche gefiltert sowie über die Spaltenüberschrift sortiert werden.

## 1.5.24 - 17.09.2026

### Neu

- Die Artikelsuche im Projekt kann optional alle verfügbaren Artikeldaten statt nur Artikelnummer und Bezeichnung durchsuchen.

### Verbessert

- Alle Spalten der Kundenübersicht lassen sich auf- und absteigend sortieren.
- Die Navigationseinträge „Kunden“ und „Projekte“ bleiben auch in geöffneten Detailansichten als klickbare Rücksprünge erkennbar.

### Behoben

- Der direkte Salesforce-Link wird bei verknüpften Kunden wieder angezeigt.
- Kundenrabatte werden auch aus historischen Salesforce-Opportunity-Positionen ermittelt, bei denen nur Listen- und Verkaufspreis, aber kein separates Basisrabattfeld gespeichert ist.

## 1.5.23 - 16.09.2026

### Verbessert

- Historische Salesforce-Auftragseingänge werden zuverlässig aus den tatsächlichen Netto-Auftragspositionen ergänzt; Listenpreise bleiben unberücksichtigt.
- Aufträge ohne Positionen sowie Aufträge mit einem Nettowert von null gelten als vollständig und blockieren weder Jahresvergleiche noch historische Durchschnittswerte.
- Bei wirklich unvollständigen Jahren zeigt die Vertriebsübersicht die bekannte Teilsumme, die Datenabdeckung und die betroffenen Auftragsnummern eindeutig an.

## 1.5.22 - 16.09.2026

### Verbessert

- Die Vertriebsübersicht verwendet weiterhin vorhandene tatsächliche Auftragsbeträge und ergänzt fehlende Kopfbeträge effizient aus vollständig verfügbaren Netto-Auftragspositionen.
- Jahre mit unvollständigen Beträgen zeigen die Datenabdeckung an und werden nicht in Durchschnitts-, Entwicklungs- oder Diagrammberechnungen einbezogen.

## 1.5.21 - 16.09.2026

### Verbessert

- Fehlende oder abgelaufene Salesforce-Anmeldungen bieten nun bei allen Salesforce-Aktionen direkt die Verbindungsherstellung an und wiederholen den ursprünglichen Vorgang anschließend automatisch.
- Der Kundenimport bleibt möglich, wenn ausschließlich die optionalen Rabattdaten wegen einer vorübergehenden Wartung nicht verfügbar sind; vorhandene lokale Rabatte bleiben erhalten.

### Behoben

- HTML-Wartungsseiten externer Dienste werden nicht mehr ungefiltert im Salesforce-Kundendialog angezeigt.

## 1.5.20 - 16.09.2026

### Neu

- Verknüpfte Projekte können im geöffneten Projekt direkt aus der neuesten ProjectBuilder-Projektdatei ihrer Salesforce-Opportunity geladen werden. Vor dem vollständigen Ersetzen des lokalen Stands ist eine Bestätigung erforderlich.

### Verbessert

- Die Salesforce-Aktionen stehen im Exportbereich einheitlich nebeneinander: „An Salesforce senden“ links und „Aus Salesforce laden“ rechts.

## 1.5.19 - 15.09.2026

### Neu

- Projekte können als eigenständige `.projectbuilder.json`-Datei exportiert und wieder importiert werden.
- Beim Salesforce-Versand kann die vollständige ProjectBuilder-Projektdatei optional an der Opportunity gespeichert werden. Die standardmäßig aktive Auswahl wird pro Projekt gespeichert und weitere Übertragungen erzeugen Dateiversionen.
- Projekte lassen sich direkt aus der neuesten ProjectBuilder-Projektdatei einer Salesforce-Opportunity wiederherstellen. Fehlende lokale Kunden werden dabei aus Salesforce importiert.

### Verbessert

- Der Projektimport bietet die Quellen „Aus Datei“ und „Aus Salesforce“ an. Der bisherige Legacy-Import aus Excel wurde entfernt und neue Excel-Exporte enthalten kein technisches Importblatt mehr.
- Salesforce-Verknüpfungen werden pro Projekt und Kunde verwaltet. Nach einem Kundenwechsel entsteht eine eigene Opportunity; beim Zurückwechseln kann die zuvor verwendete Opportunity wiederverwendet werden.
- Der Exportbereich ordnet vier Dokumentaktionen übersichtlich an und hebt die Salesforce-Übergabe als abschließende Aktion hervor.

## 1.5.18 - 15.09.2026

### Neu

- Beim Importieren und Aktualisieren von Salesforce-Kunden werden verfügbare Kundenrabatte für PG1 bis PG8 aus den jüngsten eindeutig kalkulierten Opportunity-Positionen übernommen. Preisgruppen ohne belastbaren Treffer bleiben unverändert.

## 1.5.17 - 15.09.2026

### Verbessert

- Beim Salesforce-Preisbuchimport werden die Preisgruppen aus den Vertriebslinien der Verkaufsorganisation 1100 und des Vertriebswegs 10 automatisch als PG1 bis PG8 übernommen.
- Rabattgruppen können in der Artikelübersicht manuell geändert oder entfernt werden; manuelle Zuordnungen bleiben bei späteren Salesforce-Importen erhalten und werden in Backups gesichert.

## 1.5.16 - 15.09.2026

### Behoben

- Kundenrabatte werden in Salesforce als Basisrabatt statt als Zusatzrabatt übertragen und dadurch bei aktivierter Rabattanzeige korrekt im Angebots-PDF ausgegeben.
- Bereits synchronisierte Angebote werden vor der Aktualisierung kontrolliert gelöst und anschließend wieder mit den vollständig aktualisierten Positionen synchronisiert.

### Verbessert

- „Rabatt anzeigen“, „Zusätzlichen Rabatt immer anzeigen“ und „Export Angebot“ können getrennt gewählt und dauerhaft pro Projekt gespeichert werden.

## 1.5.15 - 15.09.2026

### Verbessert

- Beim Senden von Angeboten an Salesforce kann der gültige Steuerschlüssel ausgewählt werden; Salesforce berechnet daraus Steuersatz und Steuerbetrag.
- ProjectBuilder übernimmt Partnerrollen, Rechnungs- und Lieferadressen sowie Sprache aus dem Salesforce-Kunden.
- Kundengruppe, Preisliste, Zahlungsbedingungen, Incoterms und Versandbedingungen werden aus den SAP-Vertriebsbereichsdaten für Verkaufsorganisation 1100 und Vertriebsweg 10 übernommen.
- Die Lieferzeit-Bedingung wird entsprechend der Salesforce-Vorgabe mit „after receipt of order“ befüllt.

## 1.5.14 - 15.09.2026

### Behoben

- Kundenspezifische Rabatte der Preisgruppen werden in Projekten wieder korrekt geladen und bei der Preisberechnung berücksichtigt.
- Leere Projekte zeigen bei den benötigten GridVis-Items wieder 0 statt 1 an.
- Beim Senden eines Angebots an Salesforce kann „Rabatt anzeigen“ gewählt werden; der Rechnungs-Ländercode wird übertragen, damit Salesforce „Export Angebot“ für ausländische Kunden korrekt berechnet und als automatische Vorschau anzeigt.

## 1.5.13 - 15.09.2026

### Neu

- Die kundenspezifische Vertriebsanalyse kann in der Desktop-App als vollständige PDF-Datei exportiert werden.
- Eine neue Einstellungsseite bietet einen bevorzugten lokalen Port und einen Browsermodus, der ProjectBuilder nach der Updateprüfung im Standardbrowser öffnet und Electron minimiert.
- Die Projektansicht ist in die Bereiche „Projektdaten“, „Projektstruktur“ und „Export“ gegliedert.

### Verbessert

- Ist ein bevorzugter Port belegt, startet ProjectBuilder automatisch auf einem freien Port; der tatsächlich verwendete Port wird in der Navigation und den Einstellungen angezeigt.
- Kunden- und Projekt-Tabs bleiben beim Scrollen erreichbar und verwenden eine einheitliche, in den Inhalt übergehende Darstellung.
- Die Projektstruktur behält Strukturbaum, Favoriten, Artikelsuche und Artikelliste gemeinsam in einer Arbeitsansicht.
- Im Browser werden die doppelten internen Zurück-/Vor-Schaltflächen ausgeblendet; Electron verwendet eindeutigere Navigationspfeile.
- Preisliste, Backup und Einstellungen sind in der unteren Navigation übersichtlich gruppiert.

## 1.5.12 - 14.09.2026

### Neu

- Die Kundendetailansicht ist in die Bereiche „Allgemein“, „Projekte“ und „Vertrieb“ gegliedert.
- Die kundenspezifische Vertriebsübersicht ergänzt Fünfjahresvergleiche, durchschnittliche Auftragswerte und eine beschriftete Zehnjahresgrafik.

### Verbessert

- Projekte und Salesforce-Vertriebsdaten werden erst beim Öffnen ihres Tabs geladen und bei normalen Tab-Wechseln nicht erneut abgefragt.
- Aufklappzustände und der aktive Kunden-Tab bleiben bei Aktualisierungen der Ansicht erhalten.

## 1.5.11 - 14.09.2026

### Neu

- Die Kundenansicht zeigt den Auftragseingang aus Salesforce für die letzten fünf Jahre einschließlich Auftragsanzahl und prozentualer Veränderung zum Vorjahr.
- Unter „Weitere Details“ stehen fünf zusätzliche Jahre und ein interaktives Zehnjahresdiagramm zur Verfügung.
- Diagrammpunkte zeigen beim Darüberfahren Jahr, Auftragsanzahl, Auftragseingang und Veränderung zum Vorjahr in einer gut lesbaren Infobox.

### Geändert

- Die Jahresübersicht des Auftragseingangs verwendet ein kompaktes zweizeiliges Kartenlayout und kennzeichnet Wachstum beziehungsweise Rückgang farblich.

## 1.5.10 - 14.09.2026

### Geändert

- Die Abstände der Projektkarten entsprechen jetzt der kompakteren Kundenansicht.
- Salesforce-Kennzeichnung und Aktionsschaltflächen sowie die Bearbeiten-Schaltflächen für GridVis-Items und Preise sind in der Artikeltabelle einheitlich ausgerichtet.
- Die Artikel-Infokarte bleibt beim Wechsel vom Positionstext in die Karte zuverlässig geöffnet; das Positionsmenü löst weiterhin keine Infokarte aus.

### Verbessert

- Projekt-, Kunden-, Struktur- und Artikeldaten werden beim Öffnen eines Projekts parallel geladen. Salesforce-Links werden nachträglich ergänzt und blockieren den Seitenwechsel nicht mehr.
- Es werden nur die Positionen des geöffneten Projekts übertragen. Nicht sichtbare Suchartikel und deren Bilder verursachen beim Verschieben der Projektspalten deutlich weniger Layoutarbeit.

## 1.5.9 - 14.09.2026

### Geändert

- Die Artikel-Infokarte öffnet nur noch über dem Textbereich und schließt sofort am Positionsmenü, sodass dessen Bedienung und die Denkblasenpunkte sich nicht überlagern.

### Behoben

- Stückzahländerungen an neu hinzugefügten Artikeln werden sofort korrekt registriert und gespeichert, ohne dass das Projekt zuvor neu geöffnet werden muss.

## 1.5.8 - 14.09.2026

### Neu

- Hinzugefügte Artikel zeigen nach kurzem Verweilen eine übersichtliche Infokarte mit verfügbaren Stamm-, Preis-, Rabatt- und GridVis-Daten sowie dem Langtext.
- Eine dezente, automatisch ausgerichtete Denkblasenspur verbindet die Infokarte optisch mit der Artikelposition.

## 1.5.7 - 14.09.2026

### Geändert

- Neue Produktsymbole werden für das Modul 800-MF8 sowie CT-AC-RCM- und CT24-Stromwandler angezeigt.
- CT24-Kabel und weiteres Wandlerzubehör verwenden wieder das neutrale Standardsymbol.

## 1.5.6 - 14.09.2026

### Neu

- Im Kopfbereich stehen browserähnliche Schaltflächen zum Zurück- und Vorwärtsnavigieren durch die tatsächlich besuchten Ansichten bereit. Nicht verfügbare Richtungen werden automatisch deaktiviert.

## 1.5.5 - 14.09.2026

### Geändert

- Das Formular „Projekt hinzufügen“ ist jetzt kompakt in einer Zeile ausgerichtet. Projektname, Kunde, Beschreibung und Speichern-Schaltfläche besitzen eine einheitliche Höhe und ordnen sich bei kleineren Fenstern responsiv an.

## 1.5.4 - 14.09.2026

### Neu

- In der Kundenansicht können Projekte direkt angelegt werden; der aktuell geöffnete Kunde wird automatisch zugeordnet.
- Die Projektübersicht lässt sich per Maus oder Tastatur auf- und absteigend nach Projektname und Kunde sortieren. Die Sortierung bleibt während der Suche erhalten.

### Geändert

- Die Kundenansicht verwendet kompaktere Abstände und Eingabefelder, damit die zugeordneten Projekte ohne unnötiges Scrollen sichtbar werden.
- Zusatzinformationen sind aufklappbar, bei leerem Inhalt standardmäßig geschlossen und wachsen bis zu einer begrenzten Höhe mit dem Text.
- Die Projektansicht verwendet eine einheitliche kompakte Typografie. Lange Projektnamen werden responsiv gekürzt und bleiben als Tooltip vollständig lesbar.
- Projektname, Kunde und Projektrabatt besitzen nun dieselbe kompakte Feldhöhe wie die Stammdaten in der Kundenansicht.

### Behoben

- CSS-Regeln des Formulars in der Projektübersicht wirken nicht mehr versehentlich auf gleichnamige Felder der geöffneten Projektansicht.

## 1.5.3 - 14.09.2026

### Geändert

- Fehlt bei einer Salesforce-Aktion die Anmeldung, kann die Verbindung direkt aus dem Hinweis hergestellt werden; anschließend wird die ursprüngliche Aktion automatisch erneut ausgeführt.
- Die Lieferzeit im Salesforce-Synchronisierungsdialog wird über zusätzliche deutsche und englische Feldbezeichnungen sowie typische Zeitwerte erkannt.
- Die Lieferzeit bleibt im Synchronisierungsdialog sichtbar. Fehlende Feldfreigaben oder Auswahlwerte werden verständlich ausgewiesen, statt das Feld kommentarlos auszublenden.

## 1.5.2 - 14.09.2026

### Neu

- Verknüpfte Kunden, Opportunities und Angebote können direkt in Salesforce geöffnet werden. Die Links erscheinen nur für erfolgreich synchronisierte und in Salesforce vorhandene Datensätze.
- Der Salesforce-Erfolgsdialog bietet direkte Links zur Opportunity und zum Angebot und zeigt beim Angebot zusätzlich die Angebotsnummer an.

### Geändert

- Die linke Navigation ist schmaler und lässt „Preisliste importieren“ weiterhin vollständig sichtbar.
- Die Salesforce-Synchronisierung lädt wiederverwendbare Metadaten nur einmal, ermittelt neue Angebotsdetails parallel und erzeugt ausgewählte Dokumente gemeinsam, um die Wartezeit zu reduzieren.

### Behoben

- Verzögerte automatische Speichervorgänge verwenden die Werte der ursprünglichen Kunden- oder Projektansicht und können beim Navigieren über die globale Suche keine Kundendaten oder Projektzuordnungen mehr leeren.

## 1.5.1 - 13.09.2026

### Geändert

- GridVis-Items und Preise besitzen ausreichend breite Spalten, sodass Werte und Ändern-Schaltflächen ohne Umbruch lesbar bleiben.
- Der Salesforce-Synchronisierungsdialog ist breiter und bezeichnet die GAEB-Dokumentauswahl als „LV in GAEB“.

## 1.5.0 - 13.09.2026

### Neu

- Projekte können sowohl in der Projektübersicht als auch in der geöffneten Kundenansicht einschließlich ihrer vollständigen Struktur und Artikelpositionen dupliziert werden.
- Die Salesforce-Synchronisierung bietet einen persistenten Einstellungsdialog für Kontakt, Lieferzeit, Artikelgruppierung und die Übertragung nur der Opportunity oder zusätzlich des Angebots.
- Übersichtsplan, Excel, Word-LV und GAEB können einzeln zur Opportunity übertragen werden; erneute Übertragungen erzeugen Dateiversionen, abgewählte Dateien werden nicht gelöscht.
- Standardmäßig ist der Übersichtsplan ausgewählt; GAEB wird standardmäßig als X82-Kostenanschlag mit Listenpreisen erstellt.
- Der an Salesforce übertragene Übersichtsplan ist ein vollständiges A4-Querformat-PDF mit erster Gesamtübersichtsseite und allen Detailseiten; rabattierte Preise sind eingeblendet.
- Der PDF-Übersichtsplan übernimmt Knotennamen, Strukturpfade und Artikelbilder identisch aus der Projektansicht.

## 1.4.4 - 13.09.2026

### Behoben

- Ein synchronisiertes Entwurfsangebot wird weiterverwendet. Hat das synchronisierte Angebot einen anderen Status, wird ein neuer Entwurf erzeugt; ohne synchronisiertes Angebot wird automatisch der jüngste Entwurf verwendet.

## 1.4.3 - 13.09.2026

### Neu

- Sind mehrere Entwurfsangebote mit der Opportunity verknüpft, kann das zu synchronisierende Angebot anhand seiner Angebotsnummer ausgewählt werden; ein einzelner Entwurf wird automatisch verwendet.

### Behoben

- Gelöschte zuletzt verwendete Angebote verhindern nicht mehr, dass ein älteres, wieder auf Entwurf gesetztes Angebot erneut synchronisiert wird.
- Die Erfolgsmeldung der Salesforce-Synchronisation nennt die tatsächlich verwendete Angebotsnummer.

## 1.4.2 - 13.09.2026

### Neu

- Vor der Salesforce-Übertragung lassen sich Kontakt und Lieferzeit direkt aus den für den Kunden beziehungsweise das Angebot verfügbaren Salesforce-Werten auswählen.

### Behoben

- Beim Wechsel auf einen neuen Angebotsentwurf wird das bisher synchronisierte Angebot sauber getrennt; ein später wieder auf Entwurf gesetztes Angebot kann erneut verwendet werden.
- Strukturierte Salesforce-Fehler werden mit ihrer tatsächlichen Meldung statt als `[object Object]` angezeigt.

## 1.4.1 - 13.09.2026

### Behoben

- Nach der Salesforce-Übertragung wird das Angebot nun als synchronisiertes Angebot der Opportunity gesetzt und kann dadurch zur Genehmigung eingereicht werden.

## 1.4.0 - 13.09.2026

### Neu

- Projekte können ihre regulären, optionalen und alternativen Artikelpositionen als Opportunity und Angebot in Salesforce synchronisieren.
- Die Artikelübersicht kann alle Artikelnummern gegen das aktive Salesforce-Preisbuch prüfen und zeigt die Verfügbarkeit direkt an der Artikelnummer an.
- Beim Leeren der Artikelliste können alle nicht verwendeten Artikel gezielt entfernt werden, während referenzierte Projektartikel geschützt bleiben.
- Salesforce-Verfügbarkeitskennzeichen bleiben einschließlich Prüfzeitpunkt und verfügbarer Währungen nach einem Neustart erhalten; importierte Salesforce-Artikel werden unmittelbar als verfügbar markiert.
- Ein Wechsel des ausgewählten Salesforce-Preisbuchs erzeugt bei Bedarf eine neue Opportunity und ein neues Angebot, statt bestehende Salesforce-Datensätze mit inkompatiblem Preisbuch zu verändern.
- Aktive Artikel lassen sich direkt aus einem auswählbaren Salesforce-Preisbuch und in einer auswählbaren Währung importieren.
- In der deutschen Oberfläche werden ohne gespeicherte Auswahl automatisch „Janitza Electronics (1100)“ und EUR verwendet; eine zuvor in der englischen oder spanischen Oberfläche gewählte Kombination bleibt sprachübergreifend erhalten.
- Salesforce- und Excel-Import ergänzen bestehende Artikel feldbezogen; leere Excel-Werte entfernen keine vorhandenen Angaben und ausführliche Excel-Texte bleiben bei Salesforce-Aktualisierungen erhalten.
- Der Excel-Import bezeichnet geschützte Leer- und Nullpreise eindeutig als ignoriert statt missverständlich als allgemein beibehalten.
- ProjectBuilder ermittelt und summiert benötigte GridVis-Items für Messgeräte und Module. Automatische Werte werden persistent gespeichert und können je Artikel manuell überschrieben werden.
- Die Projektansicht bietet unter dem Projektnamen einen direkten Rücksprung zum zugeordneten Kunden.

### Geändert

- Kunden- und Produktstammdaten werden ausschließlich gelesen; Opportunity-Produkte und Angebotspositionen werden über das deutsche Janitza-Preisbuch synchronisiert.
- Entwurfsangebote werden aktualisiert. Bei bereits weiterbearbeiteten Angeboten wird automatisch ein neuer Entwurf angelegt.
- Angebotspositionen übernehmen die Reihenfolge der kaufmännischen Excel-Übersicht und erhalten eine fortlaufende Salesforce-Position.
- Kundenrabatte werden an Opportunity-Produkten und als Verkaufspreis der Angebotsposition abgebildet; der Projektrabatt wird getrennt am Angebotskopf gespeichert.
- Salesforce-Positionen werden gesammelt übertragen, wodurch die Synchronisation deutlich weniger API-Aufrufe benötigt.
- Unabhängige Salesforce-Abfragen und die Positionsübertragung an Opportunity und Angebot laufen parallel, um die Synchronisation zu beschleunigen.
- Die Projektzusammenfassung nutzt den verfügbaren Platz in einer Zeile und weist die benötigten GridVis-Items separat aus.
- Die Kundenübersicht ordnet Suche, Metadaten und Aktionsschaltflächen auch in kleineren Fenstern kompakt an.

### Behoben

- CT24-Zubehör, passive Stromwandler, Netzteile, Kommunikationsmodule und das UMG 800 werden nicht mehr fälschlich als itempflichtige GridVis-Geräte gezählt.

## 1.3.0 - 12.09.2026

### Neu

- Kunden können über den bestehenden Salesforce-SSO-Zugang nach Kundennummer, Name, PLZ und Ort gesucht und gezielt in ProjectBuilder übernommen werden.
- Mit Salesforce verknüpfte Kunden lassen sich einzeln oder gemeinsam aus Salesforce aktualisieren.
- Kundendaten enthalten nun getrennte Felder für Adresse, PLZ und Ort sowie den Zeitpunkt der letzten Salesforce-Aktualisierung.

### Geändert

- Die Salesforce-Anbindung greift ausschließlich lesend auf Salesforce zu; lokale Rabattgruppen und Zusatzinformationen bleiben bei Aktualisierungen erhalten.
- Fehlende Salesforce-Kundennummern leeren auch die entsprechende lokale Kundennummer, ohne Konflikte zwischen Kunden ohne Kundennummer zu verursachen.
- Salesforce-Verbindungen werden im Hintergrund vorbereitet und für schnelle Folgeabfragen wiederverwendet.
- Such- und Aktualisierungsschaltflächen zeigen während laufender Salesforce-Abfragen einen verständlichen Status.

### Behoben

- Salesforce-Auswahldialoge schließen nur noch, wenn sowohl Maustaste-drücken als auch Maustaste-loslassen außerhalb des Dialogs erfolgen.
- Die Aktionsschaltflächen der Kundenübersicht besitzen konsistente Abstände und werden nicht mehr an den rechten Fensterrand gedrängt.

## 1.2.12 - 25.08.2026

### Behoben

- Noch aktive Mengenänderungen werden vor dem Verschieben, Duplizieren, Löschen oder Neuladen gespeichert, sodass Artikelstückzahlen nicht mehr auf `1` zurückspringen.

## 1.2.11 - 14.08.2026

### Geändert

- Detailansichten verwenden eine eigene Seite je Feld, damit umfangreiche Verteilungen übersichtlich bleiben.
- Pro Zeile werden höchstens sechs Messstellen dargestellt; weitere Messstellen werden automatisch in zusätzliche Zeilen umgebrochen.
- Verteilungen ohne Felder behalten weiterhin eine eigene Detailseite.

## 1.2.10 - 11.08.2026

### Geändert

- Buttons, Menüs, Tabellenüberschriften, Formulare und Meldungen in den Artikel-, Kunden-, Projekt- und Preislistenansichten sind vollständig auf Deutsch, Englisch und Spanisch lokalisiert.
- Die Standarddialoge sowie die nativen Update- und Ordnerdialoge verwenden nun ebenfalls die ausgewählte Sprache.

### Behoben

- In der englischen und spanischen Oberfläche werden keine fest eingebauten deutschen Beschriftungen mehr angezeigt.

## 1.2.9 - 11.08.2026

### Neu

- Der Preislistenimport erkennt deutsche und englische Spaltenbezeichnungen sowie unterschiedliche Schreibweisen automatisch.
- EUR-, GBP-, USD- und AUD-Preislisten übernehmen die Währung direkt aus der jeweiligen Währungsspalte.

### Geändert

- Nicht unterstützte Preislisten zeigen eine verständliche Meldung, wenn keine bekannte Artikelnummernspalte gefunden wird.

## 1.2.8 - 11.08.2026

### Geändert

- Testrelease zur Überprüfung des automatischen Updates von Version 1.2.7 ohne zusätzliche Herausgeberprüfung.

## 1.2.7 - 11.08.2026

### Geändert

- Die zusätzliche Herausgeberprüfung des automatischen Updaters ist vorübergehend deaktiviert, damit Updates trotz des intern signierten, auf Zielsystemen noch nicht zentral vertrauten Zertifikats installiert werden können.
- Installationsprogramm und Anwendung bleiben weiterhin digital signiert; Windows SmartScreen und Sicherheitssoftware prüfen sie unverändert.

## 1.2.6 - 11.08.2026

### Geändert

- Testrelease zur Überprüfung des automatischen Update-Downloads und der in Version 1.2.5 eingeführten Fortschrittsanzeige.

## 1.2.5 - 11.08.2026

### Neu

- Der Update-Download zeigt links unten einen Status, einen Fortschrittsbalken und den aktuellen Prozentwert an.
- Nach dem Download wird angezeigt, dass das Update zur Installation bereitsteht; Downloadfehler werden ebenfalls sichtbar gemeldet.

## 1.2.4 - 11.08.2026

### Neu

- Artikel können einzeln oder vollständig aus der Artikelliste gelöscht werden.
- Vor dem Löschen zeigt ProjectBuilder die verwendenden Projekte an und ermöglicht den direkten Sprung zur jeweiligen Projektposition.
- Backups für Artikel, Kunden und Projekte können manuell erstellt und selektiv wiederhergestellt werden.
- Automatische Backups lassen sich täglich, wöchentlich oder monatlich ausführen; verpasste Sicherungen werden beim nächsten Programmstart nachgeholt und die letzten zehn Sicherungen aufbewahrt.

### Geändert

- Die Hilfsfunktionen „Preisliste importieren“ und „Backup & Wiederherstellung“ sind direkt oberhalb der Versionsinformation angeordnet.
- Die Sprachauswahl zeigt die festen Eigennamen „Deutsch“, „English“ und „Español“ unabhängig von der aktiven Sprache.

### Behoben

- B21-, B23- und B24-Artikel verwenden die passenden Produktbilder statt des allgemeinen Energy-Meter-Symbols.
- Bei direkter Navigation aus Kunden-, Such- und Verwendungshinweisen wird der aktive Bereich der Navbar korrekt aktualisiert.

## 1.2.3 - 11.08.2026

### Geändert

- Windows-Anwendung und Installationsprogramm werden digital mit dem ProjectBuilder-Code-Signing-Zertifikat signiert.
- Das öffentliche Zertifikat wird dem Release zur Prüfung und kontrollierten Verteilung durch die Unternehmens-IT beigefügt.

## 1.2.2 - 07.08.2026

### Geändert

- Der Word-Ausschreibungsexport folgt nun der Form der offiziellen Janitza-Ausschreibungsvorlage mit kompakter Arial-Typografie, gegliederten Positionsnummern und einheitlichen Texteinzügen.
- Hersteller, Typ, Artikelnummer sowie Menge, Einzelpreis und Gesamtpreis werden übersichtlich und linksbündig unter dem technischen Ausschreibungstext dargestellt.
- Ein kompakter Vorspann ergänzt die Projektbeschreibung um fachliche Vorbemerkungen und die gewählte Preisbasis.
- Abstände zwischen Vorspann, Leistungspositionen und kaufmännischen Angaben wurden für eine ruhigere Dokumentstruktur angepasst.

## 1.2.1 - 20.07.2026

### Geändert

- Versionsanzeige, Changelog-Oberfläche und Projekt-Löschaktion sind vollständig auf Deutsch, Englisch und Spanisch lokalisiert.
- Der vollständige Changelog steht nun in allen drei Sprachen zur Verfügung und wird passend zur aktiven Sprache geladen.

### Behoben

- Die globale Suche findet Positionen in sämtlichen Projektstrukturen, ohne dass das jeweilige Projekt zuvor geöffnet werden muss.
- Treffer aus anderen Projekten zeigen Projektname und vollständigen Strukturpfad und öffnen direkt die gefundene Position.

## 1.2.0 - 20.07.2026

### Neu

- Eine globale Suche findet Kunden, Projekte, Artikel und Positionen innerhalb des aktuell geöffneten Projekts.
- Suchergebnisse werden nach Bereichen gruppiert und können per Maus, Pfeiltasten oder über das Tastenkürzel `Strg + K` geöffnet werden.
- Projektpositionen aus der globalen Suche werden automatisch aufgeklappt, angesteuert und hervorgehoben.
- Die Benutzeroberfläche steht jetzt auf Deutsch, Englisch und Spanisch zur Verfügung.
- Die Sprachauswahl zeigt grafische Länderflaggen und bleibt über App-Neustarts hinweg gespeichert.

### Geändert

- Der redundante ProjectBuilder-Schriftzug wurde durch das Janitza-Logo ersetzt und der Header kompakter gestaltet.
- Die globale Suche befindet sich platzsparend in der Navbar; ihre Ergebnisse erscheinen rechts daneben, ohne den Inhalt zu verschieben.
- Deutsch ist die Standardsprache, wenn noch keine gültige Sprachauswahl gespeichert wurde.
- Projekte können in der globalen Suche auch über den zugeordneten Kundennamen gefunden werden.

## 1.1.1 - 18.07.2026

### Geändert

- Die Projektstruktur ist standardmäßig zehn Prozent breiter und lässt sich über einen Trenner gegenüber der Artikelliste anpassen.
- Die gewählte Spaltenbreite wird für jedes Projekt separat gespeichert und beim erneuten Öffnen wiederhergestellt.

## 1.1.0 - 18.07.2026

### Neu

- Die Kundenansicht zeigt alle dem jeweiligen Kunden zugeordneten Projekte mit direkter Navigation.
- Projekte bieten eine eigene Ausschreibungsrubrik mit Export als Word, GAEB XML oder in beiden Formaten.
- Ausschreibungen können ohne Preise, mit Listenpreisen oder mit rabattierten Preisen erzeugt und explizit als GAEB X81, X82, X83 oder X84 ausgegeben werden.
- Beim manuellen Anlegen von Artikeln ist das Langtextfeld eindeutig als Ausschreibungstext für Word- und GAEB-Exporte gekennzeichnet.

### Geändert

- Der Word-Ausschreibungsexport orientiert sich mit kompakter technischer Typografie, gegliederten Positionsnummern sowie Fabrikat-, Typ- und Artikelangaben stärker an der Janitza-Vorlage.
- Optionale und alternative Positionen werden in getrennten Summenspalten angezeigt und reagieren auf die Auswahl zwischen Listenpreis und rabattiertem Preis.
- Klickbare Zeilen in Kunden- und Projektlisten sind durch Pointer-Cursor und einen deutlicheren Hoverzustand erkennbar.

### Behoben

- Die Positionstabellen im Word-Ausschreibungsexport werden korrekt als DOCX-Tabellen erzeugt und führen nicht mehr zu einer HTML-Fehlerantwort.
- Word-Ausschreibungen werden clientseitig auf den DOCX-Dateityp geprüft und ausdrücklich mit der Endung `.docx` gespeichert; HTML-Fehlantworten werden nicht mehr heruntergeladen.
- Unbekannte Export-Endpunkte liefern nicht mehr die HTML-Startseite als Download; Word-Ausschreibungen werden dadurch eindeutig als DOCX behandelt.

## 1.0.9 - 17.07.2026

### Neu

- Messstellen können um Eigenschaften für den Datenerfassungsplan ergänzt werden.
- Artikelpositionen lassen sich als optional oder alternativ kennzeichnen.
- Optional- und Alternativpositionen werden separat ausgewiesen und nicht in die reguläre Projektsumme eingerechnet.

### Geändert

- Projektübersicht und Exporte berücksichtigen die neuen Messstellen- und Positionseigenschaften.

## 1.0.8 - 16.07.2026

### Behoben

- Geänderte Artikelmengen bleiben beim direkten anschließenden Duplizieren oder Löschen von Projektpositionen erhalten.
- Laufende Mengenänderungen werden vor dem Neuladen der Projektstruktur vollständig gespeichert, sodass Stückzahlen anderer Messstellen nicht mehr auf `1` zurückspringen.

## 1.0.7 - 13.07.2026

### Neu

- Projekte bieten einen automatisch erzeugten SVG-Übersichtsplan mit Zoom, Verschieben und Druckfunktion.
- Eine vertikale Gesamtübersicht und logisch getrennte Detailseiten je Verteilung stehen zur Auswahl.
- Detailseiten können mehrseitig im A4-Querformat gedruckt werden.
- Der Übersichtsplan kann ohne Preise sowie mit Listenpreisen oder rabattierten Zwischensummen dargestellt werden.

### Geändert

- In der Projektstruktur kann projektbezogen zwischen Listenpreisen und rabattierten Artikel- und Zwischensummen umgeschaltet werden.
- Lange Bezeichnungen im Übersichtsplan werden innerhalb der Karten mehrzeilig dargestellt.
- Der Übersichtsplan startet mit Detailseiten, rabattierten Preisen und sichtbaren Artikeln.

### Behoben

- Die Preisübersicht im Projektkopf berücksichtigt nur noch Positionen des aktuell geöffneten Projekts.

## 1.0.6 - 13.07.2026

### Behoben

- Zwischensummen in der ersten Druckansicht werden mit den rabattierten Positionspreisen statt mit Listenpreisen berechnet.
- Die Preislogik der separaten Ansichten für Listenpreise und rabattierte Preise bleibt unverändert.

## 1.0.5 - 13.07.2026

### Behoben

- Artikel-Icons werden im Excel-Export der installierten Electron-Version wieder angezeigt.
- Icon-Dateien werden unabhängig vom aktuellen Arbeitsverzeichnis gefunden und direkt in die Arbeitsmappe eingebettet.

## 1.0.4 - 11.07.2026

### Geändert

- Preisübersicht wurde aus der linken Projektstruktur in den oberen Projektkopf verschoben.
- Listenpreis, Rabatt, Projektrabatt und rabattierter Preis werden kompakt neben dem Projektnamen angezeigt.
- Die Projektstruktur bietet dadurch mehr Platz für Gebäude, Positionen und Artikel.

### Behoben

- Preisübersicht passt sich bei kleineren Fensterbreiten responsiv an.

## 1.0.3 - 11.07.2026

### Geändert

- Changelog nutzt jetzt die gesamte verfügbare Ansichtsfläche.
- Lokaler Electron-Start baut native SQLite-Module automatisch für Electron neu.
- Normaler Node-Start baut native SQLite-Module automatisch für Node.js neu.

### Behoben

- Changelog wurde durch das globale View-Grid links oben eingequetscht dargestellt.
- `npm run start:electron` konnte nach Node-Tests mit einem ABI-Fehler abbrechen.

## 1.0.2 - 11.07.2026

### Neu

- Changelog-Ansicht direkt in der Anwendung.
- Buchsymbol neben der aktuellen Version öffnet die Versionshistorie.
- Angezeigte App-Version wird zentral aus `package.json` gelesen.

### Geändert

- Versionsnummer in der Navigation ist nicht mehr fest im Frontend hinterlegt.

## 1.0.1 - 11.07.2026

### Neu

- Favoriten und deren Reihenfolge werden dauerhaft in SQLite gespeichert.
- Eingeklappte Favoriten, Projektknoten und Projektbeschreibungen werden gespeichert.
- Bestehende passende Browser-Einstellungen werden beim ersten Laden übernommen.

### Behoben

- Favoriten gingen durch den wechselnden lokalen Express-Port nach einem Neustart verloren.
- Release-Workflow veröffentlicht Installer, Blockmap und Update-Metadaten zuverlässig.

## 1.0.0 - 11.07.2026

### Neu

- Erste installierbare Windows-Version von ProjectBuilder.
- Electron-Container mit internem Express-Server auf einem freien lokalen Port.
- Windows-Installer über electron-builder und NSIS.
- Automatische Updateprüfung über öffentliche GitHub Releases.
- SQLite-Datenbank wird dauerhaft im Windows-Benutzerverzeichnis gespeichert.
- Eigenes App- und Installer-Symbol.
- Desktop- und Startmenü-Verknüpfungen.

### Geändert

- Das Electron-Anwendungsmenü wurde vollständig entfernt.
- Benutzerdaten sind vom Installationsverzeichnis getrennt und bleiben bei Updates erhalten.

### Enthalten

- Kundenverwaltung.
- Artikelverwaltung und Preislistenimport.
- Projektverwaltung mit hierarchischen Projektstrukturen.
- Artikel-Favoriten, Projektkalkulation und Excel-Export.
