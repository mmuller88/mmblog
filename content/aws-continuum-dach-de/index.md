---
title: "AWS Continuum: Kontinuierliche Pentests und Supply-Chain-Blocking für NIS2 und DORA"
description: "Auf der re:Invent 2026 hat AWS kontinuierliche Penetrationstests und Threat Modeling allgemein verfügbar gemacht und Supply-Chain-Blocking für Pakete und MCP-Server in der Preview angekündigt. Was das für Security-Teams in DACH bedeutet."
image: "cover.jpg"
show: "yes"
date: "2026-12-25"
tags: ["de", "2026", "aws", "security", "prowler", "mcp", "dach", "reinvent"]
engUrl: https://martinmueller.dev/blog/aws-continuum-dach
pruneLength: 50
audio: "audio.mp3"
audioProvider: elevenlabs
faq:
  - q: "Was ist AWS Continuum?"
    a: "AWS Continuum ist der Anwendungs-Security-Service von AWS (früher AWS Security Agent). Enthalten sind kontinuierliche Penetrationstests mit KI-Agenten, Threat Modeling, Workflows für Code-Schwachstellen und — in der Preview — Supply-Chain-Blocking für Pakete und MCP-Server."
  - q: "Worin unterscheidet sich AWS Continuum von CSPM oder Konfigurations-Scans?"
    a: "CSPM und Konfigurations-Scanner wie Prowler prüfen, ob Accounts und Ressourcen korrekt aufgesetzt sind (IAM, Storage, Logging, Verschlüsselung) über Clouds und Frameworks hinweg. Continuum testet laufende Anwendungen auf ausnutzbare Schwachstellen zum Deploy-Zeitpunkt und kann bösartige Pakete oder MCP-Server vor der Installation blockieren. Andere Schichten — beides gehört in ein Gesamtprogramm."
  - q: "Ist AWS Continuum multicloud-fähig?"
    a: "Continuum ist ein AWS-Service — AWS-Account und Kontrollebene in AWS sind Pflicht. Penetrationstests können trotzdem Apps auf AWS (öffentlich oder VPC), On-Prem, Hybrid oder anderen Clouds wie Azure und GCP angreifen, sobald Domain verifiziert ist und URLs erreichbar sind. Cloud-Account-Posture in Nicht-AWS-Providern prüft Continuum nicht — das bleibt Aufgabe von CSPM und Konfigurations-Scans."
  - q: "Wie bindet man Continuum in CI/CD ein?"
    a: "Nach dem Deploy in Staging startet ein Pipeline-Schritt wie aws-actions/aws-continuum-run-pentest einen scoped Penetrationstest, wartet auf das Ergebnis und kann den Rollout in Produktion blockieren, wenn Findings deinen Schweregrad-Schwellenwert erreichen (z. B. HIGH)."
  - q: "Ist ein Penetrationstest in CI/CD wirklich neu?"
    a: "Security in Pipelines ist alt — SAST, SCA und DAST gibt es seit Jahren. Neu 2026: AWS hängt KI-validierte, auf den Deploy-Commit begrenzte Pentests in GitHub Actions, GitLab, Bitbucket und Azure DevOps, sodass ein Release an nachweisbarer Ausnutzbarkeit scheitern kann, nicht nur an Pattern-Matches. Erwartet Setup-Aufwand, Laufzeiten von zig Minuten und einen sinnvollen Rollout (zuerst report-only, dann blockieren)."
  - q: "Warum AWS Continuum, wenn wir schon DAST oder Security-Scanner in CI/CD haben?"
    a: "Scanner finden bekannte Patterns und Fehlkonfigurationen; Continuum fokussiert auf nachgewiesene Ausnutzbarkeit auf dem deployed Staging-Ziel, scoped auf Änderungen seit dem letzten grünen Lauf. Ihr bekommt eine managed Test-Engine in AWS (weniger eigene Runner-Glue), Pipeline-Schritte die Promotion bei HIGH-Findings stoppen können, Audit-Evidenz über IAM/CloudTrail und Tests pro Release neben dem Jahres-Pentest. Reife Teams mit harten Gates und Manual-Pentest-SLAs sehen es eher als Konsolidierung — Kosten, AWS-Bindung und Laufzeit gegen euren Stack abwägen."
  - q: "Was steht in der Pipeline, wenn das Gate läuft?"
    a: "GitHub Actions schreibt eine Job Summary mit Scope-Entscheidung (IN_SCOPE, SCOPED_OUT oder SCOPE_CONFLICT), Schweregrad-Schwelle, Finding-Anzahlen und ob die Promotion blockiert wurde. Outputs: scope-decision, blocking-findings-count, total-findings-count."
  - q: "Gibt es Continuum Supply-Chain-Blocking in Deutschland?"
    a: "Die Supply-Chain-Blocking-Preview läuft in Europa (Frankfurt) sowie in US East und US West. Kontinuierliche Pentests (GA) in 15 Regionen; die neue Continuum-Konsole für neue Workloads ist vorerst nur in US East und US West."
  - q: "Hilft Continuum bei NIS2 oder DORA?"
    a: "Kontinuierliche Pentests und Threat Models liefern Nachweise für regelmäßige Security-Tests (NIS2) und Resilienz-Tests (DORA), ersetzen aber keine regulierten Tests wie TLPT oder euer gesamtes Compliance-Programm."
  - q: "Warum ist MCP-Supply-Chain-Blocking für Coding-Agenten wichtig?"
    a: "KI-Coding-Agenten installieren npm-Pakete und MCP-Server ohne menschliche Einzelprüfung. Continuum kann bekannte Schadpakete und MCP-Server vor der Installation auf Entwickler-Rechnern, in CI oder in Agent-Workflows blockieren."
---

Auf der re:Invent 2026 wurde **AWS Security Agent** zu **AWS Continuum** — zwei Teile sind für Security-Teams in DACH sofort relevant:

- **Continuum for penetration testing:** kontinuierliche Pentests und Threat Modeling sind jetzt **allgemein verfügbar (GA)**.
- **Continuum for software supply chain:** Blocking bösartiger Open-Source-Pakete und **MCP-Server** ist in der **öffentlichen Preview**, u. a. in **Europa (Frankfurt)**.

Ich verfolge AWS-Security-Launches als **Prowler-Community-Mitglied** und in Produktion, z. B. **[HDI Cyquins](/one-man-agency-de/aws/#hdi-cyquins)** (Cloud-Posture für Cyber-Versicherungs-Assessments). Continuum schließt die Lücke zwischen Quartals-Scans und täglichen Deploys — und die **MCP-Supply-Chain-Preview** zählt jetzt, weil Coding-Agenten Pakete und Server ohne Review nachinstallieren.

## Kontinuierliche Penetrationstests

Laut [GA-Ankündigung](https://aws.amazon.com/about-aws/whats-new/2026/12/continuum-continuous-pentest-ga/):

- Automatisierte Pentests laufen **zum Deploy-Zeitpunkt aus eurer CI/CD-Pipeline**.
- Findings und Remediation-Hinweise landen **direkt in der Pipeline-Ausgabe**.
- **Threat Modeling** analysiert Design-Dokumente oder Quellcode mit dem **STRIDE**-Framework.
- Verfügbar in 15 AWS-Regionen; die neue Konsole vorerst nur in US East (N. Virginia) und US West (Oregon).

Pentests waren lange ein jährliches Projekt mit PDF. Jetzt laufen sie pro Deploy mit.

Üblich: **Deploy nach Staging → `aws-continuum-run-pentest`-Gate → Promotion nach Prod nur bei Pass**. AWS dokumentiert das im [GitHub-Actions-Tutorial](https://docs.aws.amazon.com/securityagent/latest/userguide/sample-cicd-github.html) mit einer absichtlich SQLi-anfälligen Beispiel-App; im [Security Blog](https://aws.amazon.com/blogs/security/penetration-testing-every-deployment-with-aws-continuum/) steht das Scoping (`IN_SCOPE`, `SCOPED_OUT`, `SCOPE_CONFLICT`).

### Was in GitHub Actions sichtbar ist

Jeder Gate-Lauf schreibt eine **Job Summary** im Schritt `security-pentest` (ein scoped Test dauert oft zig Minuten — normal). Outputs u. a.: `scope-decision`, `status`, `blocking-findings-count` (ab Schwelle), `total-findings-count`. Bei `severity-threshold: HIGH` und bestätigter SQL Injection schlägt der Job fehl — **Production-Deploy entfällt**.

**Blockiert** (anfälliger Stand in Staging):

![GitHub Actions Job Summary, wenn das Continuum-Pentest-Gate die Promotion blockiert — Beispiel aus dem AWS-CI/CD-Tutorial](continuum-pipeline-gate-blocked.png)

**Bestanden** (nach dem Fix):

![GitHub Actions Job Summary, wenn das Continuum-Pentest-Gate durchläuft — Beispiel aus dem AWS-CI/CD-Tutorial](continuum-pipeline-gate-pass.png)

*Screenshots aus dem [offiziellen AWS-CI/CD-Tutorial](https://docs.aws.amazon.com/securityagent/latest/userguide/sample-cicd-github.html) (absichtlich vulnerable Sample-App). Optional: `upload-sarif: true` für GitHub Code Scanning; in der Continuum-Konsole gibt es Proof, Risk Score und Remediation pro Finding.*

### Wie neu ist das — und was es nicht ist

**Ja:** Ein **scoped, validierter Pentest als Deploy-Gate** ist ein echter Schritt, kein reines Marketing. AWS hat das **2026** in **CI/CD-Integrationen** gebracht ([Preview](https://aws.amazon.com/about-aws/whats-new/2026/10/aws-continuum-penetration-testing/), [Pentest-GA](https://aws.amazon.com/about-aws/whats-new/2026/12/continuum-continuous-pentest-ga/)). Workflow-Schritt, **OIDC**, Test **nur der Änderung** seit dem letzten grünen Gate — nicht jedes Jahr alles neu.

Trotzdem **Hype dämpfen**:

- **Pipelines hatten schon Security.** SAST, Dependency-Scanner, DAST kennt ihr. Continuum ergänzt **„lässt sich das wirklich ausnutzen?“** nach dem Deploy — kein weiterer Linter.
- **Operativ nicht Plug-and-Play.** Agent Space, Domain-Verifikation, IAM-Rolle, Pipeline-Rechte, **oft zig Minuten pro Lauf** sind normal. AWS empfiehlt **`severity-threshold: NONE`** (nur Report), ein, zwei Releases beobachten, dann z. B. `HIGH` — sonst blockiert Prod wegen Rauschen.
- **Ersetzt keine Compliance.** Für DACH **unterstützt** das NIS2/DORA-Evidenz; **ersetzt nicht** TLPT, signierte Pentests für Aufsicht oder **Cloud-Konfiguration / CSPM** auf jedem Account.
- **Supply-Chain-Blocking in CI** ist **eigene Preview** (Pakete/MCP vor Install). Wichtig für agentisches Dev, anderes Job als das Pentest-Gate.

Kurz: **Evolution, kein Zauber** — vom jährlichen PDF-Pentest zu deploy-scoped Validation. Ein Staging-App-Pilot ja; alles andere am Tag 1 rauswerfen, nein.

## Supply-Chain-Blocking für Pakete und MCP-Server

Laut [Preview-Ankündigung](https://aws.amazon.com/about-aws/whats-new/2026/12/continuum-software-supply-chain-preview/):

- Pakete und **MCP-Server** werden **vor der Installation** geprüft; Schädliche werden blockiert.
- Eine Verhaltens-Engine hält Blocklists aktuell; Amazon Inspector hat über 195.000 Malicious-Package-Meldungen an OpenSSF geliefert.
- Anbindung an Entwickler-Workstations, Build-Pipelines und **KI-Coding-Agenten**.
- Gehärtete Container-Runtime-Images für Python, Node.js, Java und Go (Amazon Linux 2027) in gated Preview.
- Blocking in US East, US West und **Europa (Frankfurt)** — Abrechnung pro Paket-Evaluation.

Neu ist der MCP-Teil: Agenten installieren Server selbst — manuelles Review skaliert nicht.

## Multicloud-Apps, AWS-Kontrollebene

In DACH kommt oft: *„Wir laufen auf Azure oder GCP — geht Continuum überhaupt?“* **Ja für die Anwendung — nein als Cross-Cloud-CSPM.**

- **Continuum ist ein AWS-Service.** AWS-Account nötig. CI/CD-Gates authentifizieren per **OIDC in euren AWS-Account**; der Pentest läuft serverseitig in AWS ([Security Blog](https://aws.amazon.com/blogs/security/penetration-testing-every-deployment-with-aws-continuum/)).
- **Die App muss nicht auf AWS liegen.** AWS erlaubt Ziele auf **AWS (öffentlich oder private VPC), On-Prem, Hybrid oder anderen Cloud-Umgebungen** nach **Domain-Verifikation** ([FAQ](https://aws.amazon.com/continuum/faqs/), [Features](https://aws.amazon.com/continuum/features/)).
- **Das ist kein CSPM Multi-Cloud.** Konfigurations-Scanner und CSPM wie **[Prowler](https://prowler.com)** prüfen **Account- und Ressourcen-Setup** (IAM, Storage, Logging, Verschlüsselung) über Provider hinweg. Continuum **greift die laufende Web-App oder API** an und beweist Ausnutzbarkeit. Typisch: Posture auf jedem Cloud-Account; Continuum auf der Produkt-URL — egal wo der Stack hostet.

Supply-Chain-Blocking und Dev-Machine-Hooks sind **hosting-agnostisch** (Pakete/MCP auf Laptops und in CI). **Continuum for agents** (Preview) kann Agents über **AWS, Azure und GCP** finden — eigenes Thema neben Pentesting.

## Warum das in DACH zählt

- **NIS2:** Wesentliche und wichtige Einrichtungen müssen Risikomanagement und regelmäßige Security-Tests nachweisen. Ein Pentest pro Deploy liefert fortlaufend Evidenz.
- **DORA:** Finanzunternehmen brauchen ICT-Resilienz-Tests. Kontinuierliche Pentests und Threat Models sind ein Baustein — **kein Ersatz für TLPT**.
- **Cyber Resilience Act (CRA):** Hersteller müssen Schwachstellen in Komponenten managen. Blocking vor Install ist präventive Supply-Chain-Kontrolle.
- **Frankfurt** in der Blocking-Preview hält Evaluierung in der EU.

## Continuum ausprobieren

Ich unterstütze DACH-Teams bei **Cloud- und Application Security**: Posture-Baseline, Compliance-Evidenz wo Frameworks greifen, Controls passend zum Release-Takt.

**Continuum-Pilot** auf Sandbox oder Non-Prod-Pipeline:

- **Baseline** mit den Scannern und CSPM, die ihr schon nutzt (oft **[Prowler](https://prowler.com)**, oder fokussiertes Config-Review: IAM, Logging, Encryption)
- **Continuum** Pentest und/oder Supply-Chain-Blocking auf einem CI-Pfad (Frankfurt wo Preview verfügbar)
- **Vergleich** Konfigurations-Findings mit Continuum Exploit-Path / Dependencies — welche Schicht zuerst fixen?

Wie beim **[Security Audit](/one-man-agency-de/security-audit/)**: klarer Scope im Statement of Work, Senior-Umsetzung. [30-Min-Call buchen](https://calendly.com/martinmueller_dev/30min) oder Nachricht über die Seite. English: [Security Audit (EN)](https://martinmueller.dev/one-man-agency/security-audit/).

## Warum Continuum, wenn Security schon in CI/CD läuft?

Viele Teams haben **DAST** (OWASP ZAP, Burp in CI), Dependency-Scanner oder ein manuelles Pentest-Ritual im Quartalstakt. Das hilft — ist aber nicht dasselbe wie **managed, deploy-scoped Penetrationstesting** mit echtem Gate.

**Starke Gründe für Continuum (zusätzlich oder als Konsolidierung):**

- **Ausnutzbarkeit statt Pattern-Match.** SAST/SCA/DAST finden bekannte Probleme. Continuum dreht sich um **„lässt sich das wirklich exploiten?“** auf der deployed Staging-URL — scoped auf Änderungen seit dem letzten grünen Lauf.
- **Gate statt Slack-Rauschen.** Klassiker: Scan läuft, Channel voll, Prod geht trotzdem raus. Die offiziellen GitHub/GitLab-Schritte können die Pipeline bei bestätigten **HIGH**-Findings **abbrechen** — Policy wird Teil des Releases.
- **Weniger Bastel- und Pflegeaufwand.** Pentest-in-CI selbst bauen heißt Runner-Images, Secrets, Scope, Tool-Updates, False-Positive-Tuning. Bei Continuum läuft die Test-Engine in AWS; ihr verdrahtet OIDC, Domain-Verifikation und Schwellen (oft zuerst **nur Report**, dann blockieren).
- **Audit-Spur in AWS.** Wer welchen Lauf ausgelöst hat, was Promotion blockiert hat, wann — über **IAM und CloudTrail** nachvollziehbar; für Audits oft klarer als verstreute Action-Logs.
- **Fortlaufende Evidenz.** Jahres-Pentest-PDF bleibt wichtig für Sign-off; **scoped Runs pro Release** passen zu täglichen Deploys und zeigen, dass Tests mit dem Change-Tempo mitgehen — praktisch für NIS2/DORA (**kein TLPT-Ersatz**).
- **Passt, wenn AWS ohnehin eure Delivery-Ebene ist.** CodePipeline/CodeBuild, Security Hub, SARIF-Upload — weniger eigene Attack-VMs und VPN-Hops.

**Wann DIY reicht:** reifes AppSec (SAST + DAST + Ownership), harte Gates, die ihr schon durchsetzt, plus periodisches Manual-Pentest mit Fix-SLA. Dann ist Continuum vor allem **Komfort und Konsolidierung**. **Kosten, AWS-Bindung, Laufzeit** (oft zig Minuten pro scoped Test) gegen den bestehenden Stack abwägen.

Kernbotschaft: Nicht „niemand macht Pentest in CI“, sondern „die meisten Pipelines fahren **Scans**; Continuum ergänzt **wiederholbaren, managed Pentest mit Governance** — weniger Scripting, härtere Gates, klarere Audit-Story.“

## Fazit

Security-Testing in DACH war oft Jahres-Pentest plus Quartals-Compliance-Scans. Continuum macht Pentests und Supply-Chain-Checks zum Pipeline-Schritt — neben Konfigurations- und Scan-Arbeit, die ihr ohnehin habt.

2026 war schon ein hartes Jahr für **KI-bezogene Security-Vorfälle** — vergiftete Dependencies, übervertrauende Agents, MCP-Server ohne Review. 2027 wird nicht leiser. Das ersetzt keine solide AppSec-Baseline, aber wir brauchen **neue Ansätze**, die zum heutigen Build-Tempo passen: kontinuierliche Validierung auf dem, was wirklich deployed wird, und Supply-Chain-Gates, bevor Packages und MCP-Endpunkte in CI oder auf dem Laptop landen.

Continuum ist ein solcher Versuch — nicht perfekt, AWS-geprägt, anfangs operativ aufwändig — aber eine Richtung, die DACH-Teams erkunden müssen, nicht nur einmal jährlich als PDF lesen.

Wer einmal pilotieren will, bevor Lizenzen skaliert werden: Engagement oben ist der schnellste Weg.