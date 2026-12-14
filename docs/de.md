# Optymo Belfort

Verfolgen Sie die nächsten Busse des Optymo-Netzes (Belfort, Frankreich) in Gladys. Die Daten stammen vom öffentlichen Echtzeitdienst von Optymo (Cloud): Weder Konto noch API-Schlüssel sind nötig.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Optymo Belfort** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

Öffnen Sie den Tab **Konfiguration** und füllen Sie aus:

- **Haltestellencode**: der Code Ihrer Haltestelle wie in der Adresse der Optymo-Echtzeitseite (`ar=...`), zum Beispiel `gare`.
- **Linie** (optional): nur eine Linie an dieser Haltestelle verfolgen.
- **Alarmschwelle**: Minuten vor der Ankunft, die den Auslöser _Bus naht_ auslösen (Standard 5).
- **Aktualisierungsintervall**: wie oft die Haltestelle gelesen wird (mindestens eine Minute).

Die Schaltfläche **Haltestelle testen** prüft, ob Optymo für Ihre Haltestelle antwortet.

## Nutzung

Die Integration erstellt ein Gerät für die konfigurierte Haltestelle mit zwei Sensoren: **Nächster Bus in** (Minuten, mit Verlauf) und **Nächster Bus** (Linie und Richtung). Ein Bus mit der Anzeige „A l'approche“ zählt als 0 Minuten. Ist kein Bus angekündigt, behalten die Minuten ihren letzten Wert.

## Szenen und Dashboards

- **Auslöser „Bus naht“**: wird einmal ausgelöst, wenn der nächste Bus innerhalb der Alarmschwelle liegt. Filterbar nach Haltestelle oder Linie; die Szene erhält Haltestelle, Linie, Richtung und verbleibende Minuten.
- **Aktion „Nächsten Bus abrufen“**: sucht den nächsten Bus einer beliebigen Haltestelle (Standard: die konfigurierte) und liefert, ob einer gefunden wurde, die verbleibenden Minuten, die Linie und die Richtung.
- **Widget „Nächste Busse“**: listet die nächsten Abfahrten der Haltestelle im Dashboard auf, mit Aktualisieren-Schaltfläche.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-optymo-belfort/issues).
