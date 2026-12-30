<p align="center">
  <img src="https://raw.githubusercontent.com/matthiasnattke/power-plug-card/main/images/icon.png" alt="" width="96" height="96">
</p>

# Power Plug Card

<p align="center">
  <a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=matthiasnattke&repository=power-plug-card&category=plugin"><img src="https://img.shields.io/badge/Home%20Assistant-Marketplace-41BDF5?style=for-the-badge&logo=homeassistant&logoColor=white" alt="Home Assistant Marketplace"></a>
  <a href="https://github.com/matthiasnattke/power-plug-card/releases/latest"><img src="https://img.shields.io/github/v/release/matthiasnattke/power-plug-card?style=for-the-badge&label=Release" alt="Release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/matthiasnattke/power-plug-card?style=for-the-badge" alt="License"></a>
  <a href="https://buymeacoffee.com/couch"><img src="https://img.shields.io/badge/Buy%20me%20a-coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black" alt="Buy me a coffee"></a>
</p>

Your **metering plugs as a row of sockets**: what each one draws right now, how the last 24 hours went, and a switch that does not go off by accident.

![Preview](images/preview.png)

- **Power now** for every plug and for all together.
- **Last 24 hours** as a small chart with the peak; short peaks stay visible.
- **Tells standby from use:** below a few watts a plug is shown as standby.
- **Safe switching:** let the card ask first, or lock a plug completely, for example the one of the freezer.
- **Wi-Fi and firmware at a glance:** a weak signal, a waiting update or an unreachable plug is shown at the top.
- **Finds power, energy, signal and update by itself** through the device of the switch.
- Texts in **all languages of Home Assistant**, following the user's language.

## Installation

### 1. Home Assistant Marketplace (recommended)

1. Click the button below, or open **Settings > Marketplace** and search for **Power Plug Card**.
2. Click **Download** and confirm.
3. Reload the browser (in the app: pull down to refresh).
4. Edit a dashboard → **Add card** → search for **Power Plug Card**. It starts with an example config.

<a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=matthiasnattke&repository=power-plug-card&category=plugin"><img src="https://my.home-assistant.io/badges/marketplace_repository.svg" alt="Open your Home Assistant instance and open this repository in the Marketplace."></a>

> [!TIP]
> Updates then appear under **Settings > Updates**, next to the Home Assistant updates.

If the search does not find the card yet, add it once as a custom repository: ⋮ → *Custom repositories* → `https://github.com/matthiasnattke/power-plug-card`, type *Dashboard*.

### 2. Manual installation

1. Download [`power-plug-card.js`](https://github.com/matthiasnattke/power-plug-card/raw/main/power-plug-card.js) and, for languages other than English and German, [`power-plug-card-lang.js`](https://github.com/matthiasnattke/power-plug-card/raw/main/power-plug-card-lang.js).
2. Copy both to the same folder, `<config>/www/`. Only the first one is added as a resource.
3. **Settings > Dashboards** → ⋮ → **Resources** → add `/local/power-plug-card.js` as *JavaScript module*.
4. Reload the browser.

## Options

All options can be set in the **visual editor**. From Home Assistant 2026.6 on, the card is also **suggested** when you add a card *by entity* and pick a switch that also measures power.

| Option | Description |
|---|---|
| `entities` | List of switches (required) |
| `title` | Card title (`''` hides it) |
| `compact` | `true` hides the charts |
| `confirm` | List of switches that need a second tap |
| `locked` | List of switches that cannot be switched from this card |
| `idle` | Standby below this many watts, 3 by default |

```yaml
type: custom:power-plug-card
entities:
  - switch.coffee_machine
  - switch.freezer
locked:
  - switch.freezer
```

For own names or sensors, write a plug as an object in YAML:

```yaml
entities:
  - entity: switch.plug_1
    name: Desk
    power: sensor.plug_1_power
    energy: sensor.plug_1_energy_total
    icon: 🖥️
    label: Office
    note: Keep switched on during backups
```

> [!NOTE]
> `locked` only affects this card. The plug can still be switched elsewhere in Home Assistant.

## Deutsch

Messstecker als Steckdosen mit aktueller Leistung, den letzten 24 Stunden und einem Schalter, der nicht aus Versehen auslöst: Auf Wunsch fragt die Karte nach, oder sie sperrt das Schalten ganz, etwa beim Gefrierschrank. Einrichten lässt sich alles im grafischen Editor, die Texte folgen der Sprache des Benutzers.

## Accessibility and languages

- Everything that can be tapped also works with the keyboard (Tab, Enter, Space) and shows a visible focus.
- Drawings and fields have names for screen readers.
- Animations stop when the system asks for reduced motion.
- Text contrast is checked in the light and dark default theme (WCAG AA).
- Every chart has a text for screen readers with its peak, and every switch says which plug it belongs to.
- Texts are available in all 65 languages and variants Home Assistant offers. English and German are maintained by the author; the others were translated by an AI (Claude) and still need a native speaker's eye. **Something sounds odd? [Improving a translation](TRANSLATING.md) takes two minutes and no programming.**

![The card in Polish, Japanese, Hebrew and Greek](images/languages.png)

## ☕ Support this project

I build these cards in my free time. If one of them makes your dashboard nicer, you are welcome to buy me a coffee – completely voluntary, and thank you!

<a href="https://buymeacoffee.com/couch"><img src="https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black" alt="Buy me a coffee"></a>

## License

MIT – see [LICENSE](LICENSE).
