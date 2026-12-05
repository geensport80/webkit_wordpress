<?php
/**
 * Enqueue theme styles and scripts.
 *
 * @package Webkit_WordPress
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Enqueue front-end styles and scripts.
 *
 * @return void
 */
function webkit_wordpress_enqueue_assets() {
	wp_enqueue_style(
		'webkit-wordpress-style',
		get_stylesheet_uri(),
		array(),
		WEBKIT_WORDPRESS_VERSION
	);

	$main_js_path = WEBKIT_WORDPRESS_DIR . '/assets/main.js';
	if ( file_exists( $main_js_path ) ) {
		wp_enqueue_script(
			'webkit-wordpress-main',
			WEBKIT_WORDPRESS_URI . '/assets/main.js',
			array(),
			(string) filemtime( $main_js_path ),
			true
		);
	}
}
add_action( 'wp_enqueue_scripts', 'webkit_wordpress_enqueue_assets' );
