import { type Config, Paella } from '@asicupv/paella-core';
import { theme as defaultOpencastSkin } from '@asicupv/paella-opencast-skin';
import {
    type OpencastAuthConfig,
    type OpencastAuth,
    OpencastAuthDefaultImpl,
} from './OpencastAuth';
import type { ConversionConfig } from './EventConversor/EventConversor';
import type { Event } from './Event';
import type { OpencastInitParams } from './OpencastInitParams';
import { getUrlFromBase } from './utils';
import defaultDictionaries from './i18n/all';
import packageJson from '../package.json';

import '@asicupv/paella-opencast-skin/opencast-paella-skin.css';

// import { allPlugins as basicPlugins } from 'paella-basic-plugins';
// import { allPlugins as slidePlugins } from 'paella-slide-plugins';
// import { allPlugins as zoomPlugins } from 'paella-zoom-plugin';
// import { allPlugins as userTrackingPlugins } from 'paella-user-tracking';
// import { allPlugins as webglPlugins } from 'paella-webgl-plugins';
// import { allPlugins as opencastPlugins } from './plugins';
// import CookieConsentPlugin from './plugins/org.opencast.paella.cookieconsent';

export interface OpencastPaellaConfig extends Config {
    opencast?: {
        auth?: OpencastAuthConfig;
        conversionConfig?: ConversionConfig;
        theme?: string;
    };
}

export class OpencastPaellaPlayer extends Paella {
    readonly opencastPresentationUrl: string | null;
    readonly opencastAuth: OpencastAuth;

    constructor(containerElement: HTMLElement | string, opencastParams: OpencastInitParams = {}) {
        super(containerElement, opencastParams);

        this.opencastPresentationUrl = opencastParams?.opencast?.presentationUrl ?? null;
        this.opencastAuth = opencastParams?.opencast?.auth ?? new OpencastAuthDefaultImpl(this);

        // Add dictionaries
        Object.entries(defaultDictionaries).forEach(([lang, dictionary]) => {
            this.addDictionary(lang, dictionary);
        });
    }

    get detailedVersion() {
        const player = packageJson?.version || 'unknown';
        const coreLibrary = this.version;
        const pluginModules = this.pluginModules.map((m) => `${m.moduleName}: ${m.moduleVersion}`);
        return {
            player,
            coreLibrary,
            pluginModules,
        };
    }

    getUrlFromOpencastServer(url: string): string | null {
        if (this.opencastPresentationUrl == null) {
            return null;
        }

        return getUrlFromBase(this.opencastPresentationUrl, url);
    }

    getEvent(): Event {
        const event = this.videoManifest?.metadata?.ocEvent as Event;
        return event;
    }

    async applyOpencastTheme() {
        let ocThemeLoaded = false;

        try {
            const paellaOpencastConfig = (await this.initParams?.loadConfig!(
                this.initParams.configUrl!,
                this,
            )) as OpencastPaellaConfig;
            if (paellaOpencastConfig?.opencast?.theme) {
                this.log.info(
                    `Try to load opencast theme "${paellaOpencastConfig.opencast.theme}"`,
                    '@asicupv/paella-opencast-core',
                );
                const themeUrl = this.getUrlFromOpencastServer(
                    `${this.initParams.configResourcesUrl}${paellaOpencastConfig.opencast.theme}/theme.json`,
                );
                if (themeUrl) {
                    await this.skin.loadSkin(themeUrl);
                    ocThemeLoaded = true;
                    this.log.info(
                        `Opencast theme "${paellaOpencastConfig.opencast.theme}" loaded`,
                        '@asicupv/paella-opencast-core',
                    );
                }
            }
        } catch (_err) {
            this.log.error(
                `Error loading Opencast theme from config`,
                '@asicupv/paella-opencast-core',
            );
        }

        try {
            if (!ocThemeLoaded) {
                this.log.info('Loading default opencast theme', '@asicupv/paella-opencast-core');
                // Load default opencast theme
                await this.skin.loadSkin(defaultOpencastSkin);
            }
        } catch (_err) {
            this.log.error('Error loading Opencast theme', '@asicupv/paella-opencast-core');
        }
    }
}

/**
 * Narrows a generic `Paella` reference to the Opencast subclass.
 *
 * paella-core types the player it hands to plugins and to the default callbacks as the
 * base `Paella`, but this package only ever runs against an `OpencastPaellaPlayer`.
 * Writing that as `player as OpencastPaellaPlayer` hides a real invariant behind a
 * compile-time lie: a wrong instance shows up much later as `getEvent is not a
 * function`, far away from its cause. Checking it once here keeps the invariant
 * enforceable and fails at the boundary with a readable message.
 *
 * @param player Player reference to narrow.
 * @returns The same instance, typed as `OpencastPaellaPlayer`.
 * @throws If the value is not an `OpencastPaellaPlayer`.
 */
export function asOpencastPlayer(player: Paella | null | undefined): OpencastPaellaPlayer {
    if (player instanceof OpencastPaellaPlayer) {
        return player;
    }
    throw new Error(
        `Expected an OpencastPaellaPlayer but received ${describeRejected(player)}. ` +
            'The Opencast plugins and default callbacks only work with the player created by @asicupv/paella-opencast-core.',
    );
}

/**
 * Describes a rejected value for the error message.
 *
 * The constructor name is deliberately not used: the published paella-core bundle is
 * minified, so it would print a mangled name such as `mi` instead of something a
 * developer can act on.
 */
function describeRejected(player: unknown): string {
    if (player === null || player === undefined) {
        return String(player);
    }
    if (typeof player !== 'object') {
        return `a value of type "${typeof player}"`;
    }
    return 'an object that is not an OpencastPaellaPlayer';
}
