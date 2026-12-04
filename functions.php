<?php
/**
 * Theme bootstrap file.
 *
 * @package Webkit_WordPress
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'WEBKIT_WORDPRESS_VERSION', '1.0.0' );
define( 'WEBKIT_WORDPRESS_DIR', get_template_directory() );
define( 'WEBKIT_WORDPRESS_URI', get_template_directory_uri() );

require_once WEBKIT_WORDPRESS_DIR . '/inc/setup.php';
require_once WEBKIT_WORDPRESS_DIR . '/inc/enqueue.php';
