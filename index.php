<?php
/**
 * Main template file.
 *
 * @package Webkit_WordPress
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>

<header data-test="site-header">
	<a href="<?php echo esc_url( home_url( '/' ) ); ?>">
		<?php echo esc_html( get_bloginfo( 'name' ) ); ?>
	</a>

	<nav aria-label="<?php esc_attr_e( 'Primary Navigation', 'webkit-wordpress' ); ?>">
		<?php
		wp_nav_menu(
			array(
				'theme_location' => 'primary',
				'fallback_cb'    => false,
			)
		);
		?>
	</nav>

	<button type="button" data-test="mobile-menu-button" aria-expanded="false" aria-controls="mobile-nav-drawer">
		<?php esc_html_e( 'Menu', 'webkit-wordpress' ); ?>
	</button>

	<div id="mobile-nav-drawer" data-test="mobile-nav-drawer" hidden>
		<a href="<?php echo esc_url( home_url( '/' ) ); ?>">
			<?php echo esc_html( get_bloginfo( 'name' ) ); ?>
		</a>
		<?php
		wp_nav_menu(
			array(
				'theme_location' => 'primary',
				'fallback_cb'    => false,
			)
		);
		?>
	</div>
</header>

<main id="primary">
	<section>
		<h1><?php echo esc_html( get_bloginfo( 'name' ) ); ?></h1>
		<p><?php echo esc_html( get_bloginfo( 'description' ) ); ?></p>
		<a href="#contact" data-test="hero-cta">
			<?php esc_html_e( 'Get Started', 'webkit-wordpress' ); ?>
		</a>
	</section>

	<section id="contact">
		<form data-test="contact-form" novalidate>
			<label for="contact-email">
				<?php esc_html_e( 'Email', 'webkit-wordpress' ); ?>
			</label>
			<input id="contact-email" name="email" type="email" required>
			<button type="submit" data-test="contact-submit">
				<?php esc_html_e( 'Submit', 'webkit-wordpress' ); ?>
			</button>
			<p data-test="contact-error-message" hidden>
				<?php esc_html_e( 'Please enter a valid email address.', 'webkit-wordpress' ); ?>
			</p>
		</form>
	</section>
</main>

<footer>
	<p>&copy; <?php echo esc_html( gmdate( 'Y' ) ); ?> <?php echo esc_html( get_bloginfo( 'name' ) ); ?></p>
</footer>

<?php wp_footer(); ?>
</body>
</html>
