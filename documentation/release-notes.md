# Release notes

Overzicht van wijzigingen per versie van de Parent Child-plugin.

## 2.0.0

Vereist Valtimo 13.57.0 of hoger. De plugin is bijgewerkt naar Spring Boot 4 en Jackson 3 en werkt daardoor niet
meer met eerdere Valtimo-versies.

## 1.3.0

- Nieuwe custom case-widget **parent children list** (`componentKey` `parent-children-list`): toont de
  onderliggende (CHILD) documenten van een dossier als tabel, met per kolom een titel en een JSON
  pointer naar een veld in het onderliggende document.

## 1.2.0

- Nieuwe actie **sync to parent**: kopieert geconfigureerde onderdelen van het huidige (onderliggende)
  document naar het document waarmee het een PARENT-relatie heeft.
- Per mapping een **Lijst samenvoegen**-optie (`merge`): een lijst wordt zonder dubbelen toegevoegd aan
  de bestaande lijst in het bovenliggende document in plaats van die te vervangen.
- Ondersteuning voor Valtimo 13.53.0.

## 1.1.0

- Nieuwe actie **sync to children**: kopieert geconfigureerde onderdelen van het huidige document naar
  al zijn onderliggende (CHILD) documenten.

## 1.0.1

Ondersteuning voor Valtimo 13.48.0.
