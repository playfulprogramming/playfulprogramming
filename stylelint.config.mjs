// @ts-check

/** @type {import('stylelint').Config} */
export default {
	extends: ["stylelint-config-recommended-scss"],
	referenceFiles: [
		"stylelint.runtime-properties.css",
		"src/**/*.css",
		{ files: "src/**/*.scss", customSyntax: "postcss-scss" },
		{ files: "src/**/*.astro", customSyntax: "postcss-html" },
	],
	overrides: [
		{
			files: ["**/*.astro"],
			customSyntax: "postcss-html",
		},
		{
			files: ["**/*.scss"],
			customSyntax: "postcss-scss",
		},
	],
	rules: {
		// .astro files have lots of false positives with postcss-html
		"no-invalid-position-declaration": null,
		// :global(...) is CSS Modules syntax
		"selector-pseudo-class-no-unknown": [
			true,
			{ ignorePseudoClasses: ["global"] },
		],
		// stylistic
		"scss/operator-no-newline-after": null,
		"scss/at-extend-no-missing-placeholder": null,
		"scss/comment-no-empty": null, // used as spacers
		"scss/load-partial-extension": null,
		"scss/load-no-partial-leading-underscore": null,
		// many rules are left empty for mobile
		"block-no-empty": null,
		// allow vendor-prefix fallbacks
		"declaration-block-no-duplicate-properties": [
			true,
			{ ignore: ["consecutive-duplicates-with-different-values"] },
		],
		"no-unknown-custom-properties": true,
	},
};
