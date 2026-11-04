<?php
/* Runs first on every main-site page (live server only; local staging skips it).
   - Pages always load fresh: the same no-cache headers .htaccess gives plain .html
     files (Apache drops those when a page goes through PHP).
   - $home: see below.
   - cur('key') marks a menu link as the current page when the page lists that key
     in $current at its top, e.g.  $current = ['nav:/about'];                      */

if (!headers_sent()) {
    header('Cache-Control: no-cache, no-store, must-revalidate');
    header('Pragma: no-cache');
    header('Expires: 0');
}

if (!isset($current) || !is_array($current)) {
    $current = [];
}

// Start of links to homepage sections (/#process). The homepage itself sets
// $home = '' so they stay in-page (#process) and keep ?gclid / utm tags.
if (!isset($home)) {
    $home = '/';
}

function cur($key)
{
    global $current;
    return in_array($key, $current, true) ? ' aria-current="page"' : '';
}
