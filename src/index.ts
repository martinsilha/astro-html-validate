import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import type { AstroIntegration } from "astro";
import fg from "fast-glob";
import {
    FileSystemConfigLoader,
    HtmlValidate,
    formatterFactory,
    type Report,
} from "html-validate";

const DEFAULT_PATTERNS = ["**/*.html"];

export interface AstroHtmlValidateOptions {
    /**
     * File globs to validate, relative to the Astro output directory.
     * @default all generated `.html` files
     */
    patterns?: string | string[];

    /**
     * html-validate formatter name.
     * @default "text"
     */
    formatter?: string;

    /**
     * Whether warnings should fail the build.
     * @default false
     */
    failOnWarning?: boolean;

    /**
     * Allow builds to continue when no files matched the pattern.
     * @default true
     */
    allowEmpty?: boolean;
}

function normalizePatterns(patterns?: string | string[]): string[] {
    if (!patterns) {
        return [...DEFAULT_PATTERNS];
    }

    return Array.isArray(patterns) ? patterns : [patterns];
}

function ensureFormatter(formatterName: string) {
    const formatter = formatterFactory(formatterName);

    if (!formatter) {
        throw new Error(
            `[astro-html-validate] Unknown formatter \"${formatterName}\"`,
        );
    }

    return formatter;
}

function shouldFail(report: Report, failOnWarning: boolean): boolean {
    if (report.errorCount > 0) {
        return true;
    }

    return failOnWarning && report.warningCount > 0;
}

/**
 * Validate generated Astro HTML using html-validate after each build.
 *
 * html-validate configuration is auto-discovered from your project
 * (for example `.htmlvalidate.json`, `.htmlvalidate.cjs`, etc.).
 */
export default function astroHtmlValidateIntegration(
    options: AstroHtmlValidateOptions = {},
): AstroIntegration {
    const {
        formatter: formatterName = "text",
        failOnWarning = false,
        allowEmpty = true,
    } = options;

    let projectRoot = process.cwd();

    return {
        name: "astro-html-validate",
        hooks: {
            "astro:config:setup": ({ config }) => {
                projectRoot = fileURLToPath(config.root);
            },
            "astro:build:done": async ({ dir, logger }) => {
                const outputDir = fileURLToPath(dir);
                const patterns = normalizePatterns(options.patterns);
                const files = await fg(patterns, {
                    cwd: outputDir,
                    absolute: true,
                    onlyFiles: true,
                });

                if (files.length === 0) {
                    const message = `[astro-html-validate] No files matched ${patterns.join(", ")} in ${outputDir}`;

                    if (allowEmpty) {
                        logger.warn(message);
                        return;
                    }

                    throw new Error(message);
                }

                logger.info(
                    `[astro-html-validate] Validating ${files.length} file(s) with html-validate...`,
                );

                const loader = new FileSystemConfigLoader();
                const htmlValidate = new HtmlValidate(loader);
                const report = await htmlValidate.validateMultipleFiles(files);
                const formatter = ensureFormatter(formatterName);
                const formattedOutput = formatter(report.results).trim();

                if (formattedOutput.length > 0) {
                    if (shouldFail(report, failOnWarning)) {
                        logger.error(`\n${formattedOutput}`);
                    } else {
                        logger.info(`\n${formattedOutput}`);
                    }
                }

                if (shouldFail(report, failOnWarning)) {
                    throw new Error(
                        `[astro-html-validate] Validation failed in ${resolve(projectRoot)} with ${report.errorCount} error(s) and ${report.warningCount} warning(s).`,
                    );
                }

                logger.info(
                    `[astro-html-validate] Validation passed (${report.errorCount} error(s), ${report.warningCount} warning(s)).`,
                );
            },
        },
    };
}
