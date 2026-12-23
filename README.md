PvPstats
========
# ![logo](https://raw.githubusercontent.com/FrancescoBorzi/PvPstats/master/logo/PvPstats.png)

## Introduction

PvPstats is an utility for **AzerothCore**, **TrinityCore** and **CMaNGOS** that allows to store and display data about **Battleground scores**. It consists in a core modification and a web application written in **PHP**. It's released under the [GNU AGPL v3 License](https://github.com/FrancescoBorzi/PvPstats/blob/master/LICENSE).

**Note that the core modification has been included in the [AzerothCore](https://github.com/AzerothCore/), [TrinityCore](https://github.com/TrinityCore/) and [CMaNGOS](https://github.com/cmangos/) official repositories, so you will need to enable it only (as explained in install instructions linked below)**.

Each time a Battleground ends, PvPstats stores in the database all Battlegrounds:

- Date & time
- Winner faction
- Type (which BattleGround is)
- Bracket level range

For each Battleground it also stores player:

- Killing blows
- Deaths
- Honorable Kills
- Bonus Honor
- Damage done
- Healing done
- and the other various data (like Warsong Gulch capped/returned flags, Arathi Basin assaulted/defended bases, EoS capped flags, etc...)

In a nutshell, **it saves all datas you can see when the BattleGround ends in the score window**.


It currently supports:

- [AzerothCore with WOTLK (3.x.x game version)](https://github.com/azerothcore/azerothcore-wotlk)
- [TrinityCore with Cataclysm (4.x.x game version)](https://gitlab.com/trinitycore/TrinityCore_434/)
- [TrinityCore with WOTLK (3.x.x game version)](https://github.com/TrinityCore/TrinityCore/tree/3.3.5)
- [CMaNGOS with WOTLK (3.x.x game version)](https://github.com/CMaNGOS/mangos-wotlk)
- [CMaNGOS with TBC     (2.x.x game version)](https://github.com/CMaNGOS/mangos-tbc)
- [CMaNGOS with Classic   (1.x.x game version)](https://github.com/CMaNGOS/mangos-classic)
- All other server applications based on those listed above (if they are updated).

But since this is a free and open source project, you are more than welcome to fork it and adapt to different emulator or game version.

The web application has three themes, chosen with `$theme` in `config.php`:

- `modern`: single page with summary, players, battles, guilds and classes, described below
- `modern-chromie`: the modern theme with the colors and fonts of ChromieCraft
- `legacy` (default): the original PvPstats pages. It is also used when `$theme` is missing, so an existing `config.php` keeps
  the look it had

The modern theme shows data for **today**, the **last 7 days**, the **last 30 days** and **all time**. The summary has
the four periods side by side; the other sections are filtered by period, **level range** and **battleground**:

- **Summary**: battles, players, killing blows and victories by team, with the top 10 players, top 5 guilds and most
  played battlegrounds of each period
- **Players**: full ranking with victories, win rate, killing blows, deaths, K/D, honorable kills, damage and healing,
  sortable and searchable, with a page for every player (stats, results by battleground and last battles)
- **Battles**: every battle with its winner and best player, and the full score of each team, including the
  battleground objectives (flags, bases, towers...)
- **Guilds**: guild ranking and the members of every guild, with their tabard emblem
- **Classes**: win rate, popularity, killing blows, damage and healing of every class and race

It is available in English, Spanish, French, German and Italian, and works on desktop and mobile screens. The page
reads its data from `api.php`, which returns JSON.

### Guild emblems and battleground images

Guild emblems and battleground thumbnails come from the game client and are not included in this repository.
Extract them from your own 3.3.5a client (Python 3 needed):

```
pip install mpyq Pillow
python tools/extract_client_assets.py "/path/to/WoW/Data"
```

They are written to `data/` (the tool is tested with 3.3.5a clients). Guild emblems also need the PHP GD extension (included in the Docker image). Without
these images the page shows a plain shield and the battleground short name instead.
Generated emblems are cached in `data/cache`: empty it after extracting the images again.

### Settings

Copy `config.php.dist` to `config.php` and fill in the database connection. The other settings are:

- `$theme`: `modern`, `modern-chromie` or `legacy` (see above). With the modern themes, links to the
  old pages (`battleground.php?id=N`, `guild.php?id=N`, `top100.php`) open the same page of the modern theme
- `$armory_url`: link to a character in your armory, with `{name}` and `{lang}` placeholders (blank: no link)
- `$expansion`: `0` Classic, `1` TBC, `2` WotLK (default), `3` Cataclysm: battlegrounds, level brackets and races shown
- `$cross_faction`: `true` if your battlegrounds are cross-faction (for example with mod-cfbg): names in class colors instead of faction colors
- `$default_language`: `en`, `es`, `fr`, `de` or `it`
- `$summary_top_players`, `$summary_top_guilds`: rows per column in the summary; `$summary_top_guilds = 0` (or the old `$show_guilds = 0`) hides the guilds of the summary

The web application is secure against SQL-Injection attacks, tested with [sqlmap](https://github.com/sqlmapproject/sqlmap).

## Install

- [How to install PvPstats system in TrinityCore or AzerothCore](https://github.com/FrancescoBorzi/PvPstats/blob/master/docs/INSTALL-TrinityCore.md)

- [How to install PvPstats system in CMaNGOS](https://github.com/FrancescoBorzi/PvPstats/blob/master/docs/INSTALL-CMaNGOS.md)

### Contribute

You can help us [opening a new issue](https://github.com/FrancescoBorzi/PvPstats/issues/new) to report a bug or a suggestion

or you can [donate](https://www.paypal.me/francesco92dev) to support us.


## Live preview

Do you want to see PvPstats in action? [See who is using PvPstats](http://shinworld.altervista.org/PvPstats/).

## Screenshots

![PvPstats summary](docs/screenshots/summary.png "Summary")
![PvPstats player page](docs/screenshots/player.png "Player page")
![PvPstats battle page](docs/screenshots/battle.png "Battle page")
