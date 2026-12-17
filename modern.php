<?php

// modern theme, loaded by index.php when $theme is "modern" or "modern-chromie" (same page, other colors and fonts)
require_once("config.php");

$chromie = isset($theme) && $theme == "modern-chromie";
$fonts = $chromie ? "family=Marcellus+SC&family=Roboto+Condensed:wght@400;700" : "family=Inter:wght@400;600;700";

$settings = [
  "language" => isset($default_language) ? $default_language : "en",
  /* {lang} and {name} are replaced by the page language and the character name */
  "armory" => isset($armory_url) ? $armory_url : "",
  "crossFaction" => !empty($cross_faction),
  "expansion" => isset($expansion) ? max(0, min(3, (int)$expansion)) : 2,
];

?>
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="PvPstats, see who is winning!">
    <title><?= htmlspecialchars($server_name) ?> PvPstats</title>
    <link rel="icon" href="icon.png">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link href="https://fonts.googleapis.com/css2?<?= $fonts ?>&display=swap" rel="stylesheet">
    <link href="assets/css/pvpstats.css" rel="stylesheet">
    <?php if ($chromie) { ?>
    <link href="assets/css/modern-chromie.css" rel="stylesheet">
    <?php } ?>
  </head>

  <body>
    <div class="bar">
      <a class="logo" href="<?= htmlspecialchars($server_url) ?>"><?= htmlspecialchars($server_name) ?> · <span>PvPstats</span></a>
      <div class="lang" id="lang"></div>
    </div>
    <div class="war" id="war"></div>
    <nav id="nav"></nav>
    <div class="wrap"><div id="view"></div></div>

    <footer class="note">
      <?php /* I worked hard to make PvPstats open and free for everyone. Please, do not remove the credits. */ ?>
      <a target="_blank" href="https://github.com/azerothcore/PvPstats"><strong>PvPstats</strong></a> for <a target="_blank" href="<?= htmlspecialchars($server_url) ?>"><?= htmlspecialchars($server_name) ?></a>
      is free software created by <a target="_blank" href="http://shinworld.altervista.org/"><strong>ShinDarth</strong></a> and released under the
      <a target="_blank" href="https://github.com/azerothcore/PvPstats/blob/master/LICENSE">GNU AGPL license</a>
    </footer>

    <script>window.PVPSTATS = <?= json_encode($settings) ?>;</script>
    <script src="assets/js/i18n.js"></script>
    <script src="assets/js/app.js"></script>
  </body>
</html>
