# CareerHunter — Pipeline-Verarbeitung (DACH)

Verarbeitung ausstehender URLs aus der Pipeline, optimiert für DACH-Stellenportale.

**Auslöser:** Benutzer sagt "Pipeline verarbeiten" oder "ausstehende Stellen bewerten".

---

## Ablauf

Identisch mit dem Hauptmodus `pipeline.md`, aber mit zusätzlichen DACH-Portalen:

### Zusätzliche Quellen
- StepStone.de
- Indeed.de
- XING Jobs
- Kununu (für Firmenbewertungen)
- LinkedIn DACH

### Sprachbehandlung
- Stellenbeschreibungen können auf Deutsch oder Englisch sein
- Bewertung immer mit DACH-Kontext (Gehaltsangaben in EUR, Arbeitsrecht, etc.)
- Schlüsselwörter für den deutschen Markt beachten

### Besonderheiten
- "Festanstellung" = unbefristeter Vertrag
- "Teilzeit" beachten
- Tarifvertragliche Eingruppierung wenn relevant
- Probezeit (üblich: 6 Monate)
