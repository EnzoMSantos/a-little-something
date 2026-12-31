import { defineConfig } from 'vite';

// Relative base: the same build works at a domain root and at usuario.github.io/any-repository/
export default defineConfig({ base: './', build: { target: 'safari15', assetsInlineLimit: 0 } });
