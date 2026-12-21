import stylex from "@stylexjs/unplugin";

export default {
	appType: "mpa",
	define: { "process.env.NODE_ENV": '"production"' },
	plugins: [
		stylex.vite(),
		{
			name: "gallery-routes",
			configurePreviewServer(server) {
				server.middlewares.use((request, response, next) => {
					request.url = request.url.replace(
						/^\/dev\/components(?:\/[\w-]+)?(?=\?|$)/,
						(path) => path + "/index.html",
					);
					next();
				});
			},
		},
	],
	build: {
		rolldownOptions: {
			onLog(level, log, handler) {
				if (log.code !== "MODULE_LEVEL_DIRECTIVE") {
					handler(level, log);
				}
			},
		},
		lib: {
			entry: "src/gallery.tsx",
			formats: ["es"],
			fileName: () => "controls.js",
			cssFileName: "controls",
		},
	},
	preview: { port: 4477 },
};
