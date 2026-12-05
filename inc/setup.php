<?php
/**
 * Theme setup and supports.
 *
 * @package Webkit_WordPress
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Register theme supports and navigation menus.
 *
 * @return void
 */
function webkit_wordpress_setup() {
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'wp-block-styles' );

	register_nav_menus(
		array(
			'primary' => esc_html__( 'Primary Menu', 'webkit-wordpress' ),
		)
	);
}
add_action( 'after_setup_theme', 'webkit_wordpress_setup' );
