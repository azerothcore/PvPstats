<?php
/*
 * PvPstats JSON API used by the web interface (assets/js/app.js).
 *
 * GET api.php?action=<summary|players|player|battles|battle|guilds|guild|classes>
 * Common filters: period (today|7d|30d|all), bracket (bracket_id, 0 = all), type (battleground type, 0 = all).
 * Lists also take sort, dir (asc|desc) and page.
 *
 * Every value that comes from the request is either whitelisted or bound as a parameter.
 */

header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: no-store"); // errors are never cached; good answers are, see the end of the file

/* since PHP 8.1 mysqli throws exceptions by default: return false instead, so every database error goes through fail() */
mysqli_report(MYSQLI_REPORT_OFF);

/* config.php stops with a plain text when the connection fails: replace it with the JSON error */
ob_start();
register_shutdown_function(function () {
  if (mysqli_connect_errno())
  {
    ob_clean();
    fail(500, mysqli_connect_error());
  }
});

require_once("config.php");
mysqli_report(MYSQLI_REPORT_OFF); // again, in case config.php turned it on

const PAGE_SIZE = 25;
const BG_TYPES = [1, 2, 3, 7, 9, 30, 108, 120];

/* rankings and guild pages leave out deleted characters, as the old pages did; battle pages keep them */
const ACTIVE = " AND c.deleteDate IS NULL";

function fail($code, $message)
{
  global $debug;

  /* database errors are only shown in debug mode */
  if ($code == 500 && empty($debug))
    $message = "Database error";

  http_response_code($code);
  echo json_encode(["error" => $message]);
  exit;
}

function param($name, $default = "")
{
  return isset($_GET[$name]) ? trim((string)$_GET[$name]) : $default;
}

function intParam($name, $default = 0)
{
  $value = param($name, "");
  return ctype_digit($value) ? (int)$value : $default;
}

/* Runs a prepared query and returns every row as an associative array. */
function rows($sql, $types = "", $params = [])
{
  global $db;

  $stmt = $db->prepare($sql);
  if (!$stmt)
    fail(500, $db->error);

  if ($types !== "")
    $stmt->bind_param($types, ...$params);

  if (!$stmt->execute())
    fail(500, $stmt->error);

  $result = $stmt->get_result();
  if (!$result)
    fail(500, $stmt->error);

  $out = [];
  while ($row = $result->fetch_assoc())
    $out[] = $row;

  $stmt->close();
  return $out;
}

function one($sql, $types = "", $params = [])
{
  $r = rows($sql, $types, $params);
  return $r ? $r[0] : null;
}

/* Battleground filter shared by every action: returns [sql, types, params] for "pvpstats_battlegrounds AS b". */
function bgFilter($period = null)
{
  $period = $period === null ? param("period", "30d") : $period;
  $where = ["1 = 1"];
  $types = "";
  $params = [];

  switch ($period)
  {
    case "today":
      $where[] = "b.date >= CURDATE()";
      break;
    case "7d":
      $where[] = "b.date >= NOW() - INTERVAL 7 DAY";
      break;
    case "all":
      break;
    default:
      $where[] = "b.date >= NOW() - INTERVAL 30 DAY";
  }

  $bracket = intParam("bracket");
  if ($bracket > 0)
  {
    $where[] = "b.bracket_id = ?";
    $types .= "i";
    $params[] = $bracket;
  }

  $type = intParam("type");
  if (in_array($type, BG_TYPES, true))
  {
    $where[] = "b.type = ?";
    $types .= "i";
    $params[] = $type;
  }

  return [implode(" AND ", $where), $types, $params];
}

/* ORDER BY from a whitelist of sortable columns. Paged lists append a unique column: rows with equal
   values have no fixed order in SQL, so a page could repeat some and miss others. */
function orderBy($allowed, $default)
{
  $sort = param("sort", $default);
  if (!isset($allowed[$sort]))
    $sort = $default;

  $dir = strtolower(param("dir", "desc")) === "asc" ? "ASC" : "DESC";
  return "ORDER BY " . $allowed[$sort] . " " . $dir;
}

function page()
{
  /* the limit keeps the offset of the query inside the integer range */
  return min(1000000, intParam("page"));
}

function limit($size = PAGE_SIZE)
{
  return sprintf("LIMIT %d, %d", page() * $size, $size);
}

/* Per-player totals; the same columns are used by every player list. */
const PLAYER_COLUMNS = "
  p.character_guid AS guid,
  COALESCE(NULLIF(c.name, ''), c.deleteInfos_Name) AS name,
  c.race, c.class, c.gender, c.level,
  SUM(p.winner) AS w,
  COUNT(*) AS n,
  SUM(p.score_killing_blows) AS kb,
  SUM(p.score_deaths) AS d,
  SUM(p.score_honorable_kills) AS hk,
  SUM(p.score_bonus_honor) AS hon,
  SUM(p.score_damage_done) AS dmg,
  SUM(p.score_healing_done) AS heal";

const PLAYER_SORT = [
  "name" => "name", "w" => "w", "n" => "n", "rate" => "SUM(p.winner) / COUNT(*)", "kb" => "kb", "d" => "d",
  "kd" => "SUM(p.score_killing_blows) / GREATEST(SUM(p.score_deaths), 1)", "hk" => "hk", "dmg" => "dmg", "heal" => "heal",
];

/* Casts numeric strings coming from mysqli to numbers so the JSON is typed. */
function typed($rows)
{
  foreach ($rows as &$row)
    foreach ($row as $key => $value)
      if (is_string($value) && is_numeric($value) && $key !== "name")
        $row[$key] = $value + 0;

  return $rows;
}

function guildNames($ids)
{
  $ids = array_values(array_unique(array_filter(array_map("intval", $ids))));
  if (!$ids)
    return [];

  $in = implode(",", $ids);
  $out = [];
  foreach (rows("SELECT guildid, name FROM guild WHERE guildid IN ($in)") as $g)
    $out[(int)$g["guildid"]] = $g["name"];

  return $out;
}

/* ---- actions ---- */

function actionSummary()
{
  global $summary_top_players, $summary_top_guilds, $show_guilds;

  $summary_top_players = isset($summary_top_players) ? $summary_top_players : 10;
  $summary_top_guilds = isset($summary_top_guilds) ? $summary_top_guilds : 5;
  /* $show_guilds = 0 of the old configuration still hides the guilds of the summary */
  if (isset($show_guilds) && !$show_guilds)
    $summary_top_guilds = 0;

  $out = ["periods" => []];

  foreach (["today", "7d", "30d", "all"] as $period)
  {
    list($where, $types, $params) = bgFilter($period);

    $totals = one("
      SELECT COUNT(DISTINCT b.id) AS battles, COUNT(DISTINCT p.character_guid) AS players,
             COALESCE(SUM(p.score_killing_blows), 0) AS kb
      FROM pvpstats_battlegrounds b
      LEFT JOIN pvpstats_players p ON p.battleground_id = b.id
      WHERE $where", $types, $params);

    $factions = rows("SELECT b.winner_faction AS f, COUNT(*) AS n FROM pvpstats_battlegrounds b WHERE $where GROUP BY b.winner_faction", $types, $params);

    $players = rows("
      SELECT " . PLAYER_COLUMNS . "
      FROM pvpstats_players p
      INNER JOIN pvpstats_battlegrounds b ON b.id = p.battleground_id
      INNER JOIN characters c ON c.guid = p.character_guid
      WHERE $where" . ACTIVE . "
      GROUP BY p.character_guid
      HAVING w > 0
      ORDER BY w DESC, n ASC
      LIMIT " . (int)$summary_top_players, $types, $params);

    $guilds = $summary_top_guilds > 0 ? typed(rows("
      SELECT g.guildid AS id, g.name, SUM(p.winner) AS w
      FROM pvpstats_players p
      INNER JOIN pvpstats_battlegrounds b ON b.id = p.battleground_id
      INNER JOIN characters c ON c.guid = p.character_guid
      INNER JOIN guild_member gm ON gm.guid = p.character_guid
      INNER JOIN guild g ON g.guildid = gm.guildid
      WHERE $where" . ACTIVE . "
      GROUP BY g.guildid
      HAVING w > 0
      ORDER BY w DESC
      LIMIT " . (int)$summary_top_guilds, $types, $params)) : null;

    $bgs = rows("SELECT b.type, COUNT(*) AS n FROM pvpstats_battlegrounds b WHERE $where GROUP BY b.type ORDER BY n DESC LIMIT 5", $types, $params);

    $wins = ["alliance" => 0, "horde" => 0];
    foreach ($factions as $f)
    {
      if ((int)$f["f"] === 1)
        $wins["alliance"] = (int)$f["n"];
      else if ((int)$f["f"] === 0)
        $wins["horde"] = (int)$f["n"];
    }

    $out["periods"][$period] = [
      "battles" => (int)$totals["battles"], "players" => (int)$totals["players"], "kb" => (int)$totals["kb"],
      "wins" => $wins, "top" => typed($players), "guilds" => $guilds, "bgs" => typed($bgs),
    ];
  }

  return $out;
}

function actionPlayers()
{
  list($where, $types, $params) = bgFilter();

  $q = param("q");
  if ($q !== "")
  {
    /* names have a binary collation in AzerothCore: this one ignores case and accents. CONVERT keeps it valid
       for name columns with another charset */
    $where .= " AND CONVERT(COALESCE(NULLIF(c.name, ''), c.deleteInfos_Name) USING utf8mb4) COLLATE utf8mb4_unicode_ci LIKE ?";
    $types .= "s";
    $params[] = "%" . addcslashes($q, "%_\\") . "%";
  }

  $base = "
    FROM pvpstats_players p
    INNER JOIN pvpstats_battlegrounds b ON b.id = p.battleground_id
    INNER JOIN characters c ON c.guid = p.character_guid
    LEFT JOIN guild_member gm ON gm.guid = p.character_guid
    WHERE $where" . ACTIVE;

  $total = one("SELECT COUNT(DISTINCT p.character_guid) AS n $base", $types, $params);

  $list = typed(rows("
    SELECT " . PLAYER_COLUMNS . ", gm.guildid AS guild
    $base
    GROUP BY p.character_guid
    " . orderBy(PLAYER_SORT, "w") . ", n ASC, p.character_guid
    " . limit(), $types, $params));

  return ["total" => (int)$total["n"], "rows" => $list, "guilds" => guildNames(array_column($list, "guild"))];
}

function actionPlayer()
{
  $guid = intParam("guid");
  $info = one("
    SELECT c.guid, COALESCE(NULLIF(c.name, ''), c.deleteInfos_Name) AS name, c.race, c.class, c.gender, c.level, gm.guildid AS guild, g.name AS guild_name
    FROM characters c
    LEFT JOIN guild_member gm ON gm.guid = c.guid
    LEFT JOIN guild g ON g.guildid = gm.guildid
    WHERE c.guid = ?", "i", [$guid]);

  /* only players of the PvPstats data have a profile, not every character of the database */
  if (!$info || !one("SELECT 1 AS x FROM pvpstats_players WHERE character_guid = ? LIMIT 1", "i", [$guid]))
    fail(404, "Player not found");

  list($where, $types, $params) = bgFilter();
  $types = "i" . $types;
  array_unshift($params, $guid);
  $base = "FROM pvpstats_players p INNER JOIN pvpstats_battlegrounds b ON b.id = p.battleground_id INNER JOIN characters c ON c.guid = p.character_guid WHERE p.character_guid = ? AND $where";

  $totals = one("SELECT " . PLAYER_COLUMNS . " $base GROUP BY p.character_guid", $types, $params);
  $byBg = rows("SELECT b.type, SUM(p.winner) AS w, COUNT(*) AS n, SUM(p.score_killing_blows) AS kb $base GROUP BY b.type ORDER BY n DESC", $types, $params);
  $count = one("SELECT COUNT(*) AS n $base", $types, $params);
  $battles = rows("SELECT b.id, b.type, UNIX_TIMESTAMP(b.date) AS ts, p.winner AS won, b.winner_faction AS win, p.score_killing_blows AS kb $base ORDER BY b.date DESC, b.id DESC " . limit(10), $types, $params);

  return [
    "info" => typed([$info])[0], "totals" => $totals ? typed([$totals])[0] : null,
    "byBg" => typed($byBg), "battles" => typed($battles), "battlesTotal" => (int)$count["n"],
  ];
}

function actionBattles()
{
  list($where, $types, $params) = bgFilter();

  $total = one("SELECT COUNT(*) AS n FROM pvpstats_battlegrounds b WHERE $where", $types, $params);

  $list = typed(rows("
    SELECT b.id, b.type, b.bracket_id AS br, b.winner_faction AS win, UNIX_TIMESTAMP(b.date) AS ts,
           (SELECT COUNT(*) FROM pvpstats_players p WHERE p.battleground_id = b.id) AS np
    FROM pvpstats_battlegrounds b
    WHERE $where
    " . orderBy(["date" => "b.date", "name" => "b.type", "br" => "b.bracket_id", "win" => "b.winner_faction", "np" => "np"], "date") . ", b.id DESC
    " . limit(), $types, $params));

  /* best player (most killing blows) of each listed battle */
  if ($list)
  {
    $ids = implode(",", array_map("intval", array_column($list, "id")));
    $best = [];
    foreach (rows("
      SELECT p.battleground_id AS id, p.character_guid AS guid, p.score_killing_blows AS kb,
             COALESCE(NULLIF(c.name, ''), c.deleteInfos_Name) AS name, c.race, c.class, c.gender
      FROM pvpstats_players p
      INNER JOIN characters c ON c.guid = p.character_guid
      WHERE p.battleground_id IN ($ids)
      ORDER BY p.battleground_id, p.score_killing_blows DESC") as $r)
      if (!isset($best[$r["id"]]))
        $best[$r["id"]] = typed([$r])[0];

    foreach ($list as &$b)
      $b["best"] = isset($best[$b["id"]]) ? $best[$b["id"]] : null;
  }

  return ["total" => (int)$total["n"], "rows" => $list];
}

function actionBattle()
{
  $id = intParam("id");
  $bg = one("SELECT id, type, bracket_id AS br, winner_faction AS win, UNIX_TIMESTAMP(date) AS ts FROM pvpstats_battlegrounds WHERE id = ?", "i", [$id]);
  if (!$bg)
    fail(404, "Battle not found");

  $players = rows("
    SELECT p.character_guid AS guid, COALESCE(NULLIF(c.name, ''), c.deleteInfos_Name) AS name, c.race, c.class, c.gender,
           p.winner AS won, p.score_killing_blows AS kb, p.score_deaths AS d, p.score_honorable_kills AS hk,
           p.score_bonus_honor AS hon, p.score_damage_done AS dmg, p.score_healing_done AS heal,
           p.attr_1 AS a1, p.attr_2 AS a2, p.attr_3 AS a3, p.attr_4 AS a4, p.attr_5 AS a5
    FROM pvpstats_players p
    INNER JOIN characters c ON c.guid = p.character_guid
    WHERE p.battleground_id = ?", "i", [$id]);

  return ["battle" => typed([$bg])[0], "players" => typed($players)];
}

function actionGuilds()
{
  list($where, $types, $params) = bgFilter();

  $base = "
    FROM pvpstats_players p
    INNER JOIN pvpstats_battlegrounds b ON b.id = p.battleground_id
    INNER JOIN characters c ON c.guid = p.character_guid
    INNER JOIN guild_member gm ON gm.guid = p.character_guid
    INNER JOIN guild g ON g.guildid = gm.guildid
    WHERE $where" . ACTIVE;

  $total = one("SELECT COUNT(DISTINCT g.guildid) AS n $base", $types, $params);

  $list = typed(rows("
    SELECT g.guildid AS id, g.name, COUNT(DISTINCT p.character_guid) AS mem,
           SUM(p.winner) AS w, COUNT(*) AS n, SUM(p.score_killing_blows) AS kb,
           SUM(p.score_damage_done) AS dmg, SUM(p.score_healing_done) AS heal
    $base
    GROUP BY g.guildid
    " . orderBy(["name" => "g.name", "mem" => "mem", "w" => "w", "n" => "n", "rate" => "SUM(p.winner) / COUNT(*)", "kb" => "kb", "dmg" => "dmg", "heal" => "heal"], "w") . ", g.guildid
    " . limit(), $types, $params));

  /* best player (most victories) of each listed guild */
  if ($list)
  {
    $ids = implode(",", array_map("intval", array_column($list, "id")));
    $best = [];
    foreach (rows("
      SELECT gm.guildid AS id, p.character_guid AS guid, SUM(p.winner) AS w,
             COALESCE(NULLIF(c.name, ''), c.deleteInfos_Name) AS name, c.race, c.class, c.gender
      FROM pvpstats_players p
      INNER JOIN pvpstats_battlegrounds b ON b.id = p.battleground_id
      INNER JOIN guild_member gm ON gm.guid = p.character_guid AND gm.guildid IN ($ids)
      INNER JOIN characters c ON c.guid = p.character_guid
      WHERE $where" . ACTIVE . "
      GROUP BY gm.guildid, p.character_guid
      ORDER BY gm.guildid, w DESC", $types, $params) as $r)
      if (!isset($best[$r["id"]]))
        $best[$r["id"]] = typed([$r])[0];

    foreach ($list as &$g)
      $g["top"] = isset($best[$g["id"]]) ? $best[$g["id"]] : null;
  }

  return ["total" => (int)$total["n"], "rows" => $list];
}

function actionGuild()
{
  $id = intParam("id");
  $guild = one("SELECT guildid AS id, name FROM guild WHERE guildid = ?", "i", [$id]);
  if (!$guild)
    fail(404, "Guild not found");

  list($where, $types, $params) = bgFilter();
  $types = "i" . $types;
  array_unshift($params, $id);

  $base = "
    FROM pvpstats_players p
    INNER JOIN pvpstats_battlegrounds b ON b.id = p.battleground_id
    INNER JOIN characters c ON c.guid = p.character_guid
    INNER JOIN guild_member gm ON gm.guid = p.character_guid AND gm.guildid = ?
    WHERE $where" . ACTIVE;

  /* totals of the whole guild; the member list is paginated */
  $totals = one("SELECT COUNT(DISTINCT p.character_guid) AS mem, COALESCE(SUM(p.winner), 0) AS w, COUNT(*) AS n,
    COALESCE(SUM(p.score_killing_blows), 0) AS kb $base", $types, $params);

  $members = typed(rows("
    SELECT " . PLAYER_COLUMNS . " $base
    GROUP BY p.character_guid
    " . orderBy(PLAYER_SORT, "w") . ", p.character_guid
    " . limit(), $types, $params));

  return ["guild" => typed([$guild])[0], "totals" => array_map("intval", $totals), "members" => $members];
}

function actionClasses()
{
  list($where, $types, $params) = bgFilter();

  $agg = "
    COUNT(DISTINCT p.character_guid) AS players, SUM(p.winner) AS w, COUNT(*) AS n,
    SUM(p.score_killing_blows) AS kb, SUM(p.score_deaths) AS d,
    SUM(p.score_damage_done) AS dmg, SUM(p.score_healing_done) AS heal
    FROM pvpstats_players p
    INNER JOIN pvpstats_battlegrounds b ON b.id = p.battleground_id
    INNER JOIN characters c ON c.guid = p.character_guid
    WHERE $where";

  return [
    "classes" => typed(rows("SELECT c.class AS k, $agg GROUP BY c.class", $types, $params)),
    "races" => typed(rows("SELECT c.race AS k, $agg GROUP BY c.race", $types, $params)),
  ];
}

$actions = [
  "summary" => "actionSummary", "players" => "actionPlayers", "player" => "actionPlayer", "battles" => "actionBattles",
  "battle" => "actionBattle", "guilds" => "actionGuilds", "guild" => "actionGuild", "classes" => "actionClasses",
];

$action = param("action");
if (!isset($actions[$action]))
  fail(400, "Unknown action");

$json = json_encode(call_user_func($actions[$action]), JSON_UNESCAPED_UNICODE);
if ($json === false)
  fail(500, json_last_error_msg());

header("Cache-Control: public, max-age=60");
echo $json;
