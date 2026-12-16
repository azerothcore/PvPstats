<?php
/*
 * Guild emblem: a shield with the guild tabard colors and its emblem symbol.
 *
 * GET emblem.php?id=<guildid>
 * Needs the images extracted from the game client (tools/extract_client_assets.py) and the GD extension.
 * Answers 404 when they are missing, so the page shows its plain shield instead.
 * Every generated emblem is cached in data/cache.
 */

require_once("config.php");

$dir = __DIR__ . "/data/emblems";
if (!extension_loaded("gd") || !is_file("$dir/colors.json") || !isset($_GET["id"]) || !ctype_digit($_GET["id"]))
{
  http_response_code(404);
  exit;
}

$stmt = $db->prepare("SELECT EmblemStyle, EmblemColor, BorderStyle, BorderColor, BackgroundColor FROM guild WHERE guildid = ?");
$id = (int)$_GET["id"];
$stmt->bind_param("i", $id);
$stmt->execute();
$guild = $stmt->get_result()->fetch_row();

if (!$guild)
{
  http_response_code(404);
  exit;
}

list($emblemStyle, $emblemColor, $borderStyle, $borderColor, $backgroundColor) = array_map("intval", $guild);
$key = implode("_", [$emblemStyle, $emblemColor, $borderStyle, $borderColor, $backgroundColor]);
$cache = __DIR__ . "/data/cache/emblem_$key.png";

if (!is_file($cache))
{
  $colors = json_decode(file_get_contents("$dir/colors.json"), true);
  $background = isset($colors["background"][$backgroundColor]) ? $colors["background"][$backgroundColor] : [40, 40, 40];
  $border = isset($colors["border"]["{$borderStyle}_{$borderColor}"]) ? $colors["border"]["{$borderStyle}_{$borderColor}"] : [120, 120, 120];

  /* drawn at 4x and scaled down, as GD draws polygons without anti-aliasing */
  $scale = 4;
  $w = 100 * $scale;
  $h = 116 * $scale;
  $big = imagecreatetruecolor($w, $h);
  imagesavealpha($big, true);
  imagealphablending($big, false);
  imagefill($big, 0, 0, imagecolorallocatealpha($big, 0, 0, 0, 127));
  imagealphablending($big, true);

  $shield = function ($inset) use ($scale) {
    $points = [[4, 4], [96, 4], [96, 70], [50, 112], [4, 70]];
    $out = [];
    foreach ($points as $i => $p)
    {
      $dx = $i === 3 ? 0 : ($p[0] < 50 ? $inset : -$inset);
      $dy = $i < 2 ? $inset : ($i === 3 ? -$inset * 1.4 : 0);
      $out[] = (int)round(($p[0] + $dx) * $scale);
      $out[] = (int)round(($p[1] + $dy) * $scale);
    }
    return $out;
  };

  $polygon = function ($img, $points, $color) {
    if (PHP_VERSION_ID >= 80000)
      imagefilledpolygon($img, $points, $color);
    else
      imagefilledpolygon($img, $points, count($points) / 2, $color);
  };

  $polygon($big, $shield(0), imagecolorallocate($big, $border[0], $border[1], $border[2]));
  $polygon($big, $shield(7), imagecolorallocate($big, $background[0], $background[1], $background[2]));

  $symbolFile = sprintf("%s/emblem_%02d_%02d.png", $dir, $emblemStyle, $emblemColor);
  if (is_file($symbolFile))
  {
    $symbol = imagecreatefrompng($symbolFile);
    $sw = imagesx($symbol);
    $sh = imagesy($symbol);
    $fit = 62 * $scale / max($sw, $sh);
    $tw = (int)round($sw * $fit);
    $th = (int)round($sh * $fit);
    imagecopyresampled($big, $symbol, (int)(($w - $tw) / 2), (int)((100 * $scale - $th) / 2), 0, 0, $tw, $th, $sw, $sh);
    imagedestroy($symbol);
  }

  $out = imagecreatetruecolor(100, 116);
  imagesavealpha($out, true);
  imagealphablending($out, false);
  imagecopyresampled($out, $big, 0, 0, 0, 0, 100, 116, $w, $h);

  if (!is_dir(dirname($cache)))
    @mkdir(dirname($cache), 0775, true);

  /* written to a temporary file and renamed, so no request ever reads a half-written emblem */
  $tmp = @tempnam(dirname($cache), "emblem_");
  $ok = $tmp && @imagepng($out, $tmp) && @getimagesize($tmp) && @rename($tmp, $cache);
  if ($tmp && is_file($tmp))
    @unlink($tmp);
  if (!$ok)
  {
    header("Content-Type: image/png");
    imagepng($out);
    exit;
  }
}

header("Content-Type: image/png");
header("Cache-Control: public, max-age=86400");
readfile($cache);
